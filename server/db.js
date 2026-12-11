import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  SEED_USERS,
  SEED_VENUES,
  SEED_PROPOSALS,
  SEED_CATEGORIES,
  SEED_EVENTS,
  SEED_REGISTRATIONS,
  SEED_DOCUMENTATIONS,
  SEED_REPORTS,
} from './seed.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'event_kita.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NULL COLLATE NOCASE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NULL,
    role TEXT NOT NULL CHECK(role IN ('mahasiswa', 'panitia', 'admin')),
    nim TEXT NULL,
    organization TEXT NULL,
    faculty TEXT NULL,
    avatar TEXT NULL,
    phone TEXT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'suspended')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS venues (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    building TEXT NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 100,
    facilities_json TEXT NOT NULL DEFAULT '[]',
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS proposals (
    id TEXT PRIMARY KEY,
    event_id TEXT NULL,
    organizer_id TEXT NOT NULL,
    organizer_name TEXT NOT NULL,
    organizer_contact TEXT NULL,
    event_title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    proposal_summary TEXT NOT NULL,
    proposal_doc_url TEXT NULL,
    event_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    estimated_participants INTEGER NOT NULL DEFAULT 50,
    estimated_budget INTEGER NOT NULL DEFAULT 0,
    venue_id TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    booking_status TEXT NOT NULL DEFAULT 'pending' CHECK(booking_status IN ('pending', 'approved', 'rejected')),
    logistics_json TEXT NOT NULL DEFAULT '[]',
    logistics_notes TEXT NULL,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('draft', 'submitted', 'approved', 'revision_requested', 'rejected')),
    admin_notes TEXT NULL,
    reviewed_by TEXT NULL,
    reviewed_at TEXT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    icon TEXT NOT NULL DEFAULT 'Tag',
    color TEXT NOT NULL DEFAULT '#7048E8',
    description TEXT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    tagline TEXT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    poster_url TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    registration_deadline TEXT NOT NULL,
    location TEXT NOT NULL,
    is_online INTEGER NOT NULL DEFAULT 0,
    meeting_link TEXT NULL,
    quota INTEGER NOT NULL DEFAULT 100,
    registered_count INTEGER NOT NULL DEFAULT 0,
    price INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('draft', 'pending', 'approved', 'rejected', 'completed')),
    organizer_id TEXT NOT NULL,
    organizer_name TEXT NOT NULL,
    organizer_faculty TEXT NULL,
    organizer_avatar TEXT NULL,
    organizer_contact TEXT NULL,
    admin_notes TEXT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    rundown_json TEXT NOT NULL DEFAULT '[]',
    speakers_json TEXT NOT NULL DEFAULT '[]',
    benefits_json TEXT NOT NULL DEFAULT '[]',
    requirements_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY,
    ticket_code TEXT NOT NULL UNIQUE,
    event_id TEXT NOT NULL,
    event_title TEXT NOT NULL,
    event_date TEXT NOT NULL,
    event_location TEXT NOT NULL,
    event_category TEXT NOT NULL,
    event_poster TEXT NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    user_nim TEXT NULL,
    user_email TEXT NOT NULL,
    user_phone TEXT NULL,
    user_faculty TEXT NULL,
    registered_at TEXT NOT NULL,
    checked_in INTEGER NOT NULL DEFAULT 0,
    checked_in_at TEXT NULL,
    notes TEXT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE (event_id, user_email)
  );

  CREATE TABLE IF NOT EXISTS documentations (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    event_title TEXT NOT NULL,
    summary TEXT NOT NULL,
    attendee_count INTEGER NOT NULL DEFAULT 0,
    photos_json TEXT NOT NULL DEFAULT '[]',
    video_url TEXT NULL,
    presentation_url TEXT NULL,
    uploaded_by TEXT NOT NULL,
    uploaded_at TEXT NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activity_reports (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    event_title TEXT NOT NULL,
    organizer_name TEXT NOT NULL,
    organizer_id TEXT NOT NULL,
    submission_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('draft', 'submitted', 'approved', 'revision_requested')),
    total_budget_planned INTEGER NOT NULL DEFAULT 0,
    total_budget_realized INTEGER NOT NULL DEFAULT 0,
    target_participants INTEGER NOT NULL DEFAULT 0,
    actual_attendance INTEGER NOT NULL DEFAULT 0,
    executive_summary TEXT NOT NULL,
    outcomes_and_achievements TEXT NOT NULL,
    obstacles_and_solutions TEXT NULL,
    recommendations TEXT NULL,
    budget_breakdown_json TEXT NOT NULL DEFAULT '[]',
    admin_feedback TEXT NULL,
    reviewed_at TEXT NULL,
    reviewed_by TEXT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  );
`);

// Safe migration for existing SQLite databases created before username column existed
const userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some((c) => c.name === 'username')) {
  db.exec('ALTER TABLE users ADD COLUMN username TEXT NULL');
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username COLLATE NOCASE)');

function seedContent() {
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, username, name, email, password_hash, role, nim, organization, faculty, avatar, phone, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateUsername = db.prepare("UPDATE users SET username = ? WHERE id = ? AND (username IS NULL OR username = '')");
  const migrateMhsUsername = db.prepare(
    "UPDATE users SET username = 'mahasiswa' WHERE id = 'user-mhs-1' AND username = 'budisantoso' AND NOT EXISTS (SELECT 1 FROM users WHERE LOWER(username) = 'mahasiswa')"
  );

  for (const u of SEED_USERS) {
    insertUser.run(
      u.id,
      u.username || null,
      u.name,
      u.email,
      null,
      u.role,
      u.nim || null,
      u.organization || null,
      u.faculty || null,
      u.avatar || null,
      u.phone || null,
      u.status,
      u.createdAt
    );
    if (u.username) {
      updateUsername.run(u.username, u.id);
    }
  }
  migrateMhsUsername.run();

  const insertVenue = db.prepare(`
    INSERT OR REPLACE INTO venues (id, name, building, capacity, facilities_json, active)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const v of SEED_VENUES) {
    insertVenue.run(v.id, v.name, v.building, v.capacity, JSON.stringify(v.facilities || []), v.active ? 1 : 0);
  }

  const insertCat = db.prepare(`
    INSERT OR REPLACE INTO categories (id, name, slug, icon, color, description, active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of SEED_CATEGORIES) {
    insertCat.run(c.id, c.name, c.slug, c.icon, c.color, c.description, c.active ? 1 : 0);
  }

  const insertEvent = db.prepare(`
    INSERT OR REPLACE INTO events (
      id, title, tagline, description, category, poster_url, start_date, end_date,
      start_time, end_time, registration_deadline, location, is_online, meeting_link,
      quota, registered_count, price, status, organizer_id, organizer_name,
      organizer_faculty, organizer_avatar, organizer_contact, admin_notes, featured,
      rundown_json, speakers_json, benefits_json, requirements_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const e of SEED_EVENTS) {
    insertEvent.run(
      e.id,
      e.title,
      e.tagline || null,
      e.description,
      e.category,
      e.posterUrl,
      e.startDate,
      e.endDate,
      e.startTime,
      e.endTime,
      e.registrationDeadline,
      e.location,
      e.isOnline ? 1 : 0,
      e.meetingLink || null,
      e.quota,
      e.registeredCount,
      e.price,
      e.status,
      e.organizerId,
      e.organizerName,
      e.organizerFaculty || null,
      e.organizerAvatar || null,
      e.organizerContact || null,
      e.adminNotes || null,
      e.featured ? 1 : 0,
      JSON.stringify(e.rundown || []),
      JSON.stringify(e.speakers || []),
      JSON.stringify(e.benefits || []),
      JSON.stringify(e.requirements || []),
      e.createdAt
    );
  }

  const insertProposal = db.prepare(`
    INSERT OR REPLACE INTO proposals (
      id, event_id, organizer_id, organizer_name, organizer_contact, event_title,
      category, description, proposal_summary, proposal_doc_url, event_date,
      start_time, end_time, estimated_participants, estimated_budget, venue_id,
      venue_name, booking_status, logistics_json, logistics_notes, status,
      admin_notes, reviewed_by, reviewed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of SEED_PROPOSALS) {
    insertProposal.run(
      p.id,
      p.eventId || null,
      p.organizerId,
      p.organizerName,
      p.organizerContact || null,
      p.eventTitle,
      p.category,
      p.description,
      p.proposalSummary,
      p.proposalDocUrl || null,
      p.eventDate,
      p.startTime,
      p.endTime,
      p.estimatedParticipants,
      p.estimatedBudget,
      p.venueId,
      p.venueName,
      p.bookingStatus,
      JSON.stringify(p.logistics || []),
      p.logisticsNotes || null,
      p.status,
      p.adminNotes || null,
      p.reviewedBy || null,
      p.reviewedAt || null,
      p.createdAt,
      p.updatedAt
    );
  }

  const insertReg = db.prepare(`
    INSERT OR REPLACE INTO registrations (
      id, ticket_code, event_id, event_title, event_date, event_location,
      event_category, event_poster, user_id, user_name, user_nim, user_email,
      user_phone, user_faculty, registered_at, checked_in, checked_in_at, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of SEED_REGISTRATIONS) {
    insertReg.run(
      r.id,
      r.ticketCode,
      r.eventId,
      r.eventTitle,
      r.eventDate,
      r.eventLocation,
      r.eventCategory,
      r.eventPoster,
      r.userId,
      r.userName,
      r.userNim || null,
      r.userEmail,
      r.userPhone || null,
      r.userFaculty || null,
      r.registeredAt,
      r.checkedIn ? 1 : 0,
      r.checkedInAt || null,
      r.notes || null
    );
  }

  const insertDoc = db.prepare(`
    INSERT OR REPLACE INTO documentations (
      id, event_id, event_title, summary, attendee_count, photos_json,
      video_url, presentation_url, uploaded_by, uploaded_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const d of SEED_DOCUMENTATIONS) {
    insertDoc.run(
      d.id,
      d.eventId,
      d.eventTitle,
      d.summary,
      d.attendeeCount,
      JSON.stringify(d.photos || []),
      d.videoUrl || null,
      d.presentationUrl || null,
      d.uploadedBy,
      d.uploadedAt
    );
  }

  const insertRep = db.prepare(`
    INSERT OR REPLACE INTO activity_reports (
      id, event_id, event_title, organizer_name, organizer_id, submission_date,
      status, total_budget_planned, total_budget_realized, target_participants,
      actual_attendance, executive_summary, outcomes_and_achievements,
      obstacles_and_solutions, recommendations, budget_breakdown_json,
      admin_feedback, reviewed_at, reviewed_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const rep of SEED_REPORTS) {
    insertRep.run(
      rep.id,
      rep.eventId,
      rep.eventTitle,
      rep.organizerName,
      rep.organizerId,
      rep.submissionDate,
      rep.status,
      rep.totalBudgetPlanned,
      rep.totalBudgetRealized,
      rep.targetParticipants,
      rep.actualAttendance,
      rep.executiveSummary,
      rep.outcomesAndAchievements,
      rep.obstaclesAndSolutions || null,
      rep.recommendations || null,
      JSON.stringify(rep.budgetBreakdown || []),
      rep.adminFeedback || null,
      rep.reviewedAt || null,
      rep.reviewedBy || null
    );
  }
}

export function initDatabase() {
  const eventCount = db.prepare('SELECT COUNT(*) AS count FROM events').get();
  const discoverableCount = db
    .prepare("SELECT COUNT(*) AS count FROM events WHERE status IN ('approved', 'completed')")
    .get();
  const regCount = db.prepare('SELECT COUNT(*) AS count FROM registrations').get();
  const venueCount = db.prepare('SELECT COUNT(*) AS count FROM venues').get();
  const proposalCount = db.prepare('SELECT COUNT(*) AS count FROM proposals').get();

  if (
    !eventCount?.count ||
    !venueCount?.count ||
    !proposalCount?.count ||
    (!discoverableCount?.count && !regCount?.count)
  ) {
    db.exec('BEGIN');
    try {
      seedContent();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  } else {
    // Ensure seeded usernames are populated on existing DBs
    const updateUsername = db.prepare(
      "UPDATE users SET username = ? WHERE id = ? AND (username IS NULL OR username = '')"
    );
    for (const u of SEED_USERS) {
      if (u.username) updateUsername.run(u.username, u.id);
    }
    db.prepare(
      "UPDATE users SET username = 'mahasiswa' WHERE id = 'user-mhs-1' AND username = 'budisantoso' AND NOT EXISTS (SELECT 1 FROM users WHERE LOWER(username) = 'mahasiswa')"
    ).run();
  }
}

export function resetSeedData() {
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM activity_reports');
    db.exec('DELETE FROM documentations');
    db.exec('DELETE FROM registrations');
    db.exec('DELETE FROM proposals');
    db.exec('DELETE FROM venues');
    db.exec('DELETE FROM events');
    db.exec('DELETE FROM categories');
    seedContent();
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Row mappers
export function mapVenueRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    building: row.building,
    capacity: row.capacity,
    facilities: safeJsonParse(row.facilities_json, []),
    active: Boolean(row.active),
  };
}

export function mapProposalRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    eventId: row.event_id || undefined,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    organizerContact: row.organizer_contact || '',
    eventTitle: row.event_title,
    category: row.category,
    description: row.description,
    proposalSummary: row.proposal_summary,
    proposalDocUrl: row.proposal_doc_url || '',
    eventDate: row.event_date,
    startTime: row.start_time,
    endTime: row.end_time,
    estimatedParticipants: row.estimated_participants,
    estimatedBudget: row.estimated_budget,
    venueId: row.venue_id,
    venueName: row.venue_name,
    bookingStatus: row.booking_status,
    logistics: safeJsonParse(row.logistics_json, []),
    logisticsNotes: row.logistics_notes || '',
    status: row.status,
    adminNotes: row.admin_notes || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewedAt: row.reviewed_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapEventRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    tagline: row.tagline || '',
    description: row.description,
    category: row.category,
    posterUrl: row.poster_url,
    startDate: row.start_date,
    endDate: row.end_date,
    startTime: row.start_time,
    endTime: row.end_time,
    registrationDeadline: row.registration_deadline,
    location: row.location,
    isOnline: Boolean(row.is_online),
    meetingLink: row.meeting_link || undefined,
    quota: row.quota,
    registeredCount: row.registered_count,
    price: row.price,
    status: row.status,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    organizerFaculty: row.organizer_faculty || '',
    organizerAvatar: row.organizer_avatar || '',
    organizerContact: row.organizer_contact || '',
    adminNotes: row.admin_notes || undefined,
    featured: Boolean(row.featured),
    rundown: safeJsonParse(row.rundown_json, []),
    speakers: safeJsonParse(row.speakers_json, []),
    benefits: safeJsonParse(row.benefits_json, []),
    requirements: safeJsonParse(row.requirements_json, []),
    createdAt: row.created_at,
  };
}

export function mapRegistrationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    ticketCode: row.ticket_code,
    eventId: row.event_id,
    eventTitle: row.event_title,
    eventDate: row.event_date,
    eventLocation: row.event_location,
    eventCategory: row.event_category,
    eventPoster: row.event_poster,
    userId: row.user_id,
    userName: row.user_name,
    userNim: row.user_nim || '',
    userEmail: row.user_email,
    userPhone: row.user_phone || '',
    userFaculty: row.user_faculty || '',
    registeredAt: row.registered_at,
    checkedIn: Boolean(row.checked_in),
    checkedInAt: row.checked_in_at || undefined,
    notes: row.notes || undefined,
  };
}

export function mapDocumentationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    eventId: row.event_id,
    eventTitle: row.event_title,
    summary: row.summary,
    attendeeCount: row.attendee_count,
    photos: safeJsonParse(row.photos_json, []),
    videoUrl: row.video_url || undefined,
    presentationUrl: row.presentation_url || undefined,
    uploadedBy: row.uploaded_by,
    uploadedAt: row.uploaded_at,
  };
}

export function mapReportRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    eventId: row.event_id,
    eventTitle: row.event_title,
    organizerName: row.organizer_name,
    organizerId: row.organizer_id,
    submissionDate: row.submission_date,
    status: row.status,
    totalBudgetPlanned: row.total_budget_planned,
    totalBudgetRealized: row.total_budget_realized,
    targetParticipants: row.target_participants,
    actualAttendance: row.actual_attendance,
    executiveSummary: row.executive_summary,
    outcomesAndAchievements: row.outcomes_and_achievements,
    obstaclesAndSolutions: row.obstacles_and_solutions || '',
    recommendations: row.recommendations || '',
    budgetBreakdown: safeJsonParse(row.budget_breakdown_json, []),
    adminFeedback: row.admin_feedback || undefined,
    reviewedAt: row.reviewed_at || undefined,
    reviewedBy: row.reviewed_by || undefined,
  };
}

export function mapCategoryRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    icon: row.icon,
    color: row.color,
    description: row.description || '',
    active: Boolean(row.active),
  };
}

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

export function getUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE').get(email);
}

export function getUserByIdentifier(identifier) {
  return db
    .prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE')
    .get(identifier, identifier);
}

export function checkpointDb() {
  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  } catch {
    // Ignore checkpoint errors if busy
  }
}
