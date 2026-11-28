import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import {
  db,
  initDatabase,
  resetSeedData,
  mapEventRow,
  mapRegistrationRow,
  mapDocumentationRow,
  mapReportRow,
  mapCategoryRow,
  getUserById,
  getUserByEmail,
} from './server/db.js';
import {
  hashPassword,
  verifyPassword,
  hasEnvAdminPasscode,
  verifyEnvAdminPasscode,
  signToken,
  sanitizeUser,
  isValidHttpUrl,
  optionalAuth,
  requireAuth,
  requireRole,
} from './server/auth.js';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.set('trust proxy', true);
app.use(express.json({ limit: '2mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ---------------------------------------------------------------------------
// Health & Auth Status
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: 'sqlite' });
});

app.get('/api/auth/status', (_req, res) => {
  const envPasscodeSet = hasEnvAdminPasscode();
  const adminWithHash = db
    .prepare("SELECT id FROM users WHERE role = 'admin' AND password_hash IS NOT NULL LIMIT 1")
    .get();

  const seededRows = db
    .prepare(
      "SELECT id, name, email, role, nim, organization, faculty, password_hash FROM users WHERE id IN ('user-mhs-1', 'user-panitia-1', 'user-admin-1')"
    )
    .all();

  const seededProfiles = seededRows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    nim: u.nim || undefined,
    organization: u.organization || undefined,
    faculty: u.faculty || undefined,
    claimed: u.role === 'admin' ? envPasscodeSet || Boolean(u.password_hash) : Boolean(u.password_hash),
  }));

  res.json({
    hasEnvAdminPasscode: envPasscodeSet,
    adminClaimed: envPasscodeSet || Boolean(adminWithHash),
    seededProfiles,
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// ---------------------------------------------------------------------------
// Auth Routes: Login, Register (Mahasiswa/Panitia), Claim Admin
// ---------------------------------------------------------------------------
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
  }

  const userRow = getUserByEmail(email.trim());
  if (!userRow) {
    return res.status(401).json({ error: 'Email atau kata sandi tidak valid.' });
  }

  if (userRow.status === 'suspended') {
    return res.status(403).json({ error: 'Akun ini sedang ditangguhkan oleh Administrator.' });
  }

  // For Admin: if process.env.ADMIN_PASSCODE is configured, it overrides any fallback hash.
  if (userRow.role === 'admin' && hasEnvAdminPasscode()) {
    if (!verifyEnvAdminPasscode(password)) {
      return res.status(401).json({ error: 'Kata sandi Admin tidak sesuai.' });
    }
  } else {
    if (!userRow.password_hash) {
      return res.status(403).json({
        error:
          userRow.role === 'admin'
            ? 'Akun Admin belum diaktifkan. Silakan atur kata sandi Admin terlebih dahulu.'
            : 'Akun ini belum diaktifkan. Silakan atur kata sandi melalui menu Aktivasi / Daftar.',
        needsActivation: true,
        role: userRow.role,
      });
    }
    if (!verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Kata sandi salah. Silakan periksa kembali.' });
    }
  }

  const safeUser = sanitizeUser(userRow);
  const token = signToken(safeUser);
  return res.json({ token, user: safeUser });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role, nim, organization, faculty, phone, avatar } = req.body || {};

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'Format email kampus tidak valid.' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const targetRole = role === 'panitia' ? 'panitia' : role === 'mahasiswa' ? 'mahasiswa' : null;
  if (!targetRole) {
    return res.status(403).json({ error: 'Registrasi publik hanya tersedia untuk peran Mahasiswa atau Panitia.' });
  }

  const existing = getUserByEmail(cleanEmail);
  if (existing) {
    // Allow one-time activation of an unclaimed seeded non-admin profile
    if (existing.role !== 'admin' && !existing.password_hash) {
      const passwordHash = hashPassword(password);
      const result = db
        .prepare(
          `UPDATE users
           SET password_hash = ?,
               name = COALESCE(NULLIF(?, ''), name),
               faculty = COALESCE(NULLIF(?, ''), faculty),
               phone = COALESCE(NULLIF(?, ''), phone)
           WHERE id = ? AND password_hash IS NULL`
        )
        .run(
          passwordHash,
          typeof name === 'string' ? name.trim() : '',
          typeof faculty === 'string' ? faculty.trim() : '',
          typeof phone === 'string' ? phone.trim() : '',
          existing.id
        );

      if (result.changes === 0) {
        return res.status(409).json({ error: 'Akun dengan email ini sudah terdaftar.' });
      }

      const updatedRow = getUserById(existing.id);
      const safeUser = sanitizeUser(updatedRow);
      return res.status(201).json({ token: signToken(safeUser), user: safeUser });
    }

    return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk menggunakan kata sandi Anda.' });
  }

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
  }
  if (targetRole === 'mahasiswa' && (!nim || !String(nim).trim())) {
    return res.status(400).json({ error: 'NIM mahasiswa wajib diisi.' });
  }
  if (targetRole === 'panitia' && (!organization || !String(organization).trim())) {
    return res.status(400).json({ error: 'Nama organisasi/himpunan wajib diisi.' });
  }
  if (avatar && !isValidHttpUrl(avatar)) {
    return res.status(400).json({ error: 'URL avatar tidak valid.' });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    passwordHash: hashPassword(password),
    role: targetRole,
    nim: targetRole === 'mahasiswa' ? String(nim).trim() : null,
    organization: targetRole === 'panitia' ? String(organization).trim() : null,
    faculty: faculty ? String(faculty).trim() : 'Fakultas Ilmu Komputer',
    avatar:
      avatar ||
      (targetRole === 'mahasiswa'
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
        : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'),
    phone: phone ? String(phone).trim() : null,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, nim, organization, faculty, avatar, phone, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    newUser.id,
    newUser.name,
    newUser.email,
    newUser.passwordHash,
    newUser.role,
    newUser.nim,
    newUser.organization,
    newUser.faculty,
    newUser.avatar,
    newUser.phone,
    newUser.status,
    newUser.createdAt
  );

  const safeUser = sanitizeUser(getUserById(newUser.id));
  return res.status(201).json({ token: signToken(safeUser), user: safeUser });
});

app.post('/api/auth/claim-admin', (req, res) => {
  if (hasEnvAdminPasscode()) {
    return res.status(409).json({
      error: 'Passcode Admin sudah dikonfigurasi melalui environment server.',
    });
  }

  const { email, password, name } = req.body || {};
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi Admin minimal 6 karakter.' });
  }

  const passwordHash = hashPassword(password);

  db.exec('BEGIN IMMEDIATE');
  try {
    const existingClaimedAdmin = db
      .prepare("SELECT id FROM users WHERE role = 'admin' AND password_hash IS NOT NULL LIMIT 1")
      .get();

    if (existingClaimedAdmin) {
      db.exec('ROLLBACK');
      return res.status(409).json({ error: 'Akun Admin sudah diklaim sebelumnya. Silakan masuk seperti biasa.' });
    }

    const defaultAdmin = db.prepare("SELECT * FROM users WHERE role = 'admin' LIMIT 1").get();
    let adminId;

    if (defaultAdmin) {
      adminId = defaultAdmin.id;
      db.prepare(
        `UPDATE users
         SET password_hash = ?,
             name = COALESCE(NULLIF(?, ''), name),
             email = COALESCE(NULLIF(?, ''), email)
         WHERE id = ? AND password_hash IS NULL`
      ).run(
        passwordHash,
        typeof name === 'string' ? name.trim() : '',
        typeof email === 'string' && email.includes('@') ? email.trim().toLowerCase() : '',
        adminId
      );
    } else {
      adminId = `user-admin-${Date.now()}`;
      const cleanEmail =
        typeof email === 'string' && email.includes('@')
          ? email.trim().toLowerCase()
          : 'hendra@kampus.ac.id';
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role, organization, avatar, status, created_at)
         VALUES (?, ?, ?, ?, 'admin', 'Biro Kemahasiswaan & Alumni (BIMA)', ?, 'active', ?)`
      ).run(
        adminId,
        typeof name === 'string' && name.trim() ? name.trim() : 'Admin Kampus',
        cleanEmail,
        passwordHash,
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
        new Date().toISOString()
      );
    }

    db.exec('COMMIT');
    const safeUser = sanitizeUser(getUserById(adminId));
    return res.status(201).json({ token: signToken(safeUser), user: safeUser });
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: 'Gagal mengaktifkan akun Admin.' });
  }
});

// ---------------------------------------------------------------------------
// Bootstrap Data Route (Role-Aware Scoped Response)
// ---------------------------------------------------------------------------
app.get('/api/bootstrap', optionalAuth, (req, res) => {
  const user = req.user;
  const categories = db.prepare('SELECT * FROM categories ORDER BY rowid ASC').all().map(mapCategoryRow);
  const documentations = db
    .prepare('SELECT * FROM documentations ORDER BY uploaded_at DESC')
    .all()
    .map(mapDocumentationRow);

  let eventRows;
  if (user?.role === 'admin') {
    eventRows = db.prepare('SELECT * FROM events ORDER BY created_at DESC').all();
  } else if (user?.role === 'panitia') {
    eventRows = db
      .prepare("SELECT * FROM events WHERE status IN ('approved', 'completed') OR organizer_id = ? ORDER BY created_at DESC")
      .all(user.id);
  } else {
    eventRows = db
      .prepare("SELECT * FROM events WHERE status IN ('approved', 'completed') ORDER BY created_at DESC")
      .all();
  }
  const events = eventRows.map(mapEventRow);

  let registrations = [];
  if (user?.role === 'admin') {
    registrations = db
      .prepare('SELECT * FROM registrations ORDER BY registered_at DESC')
      .all()
      .map(mapRegistrationRow);
  } else if (user?.role === 'panitia') {
    registrations = db
      .prepare(
        `SELECT r.* FROM registrations r
         INNER JOIN events e ON r.event_id = e.id
         WHERE e.organizer_id = ? OR r.user_id = ? OR r.user_email = ?
         ORDER BY r.registered_at DESC`
      )
      .all(user.id, user.id, user.email)
      .map(mapRegistrationRow);
  } else if (user) {
    registrations = db
      .prepare('SELECT * FROM registrations WHERE user_id = ? OR user_email = ? ORDER BY registered_at DESC')
      .all(user.id, user.email)
      .map(mapRegistrationRow);
  }

  let reports = [];
  if (user?.role === 'admin') {
    reports = db
      .prepare('SELECT * FROM activity_reports ORDER BY submission_date DESC')
      .all()
      .map(mapReportRow);
  } else if (user?.role === 'panitia') {
    reports = db
      .prepare('SELECT * FROM activity_reports WHERE organizer_id = ? ORDER BY submission_date DESC')
      .all(user.id)
      .map(mapReportRow);
  }

  let users = [];
  if (user?.role === 'admin') {
    users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(sanitizeUser);
  }

  res.json({
    user: user || null,
    categories,
    events,
    registrations,
    documentations,
    reports,
    users,
  });
});

// ---------------------------------------------------------------------------
// Events Routes
// ---------------------------------------------------------------------------
app.get('/api/events', optionalAuth, (req, res) => {
  const user = req.user;
  let rows;
  if (user?.role === 'admin') {
    rows = db.prepare('SELECT * FROM events ORDER BY created_at DESC').all();
  } else if (user?.role === 'panitia') {
    rows = db
      .prepare("SELECT * FROM events WHERE status IN ('approved', 'completed') OR organizer_id = ? ORDER BY created_at DESC")
      .all(user.id);
  } else {
    rows = db
      .prepare("SELECT * FROM events WHERE status IN ('approved', 'completed') ORDER BY created_at DESC")
      .all();
  }
  res.json({ events: rows.map(mapEventRow) });
});

app.post('/api/events', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const payload = req.body || {};
  if (!payload.title?.trim() || !payload.description?.trim() || !payload.location?.trim()) {
    return res.status(400).json({ error: 'Judul, deskripsi, dan lokasi event wajib diisi.' });
  }
  if (!isValidHttpUrl(payload.posterUrl) || !isValidHttpUrl(payload.meetingLink)) {
    return res.status(400).json({ error: 'URL poster atau tautan meeting harus menggunakan http/https.' });
  }

  const quota = Number(payload.quota);
  if (!Number.isFinite(quota) || quota <= 0) {
    return res.status(400).json({ error: 'Kuota peserta harus lebih dari 0.' });
  }

  const allowedPanitiaStatus = ['draft', 'pending', 'completed'];
  const status =
    req.user.role === 'admin'
      ? payload.status || 'approved'
      : allowedPanitiaStatus.includes(payload.status)
      ? payload.status
      : 'pending';

  const id = payload.id && String(payload.id).startsWith('evt-') ? String(payload.id) : `evt-${Date.now()}`;
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO events (
      id, title, tagline, description, category, poster_url, start_date, end_date,
      start_time, end_time, registration_deadline, location, is_online, meeting_link,
      quota, registered_count, price, status, organizer_id, organizer_name,
      organizer_faculty, organizer_avatar, organizer_contact, admin_notes, featured,
      rundown_json, speakers_json, benefits_json, requirements_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    payload.title.trim(),
    payload.tagline ? String(payload.tagline).trim() : '',
    payload.description.trim(),
    payload.category || 'Teknologi & AI',
    payload.posterUrl || 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    payload.startDate || createdAt.slice(0, 10),
    payload.endDate || payload.startDate || createdAt.slice(0, 10),
    payload.startTime || '09:00',
    payload.endTime || '15:00',
    payload.registrationDeadline || payload.startDate || createdAt.slice(0, 10),
    payload.location.trim(),
    payload.isOnline ? 1 : 0,
    payload.isOnline && payload.meetingLink ? String(payload.meetingLink).trim() : null,
    quota,
    Math.max(0, Number(payload.price) || 0),
    status,
    req.user.id,
    req.user.organization || req.user.name,
    req.user.faculty || 'Fakultas',
    req.user.avatar || '',
    req.user.email,
    null,
    payload.featured && req.user.role === 'admin' ? 1 : 0,
    JSON.stringify(Array.isArray(payload.rundown) ? payload.rundown : []),
    JSON.stringify(Array.isArray(payload.speakers) ? payload.speakers : []),
    JSON.stringify(Array.isArray(payload.benefits) ? payload.benefits : []),
    JSON.stringify(Array.isArray(payload.requirements) ? payload.requirements : []),
    createdAt
  );

  const created = mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(id));
  return res.status(201).json({ event: created });
});

app.put('/api/events/:id', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const existingRow = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!existingRow) {
    return res.status(404).json({ error: 'Event tidak ditemukan.' });
  }
  if (req.user.role !== 'admin' && existingRow.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Anda hanya dapat menyunting event milik Anda sendiri.' });
  }

  const payload = req.body || {};
  if (!payload.title?.trim() || !payload.description?.trim() || !payload.location?.trim()) {
    return res.status(400).json({ error: 'Judul, deskripsi, dan lokasi event wajib diisi.' });
  }
  if (!isValidHttpUrl(payload.posterUrl) || !isValidHttpUrl(payload.meetingLink)) {
    return res.status(400).json({ error: 'URL poster atau tautan meeting harus menggunakan http/https.' });
  }

  const quota = Number(payload.quota);
  if (!Number.isFinite(quota) || quota <= 0) {
    return res.status(400).json({ error: 'Kuota peserta harus lebih dari 0.' });
  }

  const allowedPanitiaStatus = ['draft', 'pending', 'completed'];
  const nextStatus =
    req.user.role === 'admin'
      ? payload.status || existingRow.status
      : allowedPanitiaStatus.includes(payload.status)
      ? payload.status
      : existingRow.status === 'approved'
      ? 'approved'
      : 'pending';

  db.prepare(
    `UPDATE events SET
      title = ?, tagline = ?, description = ?, category = ?, poster_url = ?,
      start_date = ?, end_date = ?, start_time = ?, end_time = ?,
      registration_deadline = ?, location = ?, is_online = ?, meeting_link = ?,
      quota = ?, price = ?, status = ?, rundown_json = ?, speakers_json = ?,
      benefits_json = ?, requirements_json = ?
     WHERE id = ?`
  ).run(
    payload.title.trim(),
    payload.tagline ? String(payload.tagline).trim() : '',
    payload.description.trim(),
    payload.category || existingRow.category,
    payload.posterUrl || existingRow.poster_url,
    payload.startDate || existingRow.start_date,
    payload.endDate || existingRow.end_date,
    payload.startTime || existingRow.start_time,
    payload.endTime || existingRow.end_time,
    payload.registrationDeadline || existingRow.registration_deadline,
    payload.location.trim(),
    payload.isOnline ? 1 : 0,
    payload.isOnline && payload.meetingLink ? String(payload.meetingLink).trim() : null,
    quota,
    Math.max(0, Number(payload.price) || 0),
    nextStatus,
    JSON.stringify(Array.isArray(payload.rundown) ? payload.rundown : []),
    JSON.stringify(Array.isArray(payload.speakers) ? payload.speakers : []),
    JSON.stringify(Array.isArray(payload.benefits) ? payload.benefits : []),
    JSON.stringify(Array.isArray(payload.requirements) ? payload.requirements : []),
    req.params.id
  );

  const updated = mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id));
  return res.json({ event: updated });
});

app.patch('/api/events/:id/status', requireAuth, requireRole('admin'), (req, res) => {
  const { status, adminNotes } = req.body || {};
  const validStatuses = ['draft', 'pending', 'approved', 'rejected', 'completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Status event tidak valid.' });
  }

  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Event tidak ditemukan.' });
  }

  db.prepare('UPDATE events SET status = ?, admin_notes = ? WHERE id = ?').run(
    status,
    adminNotes !== undefined ? String(adminNotes) : existing.admin_notes,
    req.params.id
  );

  const updated = mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id));
  return res.json({ event: updated });
});

app.delete('/api/events/:id', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Event tidak ditemukan.' });
  }
  if (req.user.role !== 'admin' && existing.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Anda tidak memiliki izin menghapus event ini.' });
  }

  db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
  return res.json({ deletedId: req.params.id });
});

// ---------------------------------------------------------------------------
// Registrations & Attendance Routes
// ---------------------------------------------------------------------------
app.post('/api/registrations', requireAuth, (req, res) => {
  const { eventId, name, nim, email, phone, faculty, notes } = req.body || {};
  if (!eventId) {
    return res.status(400).json({ error: 'ID event wajib disertakan.' });
  }

  const regName = (name || req.user.name || '').trim();
  const regEmail = (email || req.user.email || '').trim().toLowerCase();
  if (!regName || !regEmail) {
    return res.status(400).json({ error: 'Nama dan email peserta wajib diisi.' });
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const eventRow = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
    if (!eventRow) {
      db.exec('ROLLBACK');
      return res.status(404).json({ error: 'Event tidak ditemukan.' });
    }
    if (eventRow.status !== 'approved') {
      db.exec('ROLLBACK');
      return res.status(400).json({ error: 'Event ini belum dibuka untuk pendaftaran umum.' });
    }
    if (eventRow.registered_count >= eventRow.quota) {
      db.exec('ROLLBACK');
      return res.status(400).json({ error: 'Kuota pendaftaran event ini sudah penuh!' });
    }

    const duplicate = db
      .prepare('SELECT id FROM registrations WHERE event_id = ? AND (user_id = ? OR user_email = ?)')
      .get(eventId, req.user.id, regEmail);

    if (duplicate) {
      db.exec('ROLLBACK');
      return res.status(409).json({
        error: 'Anda sudah terdaftar pada event ini! Silakan cek tiket di menu My Events.',
      });
    }

    const randomCode = Math.floor(10000 + Math.random() * 90000);
    const id = `reg-${Date.now()}`;
    const ticketCode = `EK-${randomCode}`;
    const registeredAt = new Date().toISOString();

    db.prepare(
      `INSERT INTO registrations (
        id, ticket_code, event_id, event_title, event_date, event_location,
        event_category, event_poster, user_id, user_name, user_nim, user_email,
        user_phone, user_faculty, registered_at, checked_in, checked_in_at, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?)`
    ).run(
      id,
      ticketCode,
      eventRow.id,
      eventRow.title,
      eventRow.start_date,
      eventRow.location,
      eventRow.category,
      eventRow.poster_url,
      req.user.id,
      regName,
      nim ? String(nim).trim() : req.user.nim || null,
      regEmail,
      phone ? String(phone).trim() : req.user.phone || null,
      faculty ? String(faculty).trim() : req.user.faculty || null,
      registeredAt,
      notes ? String(notes).trim() : null
    );

    db.prepare('UPDATE events SET registered_count = registered_count + 1 WHERE id = ?').run(eventRow.id);
    db.exec('COMMIT');

    const createdReg = mapRegistrationRow(db.prepare('SELECT * FROM registrations WHERE id = ?').get(id));
    const updatedEvent = mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(eventRow.id));
    return res.status(201).json({ registration: createdReg, event: updatedEvent });
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: 'Terjadi kesalahan saat memproses pendaftaran.' });
  }
});

app.delete('/api/registrations/:id', requireAuth, (req, res) => {
  db.exec('BEGIN IMMEDIATE');
  try {
    const regRow = db.prepare('SELECT * FROM registrations WHERE id = ?').get(req.params.id);
    if (!regRow) {
      db.exec('ROLLBACK');
      return res.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
    }

    const isOwner = regRow.user_id === req.user.id || regRow.user_email.toLowerCase() === req.user.email.toLowerCase();
    if (!isOwner && req.user.role !== 'admin') {
      db.exec('ROLLBACK');
      return res.status(403).json({ error: 'Anda tidak memiliki izin membatalkan pendaftaran ini.' });
    }

    db.prepare('DELETE FROM registrations WHERE id = ?').run(regRow.id);
    db.prepare('UPDATE events SET registered_count = MAX(0, registered_count - 1) WHERE id = ?').run(regRow.event_id);
    db.exec('COMMIT');

    const updatedEvent = mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(regRow.event_id));
    return res.json({ deletedId: regRow.id, event: updatedEvent });
  } catch {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: 'Gagal membatalkan pendaftaran.' });
  }
});

app.post('/api/attendance/check-in', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const { ticketCode, eventId } = req.body || {};
  if (!ticketCode || typeof ticketCode !== 'string') {
    return res.status(400).json({ status: 'invalid', message: 'Kode tiket wajib diisi.' });
  }

  const cleanCode = ticketCode.trim().toUpperCase();
  const regRow = eventId
    ? db
        .prepare(
          'SELECT * FROM registrations WHERE (UPPER(ticket_code) = ? OR UPPER(id) = ?) AND event_id = ?'
        )
        .get(cleanCode, cleanCode, eventId)
    : db
        .prepare('SELECT * FROM registrations WHERE UPPER(ticket_code) = ? OR UPPER(id) = ?')
        .get(cleanCode, cleanCode);

  if (!regRow) {
    return res.json({
      status: 'invalid',
      message: 'Tiket tidak ditemukan atau tidak terdaftar pada event ini.',
    });
  }

  const eventRow = db.prepare('SELECT * FROM events WHERE id = ?').get(regRow.event_id);
  if (req.user.role !== 'admin' && eventRow && eventRow.organizer_id !== req.user.id) {
    return res.status(403).json({
      status: 'invalid',
      message: 'Anda bukan panitia penyelenggara untuk tiket event ini.',
    });
  }

  if (regRow.checked_in) {
    return res.json({
      status: 'used',
      message: `Tiket sudah digunakan pada ${regRow.checked_in_at ? new Date(regRow.checked_in_at).toLocaleTimeString('id-ID') : 'sebelumnya'}.`,
      registration: mapRegistrationRow(regRow),
    });
  }

  const checkInTime = new Date().toISOString();
  db.prepare('UPDATE registrations SET checked_in = 1, checked_in_at = ? WHERE id = ?').run(
    checkInTime,
    regRow.id
  );

  const updatedReg = mapRegistrationRow(db.prepare('SELECT * FROM registrations WHERE id = ?').get(regRow.id));
  return res.json({
    status: 'valid',
    message: `Presensi Berhasil! Selamat datang, ${updatedReg.userName} (${updatedReg.userNim || '-'}).`,
    registration: updatedReg,
  });
});

app.patch('/api/registrations/:id/attendance', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const regRow = db.prepare('SELECT * FROM registrations WHERE id = ?').get(req.params.id);
  if (!regRow) {
    return res.status(404).json({ error: 'Data peserta tidak ditemukan.' });
  }

  const eventRow = db.prepare('SELECT * FROM events WHERE id = ?').get(regRow.event_id);
  if (req.user.role !== 'admin' && eventRow && eventRow.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Anda tidak memiliki izin mengubah presensi peserta ini.' });
  }

  const nextCheckedIn = regRow.checked_in ? 0 : 1;
  const checkedInAt = nextCheckedIn ? new Date().toISOString() : null;
  db.prepare('UPDATE registrations SET checked_in = ?, checked_in_at = ? WHERE id = ?').run(
    nextCheckedIn,
    checkedInAt,
    regRow.id
  );

  const updated = mapRegistrationRow(db.prepare('SELECT * FROM registrations WHERE id = ?').get(regRow.id));
  return res.json({ registration: updated });
});

// ---------------------------------------------------------------------------
// Documentations Routes
// ---------------------------------------------------------------------------
app.get('/api/documentations', (_req, res) => {
  const docs = db.prepare('SELECT * FROM documentations ORDER BY uploaded_at DESC').all().map(mapDocumentationRow);
  res.json({ documentations: docs });
});

app.post('/api/documentations', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const payload = req.body || {};
  if (!payload.eventId || !payload.summary?.trim()) {
    return res.status(400).json({ error: 'Event dan ringkasan dokumentasi wajib diisi.' });
  }

  const eventRow = db.prepare('SELECT * FROM events WHERE id = ?').get(payload.eventId);
  if (!eventRow) {
    return res.status(404).json({ error: 'Event terkait tidak ditemukan.' });
  }
  if (req.user.role !== 'admin' && eventRow.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Anda hanya dapat mengunggah dokumentasi untuk event Anda sendiri.' });
  }

  const photos = Array.isArray(payload.photos) ? payload.photos.filter(Boolean) : [];
  if (
    photos.some((p) => !isValidHttpUrl(p)) ||
    !isValidHttpUrl(payload.videoUrl) ||
    !isValidHttpUrl(payload.presentationUrl)
  ) {
    return res.status(400).json({ error: 'Semua tautan foto/video/materi harus menggunakan URL http/https yang valid.' });
  }

  const id = payload.id && String(payload.id).startsWith('doc-') ? String(payload.id) : `doc-${Date.now()}`;
  const uploadedAt = new Date().toISOString();

  db.prepare(
    `INSERT OR REPLACE INTO documentations (
      id, event_id, event_title, summary, attendee_count, photos_json,
      video_url, presentation_url, uploaded_by, uploaded_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    eventRow.id,
    payload.eventTitle || eventRow.title,
    payload.summary.trim(),
    Math.max(0, Number(payload.attendeeCount) || 0),
    JSON.stringify(photos),
    payload.videoUrl ? String(payload.videoUrl).trim() : null,
    payload.presentationUrl ? String(payload.presentationUrl).trim() : null,
    req.user.name,
    uploadedAt
  );

  const saved = mapDocumentationRow(db.prepare('SELECT * FROM documentations WHERE id = ?').get(id));
  return res.status(201).json({ documentation: saved });
});

// ---------------------------------------------------------------------------
// Activity Reports (LPJ) Routes
// ---------------------------------------------------------------------------
app.get('/api/reports', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const rows =
    req.user.role === 'admin'
      ? db.prepare('SELECT * FROM activity_reports ORDER BY submission_date DESC').all()
      : db.prepare('SELECT * FROM activity_reports WHERE organizer_id = ? ORDER BY submission_date DESC').all(req.user.id);

  res.json({ reports: rows.map(mapReportRow) });
});

app.post('/api/reports', requireAuth, requireRole('panitia', 'admin'), (req, res) => {
  const payload = req.body || {};
  if (!payload.eventId || !payload.executiveSummary?.trim() || !payload.outcomesAndAchievements?.trim()) {
    return res.status(400).json({ error: 'Event, ringkasan eksekutif, dan capaian wajib diisi.' });
  }

  const eventRow = db.prepare('SELECT * FROM events WHERE id = ?').get(payload.eventId);
  if (!eventRow) {
    return res.status(404).json({ error: 'Event tidak ditemukan.' });
  }
  if (req.user.role !== 'admin' && eventRow.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Anda tidak memiliki akses membuat LPJ untuk event ini.' });
  }

  const id = payload.id && String(payload.id).startsWith('lpj-') ? String(payload.id) : `lpj-${Date.now()}`;
  const submissionDate = payload.submissionDate || new Date().toISOString().slice(0, 10);
  const status = req.user.role === 'admin' && payload.status ? payload.status : payload.status === 'draft' ? 'draft' : 'submitted';

  db.prepare(
    `INSERT OR REPLACE INTO activity_reports (
      id, event_id, event_title, organizer_name, organizer_id, submission_date,
      status, total_budget_planned, total_budget_realized, target_participants,
      actual_attendance, executive_summary, outcomes_and_achievements,
      obstacles_and_solutions, recommendations, budget_breakdown_json,
      admin_feedback, reviewed_at, reviewed_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL)`
  ).run(
    id,
    eventRow.id,
    payload.eventTitle || eventRow.title,
    eventRow.organizer_name,
    eventRow.organizer_id,
    submissionDate,
    status,
    Math.max(0, Number(payload.totalBudgetPlanned) || 0),
    Math.max(0, Number(payload.totalBudgetRealized) || 0),
    Math.max(0, Number(payload.targetParticipants) || 0),
    Math.max(0, Number(payload.actualAttendance) || 0),
    payload.executiveSummary.trim(),
    payload.outcomesAndAchievements.trim(),
    payload.obstaclesAndSolutions ? String(payload.obstaclesAndSolutions).trim() : '',
    payload.recommendations ? String(payload.recommendations).trim() : '',
    JSON.stringify(Array.isArray(payload.budgetBreakdown) ? payload.budgetBreakdown : [])
  );

  const saved = mapReportRow(db.prepare('SELECT * FROM activity_reports WHERE id = ?').get(id));
  return res.status(201).json({ report: saved });
});

app.patch('/api/reports/:id/status', requireAuth, requireRole('admin'), (req, res) => {
  const { status, feedback } = req.body || {};
  const validStatuses = ['draft', 'submitted', 'approved', 'revision_requested'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Status LPJ tidak valid.' });
  }

  const existing = db.prepare('SELECT * FROM activity_reports WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Laporan LPJ tidak ditemukan.' });
  }

  db.prepare(
    'UPDATE activity_reports SET status = ?, admin_feedback = ?, reviewed_at = ?, reviewed_by = ? WHERE id = ?'
  ).run(
    status,
    feedback !== undefined ? String(feedback) : existing.admin_feedback,
    new Date().toISOString(),
    req.user.name,
    req.params.id
  );

  const updated = mapReportRow(db.prepare('SELECT * FROM activity_reports WHERE id = ?').get(req.params.id));
  return res.json({ report: updated });
});

// ---------------------------------------------------------------------------
// Admin Governance Routes: Users, Categories, Reset
// ---------------------------------------------------------------------------
app.post('/api/users', requireAuth, requireRole('admin'), (req, res) => {
  const { name, email, password, role, nim, organization, faculty, phone } = req.body || {};
  if (!name?.trim() || !email?.trim() || !email.includes('@')) {
    return res.status(400).json({ error: 'Nama lengkap dan email kampus wajib diisi.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
  }
  if (!['mahasiswa', 'panitia', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Peran pengguna tidak valid.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (getUserByEmail(cleanEmail)) {
    return res.status(409).json({ error: 'Email tersebut sudah terdaftar.' });
  }

  const id = `user-${Date.now()}`;
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, nim, organization, faculty, avatar, phone, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`
  ).run(
    id,
    name.trim(),
    cleanEmail,
    hashPassword(password),
    role,
    role === 'mahasiswa' ? nim || null : null,
    role === 'panitia' ? organization || null : null,
    faculty || 'Universitas',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    phone || null,
    new Date().toISOString()
  );

  return res.status(201).json({ user: sanitizeUser(getUserById(id)) });
});

app.patch('/api/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  const target = getUserById(req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
  }

  const { status, name, role } = req.body || {};
  if (target.id === req.user.id && status === 'suspended') {
    return res.status(400).json({ error: 'Anda tidak dapat menangguhkan akun Anda sendiri.' });
  }

  const nextStatus = status === 'suspended' || status === 'active' ? status : target.status;
  const nextRole = ['mahasiswa', 'panitia', 'admin'].includes(role) ? role : target.role;

  db.prepare('UPDATE users SET status = ?, name = ?, role = ? WHERE id = ?').run(
    nextStatus,
    name ? String(name).trim() : target.name,
    nextRole,
    target.id
  );

  return res.json({ user: sanitizeUser(getUserById(target.id)) });
});

app.post('/api/categories', requireAuth, requireRole('admin'), (req, res) => {
  const { id, name, slug, icon, color, description, active } = req.body || {};
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
  }

  const catId = id || `cat-${Date.now()}`;
  const catSlug =
    slug ||
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  db.prepare(
    `INSERT OR REPLACE INTO categories (id, name, slug, icon, color, description, active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    catId,
    name.trim(),
    catSlug,
    icon || 'Tag',
    color || '#7048E8',
    description ? String(description).trim() : 'Kategori kegiatan kampus',
    active === false ? 0 : 1
  );

  const saved = mapCategoryRow(db.prepare('SELECT * FROM categories WHERE id = ?').get(catId));
  return res.status(201).json({ category: saved });
});

app.patch('/api/categories/:id/toggle', requireAuth, requireRole('admin'), (req, res) => {
  const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
  if (!cat) {
    return res.status(404).json({ error: 'Kategori tidak ditemukan.' });
  }

  const nextActive = cat.active ? 0 : 1;
  db.prepare('UPDATE categories SET active = ? WHERE id = ?').run(nextActive, cat.id);
  const updated = mapCategoryRow(db.prepare('SELECT * FROM categories WHERE id = ?').get(cat.id));
  return res.json({ category: updated });
});

app.post('/api/admin/reset', requireAuth, requireRole('admin'), (_req, res) => {
  resetSeedData();
  return res.json({ ok: true, message: 'Data sistem telah dikembalikan ke kondisi awal.' });
});

// ---------------------------------------------------------------------------
// Frontend Integration (Vite Middleware in Dev / Dist Static in Production)
// ---------------------------------------------------------------------------
async function startServer() {
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send('Build output not found.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EVENT.KITA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
