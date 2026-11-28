const USERS_KEY = 'eventkita_users_v2';
const CURRENT_USER_KEY = 'eventkita_current_user_v2';
const EVENTS_KEY = 'eventkita_events_v2';
const REGISTRATIONS_KEY = 'eventkita_registrations_v2';
const DOCUMENTATION_KEY = 'eventkita_documentation_v2';
const REPORTS_KEY = 'eventkita_reports_v2';
const CATEGORIES_KEY = 'eventkita_categories_v2';

// Initial Seed Users (1 akun per role lengkap dengan username/email & password)
export const SEED_USERS = [
  {
    id: 'user-mhs-1',
    name: 'Budi Santoso',
    email: 'budi@mahasiswa.ac.id',
    password: 'mahasiswa123',
    role: 'mahasiswa',
    nim: '13521045',
    faculty: 'Fakultas Ilmu Komputer & Desain',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    phone: '081234567890',
    status: 'active',
    createdAt: '2026-09-01T08:00:00Z',
  },
  {
    id: 'user-panitia-1',
    name: 'Siti Rahma Putri',
    email: 'siti@panitia.ac.id',
    password: 'panitia123',
    role: 'panitia',
    nim: '13520088',
    organization: 'BEM KM & Himpunan Informatika',
    faculty: 'Fakultas Ilmu Komputer',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    phone: '081398765432',
    status: 'active',
    createdAt: '2026-08-15T09:00:00Z',
  },
  {
    id: 'user-admin-1',
    name: 'Dr. Hendra Wijaya, M.Sc.',
    email: 'hendra@kampus.ac.id',
    password: 'admin123',
    role: 'admin',
    organization: 'Biro Kemahasiswaan & Alumni (BIMA)',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
    phone: '081122334455',
    status: 'active',
    createdAt: '2026-01-10T08:00:00Z',
  },
];

// Initial Categories
export const SEED_CATEGORIES = [
  {
    id: 'cat-tech',
    name: 'Teknologi & AI',
    slug: 'teknologi',
    icon: 'Cpu',
    color: '#7048E8',
    description: 'Hackathon, bootcamp coding, AI & machine learning, IoT, dan inovasi digital.',
    active: true,
  },
  {
    id: 'cat-arts',
    name: 'Seni & Budaya',
    slug: 'seni-budaya',
    icon: 'Palette',
    color: '#EC4899',
    description: 'Konser musik, pentas tari teater, pameran seni rupa, dan festival budaya.',
    active: true,
  },
  {
    id: 'cat-career',
    name: 'Karir & Networking',
    slug: 'karir',
    icon: 'Briefcase',
    color: '#4169E1',
    description: 'Bursa kerja kampus, campus hiring, seminar CV ATS, dan temu alumni profesional.',
    active: true,
  },
  {
    id: 'cat-workshop',
    name: 'Workshop & Skill',
    slug: 'workshop',
    icon: 'GraduationCap',
    color: '#F59E0B',
    description: 'Pelatihan praktis desain grafis, public speaking, data analytics, dan leadership.',
    active: true,
  },
  {
    id: 'cat-sports',
    name: 'Olahraga & E-Sport',
    slug: 'olahraga',
    icon: 'Trophy',
    color: '#10B981',
    description: 'Turnamen futsal, basket, bulutangkis, MLBB, dan lari kampus sehat.',
    active: true,
  },
  {
    id: 'cat-academic',
    name: 'Akademik & Riset',
    slug: 'akademik',
    icon: 'BookOpen',
    color: '#6366F1',
    description: 'Simposium nasional, call for papers, konferensi ilmiah, dan bedah buku.',
    active: true,
  },
];

// Initial Seed Events
export const SEED_EVENTS = [
  {
    id: 'evt-2026-001',
    title: 'Nusantara AI & Tech Summit 2026',
    tagline: 'Membangun Ekosistem Generative AI & Cloud Terbuka untuk Talenta Muda Indonesia',
    description: 'Konferensi tahunan teknologi terbesar mahasiswa se-Indonesia. Hadir dengan 3 panggung paralel membahas Foundation Models, Computer Vision, Cloud Native Infrastructure, serta sesi pameran karya teknologi mahasiswa berprestasi.',
    category: 'Teknologi & AI',
    posterUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-11-20',
    endDate: '2026-11-20',
    startTime: '08:30',
    endTime: '16:30',
    registrationDeadline: '2026-11-18',
    location: 'Auditorium Graha Widya Utama, Lt. 2',
    isOnline: false,
    quota: 350,
    registeredCount: 312,
    price: 0,
    status: 'approved',
    organizerId: 'user-panitia-1',
    organizerName: 'Himpunan Mahasiswa Informatika',
    organizerFaculty: 'Fakultas Ilmu Komputer',
    organizerAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'hmif@kampus.ac.id | 081398765432',
    featured: true,
    createdAt: '2026-10-15T09:00:00Z',
    rundown: [
      { time: '08:00 - 08:30', activity: 'Registrasi & Penukaran Gelang ID Card' },
      { time: '08:30 - 09:15', activity: 'Opening Ceremony & Sambutan Wakil Rektor Kemahasiswaan' },
      { time: '09:15 - 10:45', activity: 'Keynote 1: Frontier Models and Beyond', speaker: 'Dr. Arya Suryadarma (AI Research Lead)' },
      { time: '10:45 - 12:00', activity: 'Panel Discussion: Ethical AI & Smart Campus Solutions' },
      { time: '12:00 - 13:15', activity: 'Ishoma & Interactive Demo Booth Exhibition' },
      { time: '13:15 - 15:00', activity: 'Breakout Track Workshops: Hands-on Gemini & Python' },
      { time: '15:00 - 16:30', activity: 'Pitching Showcase & Awarding Ceremony' },
    ],
    speakers: [
      {
        name: 'Dr. Arya Suryadarma',
        role: 'Principal AI Scientist',
        organization: 'Nusantara AI Labs',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      },
      {
        name: 'Maya Anindya',
        role: 'VP of Product Engineering',
        organization: 'Tech Unicorn Indonesia',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
      },
    ],
    benefits: [
      'Sertifikat Resmi Ber-SKPI (Bobot 2 Poin)',
      'Konsumsi Siang & Coffee Break Pagi/Sore',
      'Exclusive Swag Pack (Tote bag, Lanyard, Tech Sticker)',
      'Akses Materi & Kode Laboratorium Cloud',
      'Kesempatan Fast-track Interview Magang',
    ],
    requirements: [
      'Mahasiswa aktif perguruan tinggi (wajib menunjukkan KTM/Kartu Mahasiswa)',
      'Membawa laptop pribadi dengan charger untuk sesi Hands-on',
      'Berpakaian rapi dan sopan berkerah',
    ],
  },
  {
    id: 'evt-2026-002',
    title: 'Gelar Seni & Pesta Musik Kampus (GSPM) 2026',
    tagline: 'Harmoni Ekspresi, Kolaborasi Mahasiswa Lintas Generasi',
    description: 'Panggung perayaan seni budaya terbesar dengan kolaborasi orkestra mahasiswa, tarian kontemporer tradisional nusantara, dan penampilan band indie mahasiswa terfavorit.',
    category: 'Seni & Budaya',
    posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-11-25',
    endDate: '2026-11-25',
    startTime: '17:00',
    endTime: '22:30',
    registrationDeadline: '2026-11-24',
    location: 'Open Air Amphitheater Kampus Barat',
    isOnline: false,
    quota: 800,
    registeredCount: 680,
    price: 25000,
    status: 'approved',
    organizerId: 'user-panitia-1',
    organizerName: 'Unit Kegiatan Mahasiswa Seni Musik & Tari',
    organizerFaculty: 'Biro Kemahasiswaan',
    organizerAvatar: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'artfest@kampus.ac.id',
    featured: true,
    createdAt: '2026-10-18T14:00:00Z',
    rundown: [
      { time: '16:30 - 17:30', activity: 'Open Gate & Pasar Kuliner Kreatif Mahasiswa' },
      { time: '17:30 - 18:30', activity: 'Tari Kontemporer Saman & Gandrung Modern' },
      { time: '18:30 - 19:30', activity: 'Orkestra Mahasiswa: Symphonic Nusantara' },
      { time: '19:30 - 22:30', activity: 'Main Concert & Special Guest Indie Performer' },
    ],
    speakers: [
      {
        name: 'Rian Pradana',
        role: 'Music Director & Conductor',
        organization: 'Campus Symphony Ensemble',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      },
    ],
    benefits: ['Tiket Gelang Festival Eksklusif', 'Voucher Kuliner Bazar Rp 10.000', 'Doorprize Gitar & Merchandise'],
    requirements: ['Dilarang membawa benda tajam atau minuman keras', 'Menjaga kebersihan area amfiteater'],
  },
  {
    id: 'evt-2026-003',
    title: 'Campus Career & Internship Expo 2026',
    tagline: 'Jembatan Karir Profesional Mahasiswa dengan 40+ Perusahaan Multinasional',
    description: 'Temui recruiter terkemuka dari sektor perbankan, teknologi, FMCG, BUMN, dan startup unicorn. Siapkan CV terbaik untuk walk-in interview dan portfolio review langsung!',
    category: 'Karir & Networking',
    posterUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-11-28',
    endDate: '2026-11-29',
    startTime: '09:00',
    endTime: '16:00',
    registrationDeadline: '2026-11-27',
    location: 'Convention Center Kampus Pusat, Hall A & B',
    isOnline: false,
    quota: 1200,
    registeredCount: 890,
    price: 0,
    status: 'approved',
    organizerId: 'user-panitia-1',
    organizerName: 'Campus Career Development Center (CDC)',
    organizerFaculty: 'Universitas',
    organizerAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'cdc@kampus.ac.id',
    featured: false,
    createdAt: '2026-10-20T10:00:00Z',
    rundown: [
      { time: '09:00 - 10:00', activity: 'Company Pitch Session & Industry Insights' },
      { time: '10:00 - 14:00', activity: 'Walk-in Interview & CV Review Booth' },
      { time: '14:00 - 15:30', activity: 'Masterclass: How to Ace Behavioral Interviews' },
    ],
    speakers: [
      {
        name: 'Sarah Wijayanti',
        role: 'Head of Talent Acquisition',
        organization: 'Southeast Asia Tech Group',
        avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=200&q=80',
      },
    ],
    benefits: ['Akses langsung ke 40+ Perusahaan', 'Free CV Review oleh HR Profesional', 'Sertifikat Kehadiran'],
    requirements: ['Wajib membawa cetak CV minimal 5 lembar', 'Mengenakan pakaian formal / business casual'],
  },
  {
    id: 'evt-2026-004',
    title: 'Rektor Cup 2026: Campus Basketball League',
    tagline: 'Semangat Sportivitas & Persaudaraan Antar Fakultas',
    description: 'Kejuaraan basket tahunan paling bergengsi antar fakultas. Perebutan piala bergilir Rektor dengan pertandingan sengit fase knock-out hingga Grand Final.',
    category: 'Olahraga & E-Sport',
    posterUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-12-05',
    endDate: '2026-12-07',
    startTime: '13:00',
    endTime: '21:00',
    registrationDeadline: '2026-12-03',
    location: 'GOR Indoor Olahraga Kampus',
    isOnline: false,
    quota: 500,
    registeredCount: 420,
    price: 15000,
    status: 'approved',
    organizerId: 'user-panitia-1',
    organizerName: 'BEM Badan Keolahragaan Mahasiswa',
    organizerFaculty: 'Universitas',
    organizerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'olahraga@kampus.ac.id',
    featured: false,
    createdAt: '2026-10-25T11:00:00Z',
    rundown: [
      { time: '13:00 - 15:30', activity: 'Quarter Final Match 1 & 2' },
      { time: '16:00 - 18:30', activity: 'Semi-Final Match' },
      { time: '19:30 - 21:00', activity: 'Grand Final & Awarding Cup Ceremony' },
    ],
    speakers: [],
    benefits: ['Tiket Masuk Semua Pertandingan', 'Snack & Air Mineral', 'Kupon Undian Jersey Original'],
    requirements: ['Membawa tiket digital QR EVENT.KITA', 'Tertib dan sportif'],
  },
  {
    id: 'evt-2026-005',
    title: 'UI/UX Design Sprint Masterclass: Zero to Figma Hero',
    tagline: 'Pelatihan Intensif Desain Produk Digital Standar Industri Startup',
    description: 'Pelajari metodologi Design Sprint dari Google Ventures, arsitektur informasi, design system, auto-layout tingkat lanjut, dan interaksi micro-animation.',
    category: 'Workshop & Skill',
    posterUrl: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-12-12',
    endDate: '2026-12-12',
    startTime: '10:00',
    endTime: '15:30',
    registrationDeadline: '2026-12-10',
    location: 'Lab Multimedia 3 & Live Streaming Zoom',
    isOnline: true,
    meetingLink: 'https://zoom.us/j/campus-design-sprint-2026',
    quota: 100,
    registeredCount: 98,
    price: 0,
    status: 'approved',
    organizerId: 'user-panitia-1',
    organizerName: 'Google Developer Student Club (GDSC)',
    organizerFaculty: 'Fakultas Teknik',
    organizerAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'gdsc@kampus.ac.id',
    featured: false,
    createdAt: '2026-11-01T08:00:00Z',
    rundown: [
      { time: '10:00 - 11:30', activity: 'Understanding User Pain Points & Wireframing' },
      { time: '11:30 - 13:00', activity: 'Component Tokens & Design Systems in Figma' },
      { time: '13:00 - 15:30', activity: 'Live Feedback & Portfolio Showcase Crit' },
    ],
    speakers: [
      {
        name: 'Fauzan Hakim',
        role: 'Lead Product Designer',
        organization: 'Fintech Nusantara',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      },
    ],
    benefits: ['Template Figma UI Kit Premium', 'E-Sertifikat Terverifikasi', 'Akses Recording Seumur Hidup'],
    requirements: ['Telah menginstall Figma desktop app', 'Akun Figma terverifikasi email kampus'],
  },
  {
    id: 'evt-2026-006',
    title: 'Simposium Riset & Publikasi Ilmiah Scopus 2026',
    tagline: 'Akselerasi Publikasi Mahasiswa & Dosen Menuju Reputasi Internasional',
    description: 'Pengajuan proposal kegiatan simposium akademik yang membahas strategi penulisan artikel ilmiah bereputasi, peer-review insights, dan pengelolaan data riset.',
    category: 'Akademik & Riset',
    posterUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-12-18',
    endDate: '2026-12-18',
    startTime: '09:00',
    endTime: '15:00',
    registrationDeadline: '2026-12-15',
    location: 'Gedung Rektorat Lt. 4, Ruang Senat',
    isOnline: false,
    quota: 150,
    registeredCount: 45,
    price: 0,
    status: 'pending',
    organizerId: 'user-panitia-1',
    organizerName: 'Lembaga Penelitian & Pengabdian Mahasiswa (LPPM)',
    organizerFaculty: 'Universitas',
    organizerAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'lppm@kampus.ac.id',
    featured: false,
    createdAt: '2026-11-10T11:00:00Z',
    rundown: [
      { time: '09:00 - 10:30', activity: 'Bedah Kriteria Jurnal Q1 & Q2' },
      { time: '10:30 - 12:00', activity: 'Plagiarisme, AI Detection, dan Etika Penulisan' },
      { time: '13:00 - 15:00', activity: 'Sesi Review Abstrak Peserta Terpilih' },
    ],
    speakers: [
      {
        name: 'Prof. Dr. Ir. Gunawan W.',
        role: 'Ketua Dewan Riset Kampus',
        organization: 'Universitas Riset Unggul',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
      },
    ],
    benefits: ['SKPI 3 Poin', 'Buku Panduan Penulisan Scopus', 'Konsumsi & Sertifikat'],
    requirements: ['Mahasiswa tingkat akhir atau pascasarjana'],
  },
  {
    id: 'evt-2026-007',
    title: 'Pelatihan Kader Pemimpin Mahasiswa (PKPM) 2026',
    tagline: 'Menempa Karakter Kepemimpinan Transformatif & Integritas Kampus',
    description: 'Kegiatan kepemimpinan organisasi internal yang telah selesai dilaksanakan bulan lalu.',
    category: 'Workshop & Skill',
    posterUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80',
    startDate: '2026-10-10',
    endDate: '2026-10-11',
    startTime: '08:00',
    endTime: '17:00',
    registrationDeadline: '2026-10-08',
    location: 'Pusat Pembinaan Mahasiswa Gedung C',
    isOnline: false,
    quota: 120,
    registeredCount: 120,
    price: 0,
    status: 'completed',
    organizerId: 'user-panitia-1',
    organizerName: 'BEM KM Universitas',
    organizerFaculty: 'Universitas',
    organizerAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    organizerContact: 'bem@kampus.ac.id',
    featured: false,
    createdAt: '2026-09-15T09:00:00Z',
    rundown: [
      { time: '08:00 - 12:00', activity: 'Public Policy & Student Activism' },
      { time: '13:00 - 17:00', activity: 'Simulation of Campus Senate Hearing' },
    ],
    speakers: [],
    benefits: ['Piagam Kepemimpinan', 'Relasi Lintas Himpunan'],
    requirements: ['Pengurus aktif UKM / BEM'],
  },
];

// Initial Seed Registrations
export const SEED_REGISTRATIONS = [
  {
    id: 'reg-001',
    ticketCode: 'EK-94812',
    eventId: 'evt-2026-001',
    eventTitle: 'Nusantara AI & Tech Summit 2026',
    eventDate: '2026-11-20',
    eventLocation: 'Auditorium Graha Widya Utama, Lt. 2',
    eventCategory: 'Teknologi & AI',
    eventPoster: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    userId: 'user-mhs-1',
    userName: 'Budi Santoso',
    userNim: '13521045',
    userEmail: 'budi@mahasiswa.ac.id',
    userPhone: '081234567890',
    userFaculty: 'Fakultas Ilmu Komputer & Desain',
    registeredAt: '2026-10-16T11:24:00Z',
    checkedIn: false,
    notes: 'Tertarik dengan breakout track Hands-on Gemini',
  },
  {
    id: 'reg-002',
    ticketCode: 'EK-77219',
    eventId: 'evt-2026-007',
    eventTitle: 'Pelatihan Kader Pemimpin Mahasiswa (PKPM) 2026',
    eventDate: '2026-10-10',
    eventLocation: 'Pusat Pembinaan Mahasiswa Gedung C',
    eventCategory: 'Workshop & Skill',
    eventPoster: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80',
    userId: 'user-mhs-1',
    userName: 'Budi Santoso',
    userNim: '13521045',
    userEmail: 'budi@mahasiswa.ac.id',
    userPhone: '081234567890',
    userFaculty: 'Fakultas Ilmu Komputer & Desain',
    registeredAt: '2026-09-20T14:10:00Z',
    checkedIn: true,
    checkedInAt: '2026-10-10T08:14:22Z',
    notes: 'Perwakilan Divisi Pengabdian Himpunan',
  },
  {
    id: 'reg-003',
    ticketCode: 'EK-31849',
    eventId: 'evt-2026-001',
    eventTitle: 'Nusantara AI & Tech Summit 2026',
    eventDate: '2026-11-20',
    eventLocation: 'Auditorium Graha Widya Utama, Lt. 2',
    eventCategory: 'Teknologi & AI',
    eventPoster: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    userId: 'user-mhs-2',
    userName: 'Anisa Maharani',
    userNim: '13521099',
    userEmail: 'anisa@mahasiswa.ac.id',
    userPhone: '085711223344',
    userFaculty: 'Sains Komputasi',
    registeredAt: '2026-10-17T09:40:00Z',
    checkedIn: true,
    checkedInAt: '2026-11-20T08:15:00Z',
  },
  {
    id: 'reg-004',
    ticketCode: 'EK-55201',
    eventId: 'evt-2026-001',
    eventTitle: 'Nusantara AI & Tech Summit 2026',
    eventDate: '2026-11-20',
    eventLocation: 'Auditorium Graha Widya Utama, Lt. 2',
    eventCategory: 'Teknologi & AI',
    eventPoster: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    userId: 'user-mhs-3',
    userName: 'Dimas Kurniawan',
    userNim: '18221012',
    userEmail: 'dimas@mahasiswa.ac.id',
    userPhone: '087812345678',
    userFaculty: 'Sistem Teknologi Informasi',
    registeredAt: '2026-10-18T10:15:00Z',
    checkedIn: false,
  },
];

// Initial Seed Documentation
export const SEED_DOCUMENTATIONS = [
  {
    id: 'doc-001',
    eventId: 'evt-2026-007',
    eventTitle: 'Pelatihan Kader Pemimpin Mahasiswa (PKPM) 2026',
    summary: 'Kegiatan berlangsung sukses selama dua hari dengan 120 perwakilan organisasi mahasiswa. Peserta menyusun 12 inisiatif kolaborasi pengabdian masyarakat kampus.',
    attendeeCount: 120,
    photos: [
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    ],
    videoUrl: 'https://youtube.com/watch?v=sample-campus-event',
    presentationUrl: 'https://campus.ac.id/materials/pkpm-2026-handbook.pdf',
    uploadedBy: 'Siti Rahma Putri (Panitia)',
    uploadedAt: '2026-10-14T10:00:00Z',
  },
  {
    id: 'doc-002',
    eventId: 'evt-2026-001',
    eventTitle: 'Pameran Preview Nusantara AI & Tech Summit',
    summary: 'Preview instalasi robotika dan AI demo booth yang dipersiapkan oleh mahasiswa di koridor utama.',
    attendeeCount: 150,
    photos: [
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    ],
    uploadedBy: 'Biro Kemahasiswaan',
    uploadedAt: '2026-10-25T15:00:00Z',
  },
];

// Initial Seed Activity Reports (LPJ)
export const SEED_REPORTS = [
  {
    id: 'lpj-2026-001',
    eventId: 'evt-2026-007',
    eventTitle: 'Pelatihan Kader Pemimpin Mahasiswa (PKPM) 2026',
    organizerName: 'BEM KM Universitas',
    organizerId: 'user-panitia-1',
    submissionDate: '2026-10-15',
    status: 'approved',
    totalBudgetPlanned: 15000000,
    totalBudgetRealized: 14250000,
    targetParticipants: 120,
    actualAttendance: 120,
    executiveSummary: 'PKPM 2026 telah terlaksana secara luring dengan kehadiran penuh 100%. Seluruh rangkaian materi kepemimpinan dan sidang simulasi selesai sesuai jadwal.',
    outcomesAndAchievements: '12 proposal pengabdian berhasil disahkan. Terbentuk forum silaturahmi ketua lembaga mahasiswa lintas fakultas angkatan 2026.',
    obstaclesAndSolutions: 'Kendala teknis sound system aula di hari pertama teratasi cepat dengan koordinasi teknisi gedung kampus.',
    recommendations: 'Disarankan alokasi waktu simulasi sidang diperpanjang 1 jam pada periode tahun depan.',
    budgetBreakdown: [
      { item: 'Konsumsi 120 Peserta x 2 Hari', cost: 7200000 },
      { item: 'Honorarium 3 Pembicara Eksternal', cost: 4500000 },
      { item: 'Sertifikat, Map, & Buku Panduan', cost: 1550000 },
      { item: 'Spanduk & Dekorasi Aula', cost: 1000000 },
    ],
    adminFeedback: 'LPJ sangat rapi dan lengkap dengan kuitansi lampiran. Disetujui tanpa catatan.',
    reviewedAt: '2026-10-18T10:30:00Z',
    reviewedBy: 'Dr. Hendra Wijaya, M.Sc.',
  },
];

export function getStoredUsers() {
  try {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
      return SEED_USERS;
    }
    const parsed = JSON.parse(data);
    return parsed.map((u) => {
      if (u.password) return u;
      const seedMatch = SEED_USERS.find((s) => s.email === u.email);
      return { ...u, password: seedMatch ? seedMatch.password : 'password123' };
    });
  } catch {
    return SEED_USERS;
  }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser() {
  try {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    if (!data) {
      const defaultUser = SEED_USERS[0];
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(defaultUser));
      return defaultUser;
    }
    return JSON.parse(data);
  } catch {
    return SEED_USERS[0];
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function getStoredEvents() {
  try {
    const data = localStorage.getItem(EVENTS_KEY);
    if (!data) {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(SEED_EVENTS));
      return SEED_EVENTS;
    }
    return JSON.parse(data);
  } catch {
    return SEED_EVENTS;
  }
}

export function saveEvents(events) {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

export function getStoredRegistrations() {
  try {
    const data = localStorage.getItem(REGISTRATIONS_KEY);
    if (!data) {
      localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(SEED_REGISTRATIONS));
      return SEED_REGISTRATIONS;
    }
    return JSON.parse(data);
  } catch {
    return SEED_REGISTRATIONS;
  }
}

export function saveRegistrations(regs) {
  localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(regs));
}

export function getStoredDocumentation() {
  try {
    const data = localStorage.getItem(DOCUMENTATION_KEY);
    if (!data) {
      localStorage.setItem(DOCUMENTATION_KEY, JSON.stringify(SEED_DOCUMENTATIONS));
      return SEED_DOCUMENTATIONS;
    }
    return JSON.parse(data);
  } catch {
    return SEED_DOCUMENTATIONS;
  }
}

export function saveDocumentation(docs) {
  localStorage.setItem(DOCUMENTATION_KEY, JSON.stringify(docs));
}

export function getStoredReports() {
  try {
    const data = localStorage.getItem(REPORTS_KEY);
    if (!data) {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(SEED_REPORTS));
      return SEED_REPORTS;
    }
    return JSON.parse(data);
  } catch {
    return SEED_REPORTS;
  }
}

export function saveReports(reports) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
}

export function getStoredCategories() {
  try {
    const data = localStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(SEED_CATEGORIES));
      return SEED_CATEGORIES;
    }
    return JSON.parse(data);
  } catch {
    return SEED_CATEGORIES;
  }
}

export function saveCategories(cats) {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(cats));
}

export function resetAllStorageToDefaults() {
  localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(SEED_USERS[0]));
  localStorage.setItem(EVENTS_KEY, JSON.stringify(SEED_EVENTS));
  localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(SEED_REGISTRATIONS));
  localStorage.setItem(DOCUMENTATION_KEY, JSON.stringify(SEED_DOCUMENTATIONS));
  localStorage.setItem(REPORTS_KEY, JSON.stringify(SEED_REPORTS));
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(SEED_CATEGORIES));
}
