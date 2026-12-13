export type EducationLevelId = 'paud' | 'tk' | 'sdit';

export interface OrgNode {
  id: string;
  role: string;
  person: string;
  unit: string;
  mandate: string;
}

export interface CurriculumItem {
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface EducationLevel {
  id: EducationLevelId;
  shortLabel: string;
  name: string;
  tagline: string;
  ageRange: string;
  programType: string;
  schedule: string;
  image: string;
  imageAlt: string;
  description: string;
  highlights: string[];
  tuitionMonthly: string;
  enrollmentFee: string;
}

export interface SpmbWave {
  id: string;
  name: string;
  period: string;
  status: string;
  benefit: string;
  testDate: string;
}

export interface SpmbRecord {
  registrationNumber: string;
  studentName: string;
  level: EducationLevelId;
  programMode: 'Fullday School' | 'Boarding School';
  track: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  previousSchool: string;
  submittedAt: string;
  status: 'Menunggu Verifikasi Berkas' | 'Jadwal Observasi Siswa' | 'Diterima — Daftar Ulang';
  observationSchedule: string;
  notes: string;
}

export type NewsCategory =
  | 'Berita Sekolah'
  | 'Artikel Pendidikan'
  | 'Program Karakter'
  | 'Pengumuman'
  | 'Agenda';

export interface NewsArticle {
  id: string;
  category: NewsCategory;
  title: string;
  excerpt: string;
  date: string;
  uploadedAt?: string;
  createdAtMs?: number;
  readTime: string;
  author: string;
  image: string;
  imageAlt: string;
  body: string[];
  published?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  hours: string;
  description: string;
  actionLabel: string;
  topicValue: string;
}

export const IMAGES = {
  heroCampus: '/src/assets/images/hero_campus_architecture_1796274699462.jpg',
  libraryLearning: '/src/assets/images/yayasan_library_learning_1796274699230.jpg',
  elementaryArt: '/src/assets/images/student_coloring_editorial_1796305514216.jpg',
  tkClassroom: '/src/assets/images/tk_coloring_authentic_luxury_1796305937107.jpg',
  sditClassroom: '/src/assets/images/sdit_classroom_authentic_luxury_1796311603540.jpg',
  academicShowcase: '/src/assets/images/phbk_ihf_workshop_complete_1796308377478.jpg',
  boardingHalaqah: '/assets/aistudio/boarding_1.jpg_0e783428.jpeg',
  sportsPavilion: '/assets/aistudio/Ftsl_5_3fa588ba.png',
};

export const FOUNDATION_PROFILE = {
  name: 'Yayasan Pendidikan Cahaya Qolbu',
  shortName: 'Cahaya Qolbu',
  address:
    'Dusun Kamalsari RT/RW 015/003, Desa Kertajaya, Kecamatan Tambakdahan, Kabupaten Subang, Jawa Barat',
  vision:
    'Mewujudkan generasi Qurani yang berakhlak mulia, berkarakter tangguh, serta unggul dalam kecakapan global berstandar Cambridge.',
  missions: [
    {
      index: '01',
      title: 'Pendidikan Holistik Berbasis Karakter',
      detail:
        'Membentuk adab, kejujuran, kemandirian, dan kecintaan terhadap Al-Qur’an dalam seluruh aktivitas belajar dan keseharian siswa.',
    },
    {
      index: '02',
      title: 'Integrasi Kurikulum Cambridge & Nasional',
      detail:
        'Memperkuat literasi Bahasa Inggris, Matematika, dan Sains dengan pendekatan aktif agar siswa siap bersaing secara global.',
    },
    {
      index: '03',
      title: 'Layanan Fullday & Boarding School Terpadu',
      detail:
        'Menghadirkan pembinaan harian penuh maupun asrama yang nyaman, terawasi, dan selaras antara sekolah serta keluarga.',
    },
  ],
  aboutText:
    'Yayasan Pendidikan Cahaya Qolbu hadir di Desa Kertajaya, Kecamatan Tambakdahan, Subang sebagai wadah pendidikan Islam terpadu untuk jenjang KOBER (Kelompok Bermain), TK IT (Taman Kanak-Kanak Islam Terpadu), dan Sekolah Dasar Islam Terpadu (SDIT). Kami menggabungkan pembiasaan akhlak mulia melalui Pendidikan Holistik Berbasis Karakter dengan kecakapan akademik berwawasan internasional melalui kerangka Cambridge.',
};

export const FOUNDATION_STRUCTURE: OrgNode[] = [
  {
    id: 'pembina-yayasan',
    role: 'Pembina / Pendiri Yayasan',
    person: 'Drs. Ahmad Syaikhu',
    unit: 'Pembina & Pendiri Yayasan Pendidikan Cahaya Qolbu',
    mandate:
      'Menjaga ruhiyah, nilai dasar pendidikan Islam, arah pengembangan lembaga, serta membina kebijakan strategis yayasan.',
  },
  {
    id: 'ketua-yayasan',
    role: 'Ketua Yayasan',
    person: 'Teguh Helmi Maulana, S.H.',
    unit: 'Pengurus Yayasan Pendidikan Cahaya Qolbu',
    mandate:
      'Memimpin pengelolaan operasional yayasan, mengoordinasikan kepala sekolah di tiap jenjang, serta menjamin mutu layanan Fullday dan Boarding School.',
  },
];

export const SCHOOL_PRINCIPALS: OrgNode[] = [
  {
    id: 'kepala-paud',
    role: 'Kepala Sekolah KOBER (Kelompok Bermain)',
    person: 'Bunda Teti Herawati, S.Pd.',
    unit: 'KOBER Cahaya Qolbu',
    mandate:
      'Memimpin layanan stimulasi tumbuh kembang anak usia dini, pembiasaan karakter awal, dan pembelajaran berbasis bermain yang hangat.',
  },
  {
    id: 'kepala-tk',
    role: 'Kepala Sekolah TK IT (Taman Kanak-Kanak Islam Terpadu)',
    person: "Bunda Lu'Lu, S.Pd.",
    unit: 'TK IT Cahaya Qolbu',
    mandate:
      'Mengarahkan pembelajaran persiapan sekolah dasar, pengenalan literasi dua bahasa, serta penanaman adab sehari-hari.',
  },
  {
    id: 'kepala-sdit',
    role: 'Kepala Sekolah SDIT',
    person: 'Ms. Fanny Nurafina, M.Pd.',
    unit: 'SDIT Cahaya Qolbu (Fullday & Boarding)',
    mandate:
      'Mengelola pelaksanaan Kurikulum Holistik Berbasis Karakter dan Cambridge, program Tahfidz Al-Qur’an, serta pembinaan asrama Boarding School.',
  },
];

export const CURRICULUM_PILLARS: CurriculumItem[] = [
  {
    number: '01',
    title: 'Pendidikan Holistik Berbasis Karakter',
    subtitle: '9 Pilar Karakter & Adab Islami',
    description:
      'Penerapan PHBK dilakukan melalui Pengaliran Pilar Karakter dengan berbagai metode, seperti Knowing-Reasoning-Feeling dalam aktifitas pelajar dan keseharian siswa.',
  },
  {
    number: '02',
    title: 'Kurikulum Cambridge & Nasional',
    subtitle: 'English · Mathematics · Science',
    description:
      'Memadukan Kurikulum Merdeka dengan materi Cambridge Primary untuk membiasakan nalar ilmiah dan komunikasi Bahasa Inggris sejak dini.',
  },
  {
    number: '03',
    title: 'Program Fullday School',
    subtitle: 'Belajar Sehari Penuh Terjadwal',
    description:
      'Keseimbangan jam akademik, istirahat siang, shalat berjamaah, makan siang bergizi, dan pengayaan bakat hingga sore hari.',
  },
  {
    number: '04',
    title: 'Program Boarding School',
    subtitle: 'Asrama Anak Terbimbing',
    description:
      'Pembinaan asrama khusus jenjang SDIT untuk pendalaman hafalan Al-Qur’an, kemandirian hidup, serta pengawasan pengasuh 24 jam.',
  },
];

export const EDUCATION_LEVELS: EducationLevel[] = [
  {
    id: 'paud',
    shortLabel: 'KOBER',
    name: 'KOBER (Kelompok Bermain) Cahaya Qolbu',
    tagline: 'Tumbuh Ceria dengan Kasih Sayang dan Pembiasaan Karakter Baik',
    ageRange: 'Usia 2,5 – 4 Tahun',
    programType: 'Reguler Pagi & Fullday',
    schedule: 'Senin – Jumat · 07.30 – 11.30 WIB (Fullday s.d. 15.30 WIB)',
    image: IMAGES.elementaryArt,
    imageAlt: 'Anak-anak KOBER bermain dan berkreasi bersama guru pendamping di kelas yang cerah',
    description:
      'Menstimulasi motorik kasar-halus, bahasa, kemandirian dasar, serta pengenalan doa harian dan kisah keteladanan dalam suasana belajar yang ramah anak.',
    highlights: [
      'Pembiasaan adab makan, salam, dan berbagi',
      'Pengenalan kosa kata Bahasa Indonesia & Bahasa Inggris sederhana',
      'Stimulasi sensorik, seni rupa, dan bermain di alam terbuka',
      'Pemantauan perkembangan anak berkala bersama orang tua',
    ],
    tuitionMonthly: 'Reguler (Non Fullday): Rp 100.000 / bulan · Fullday: Rp 600.000 / bulan',
    enrollmentFee: 'Rp 2.500.000',
  },
  {
    id: 'tk',
    shortLabel: 'TK IT',
    name: 'TK IT (Taman Kanak-Kanak Islam Terpadu) Cahaya Qolbu',
    tagline: 'Siap Melangkah ke Sekolah Dasar dengan Karakter Kuat & Percaya Diri',
    ageRange: 'Usia 4 – 6 Tahun',
    programType: 'Fullday School',
    schedule: 'Senin – Jumat · 07.30 – 15.30 WIB',
    image: IMAGES.tkClassroom,
    imageAlt: 'Murid TK IT (Taman Kanak-Kanak Islam Terpadu) Cahaya Qolbu mewarnai dan belajar kreatif di ruang kelas yang cerah dan nyaman',
    description:
      'Memadukan metode sentra bermain aktif, pengenalan huruf hijaiyah & baca-tulis-hitung awal, serta pengenalan Cambridge Early Years melalui lagu dan cerita.',
    highlights: [
      'Pembiasaan 9 Pilar Karakter & hafalan surat pendek Juz 30',
      'Pengenalan Cambridge English Phonics & berhitung logis',
      'Kegiatan memasak mini, berkebun, dan melatih kemandirian',
      'Pendampingan kesiapan mental masuk jenjang Sekolah Dasar',
    ],
    tuitionMonthly: 'Reguler (Non Fullday): Rp 100.000 / bulan · Fullday: Rp 600.000 / bulan',
    enrollmentFee: 'Rp 2.500.000',
  },
  {
    id: 'sdit',
    shortLabel: 'SDIT Cahaya Qolbu',
    name: 'Sekolah Dasar Islam Terpadu (SDIT) Cahaya Qolbu',
    tagline: 'Unggul Akademik Berstandar Cambridge, Kokoh Ibadah dan Akhlak',
    ageRange: 'Usia 6 – 12 Tahun (Kelas I – VI)',
    programType: 'Fullday School & Boarding School',
    schedule: 'Fullday 07.15 – 15.30 WIB · Boarding Asrama Terbimbing',
    image: IMAGES.sditClassroom,
    imageAlt: 'Siswa SDIT Cahaya Qolbu belajar dengan khidmat di ruang kelas yang terang dan nyaman',
    description:
      'Sekolah dasar terpadu yang menyeimbangkan Kurikulum Nasional, Cambridge Primary (English, Math, Science), Pendidikan Holistik Berbasis Karakter, serta pilihan kelas Fullday atau Boarding School.',
    highlights: [
      'Kurikulum Cambridge Primary & Pendidikan Holistik Berbasis Karakter',
      'Program Tahfidz Al-Qur’an bertahap dengan bimbingan musyrif/ah',
      'Pilihan Program Fullday atau Boarding School (Asrama Khusus Putra/Putri)',
      'Ekstrakurikuler Pramuka, Marching Band, Pencak Silat, Futsal, Seni Tari, Seni Rupa, English Club, Math Club, dll.',
    ],
    tuitionMonthly: 'Rp 800.000 / bulan (Fullday) · Rp 1.000.000 / bulan (Boarding)',
    enrollmentFee: 'Gelombang I: Rp 8.790.000 · Gelombang II: Rp 9.090.000',
  },
];

export const SPMB_WAVES: SpmbWave[] = [
  {
    id: 'gel-1',
    name: 'Gelombang I · Pendaftaran Awal',
    period: '26 Oktober – 26 Februari 2027',
    status: 'Sedang Dibuka',
    benefit: 'Pendaftaran awal jenjang KOBER, TK IT, dan SDIT untuk program Fullday maupun Boarding School.',
    testDate: '6 Maret 2027',
  },
  {
    id: 'gel-2',
    name: 'Gelombang II · Reguler & Lanjutan',
    period: '27 Februari – 02 Juli 2027',
    status: 'Akan Dibuka',
    benefit: 'Terbuka untuk jenjang KOBER, TK IT, dan SDIT program Fullday maupun Boarding School sesuai kuota kelas.',
    testDate: '10 Juli 2027',
  },
];

export const SPMB_REQUIREMENTS = [
  'Fotokopi Akta Kelahiran calon siswa dan Kartu Keluarga (KK).',
  'Fotokopi KTP kedua orang tua atau wali.',
  'Pas foto berwarna ukuran 3×4 sebanyak 2 lembar.',
  'Menyiapkan 1 buku cerita untuk calon siswa baru.',
];

export const INITIAL_SPMB_RECORDS: SpmbRecord[] = [
  {
    registrationNumber: 'SPMB-2027-0104',
    studentName: 'Muhammad Fatih Al-Ghifari',
    level: 'sdit',
    programMode: 'Boarding School',
    track: 'Jalur Reguler',
    parentName: 'Bapak Ahmad Fauzi',
    parentPhone: '0813-2240-1180',
    parentEmail: 'ahmad.fauzi@example.id',
    previousSchool: 'TK IT Cahaya Qolbu',
    submittedAt: '12 November 2026',
    status: 'Jadwal Observasi Siswa',
    observationSchedule: 'Sabtu, 16 Januari 2027 · Pukul 08.30 WIB (Kampus Tambakdahan)',
    notes:
      'Berkas lengkap telah diverifikasi panitia. Mohon hadir bersama orang tua untuk sesi observasi kesiapan belajar dan pengenalan asrama.',
  },
  {
    registrationNumber: 'SPMB-2027-0078',
    studentName: 'Aisyah Zahra Putri',
    level: 'tk',
    programMode: 'Fullday School',
    track: 'Jalur Reguler',
    parentName: 'Ibu Dewi Lestari',
    parentPhone: '0852-9100-4432',
    parentEmail: 'dewi.lestari@example.id',
    previousSchool: 'KOBER Cahaya Qolbu',
    submittedAt: '25 Oktober 2026',
    status: 'Diterima — Daftar Ulang',
    observationSchedule: 'Selesai · Lulus Observasi Tumbuh Kembang',
    notes:
      'Selamat! Ananda diterima di TK IT Cahaya Qolbu Program Fullday School. Silakan selesaikan administrasi daftar ulang di Sekretariat Yayasan.',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'penerapan-cambridge-karakter',
    category: 'Program Karakter',
    title: 'Penerapan PHBK Melalui Pengaliran Pilar Karakter di Yayasan Pendidikan Cahaya Qolbu',
    excerpt:
      'Membangun fondasi karakter dan adab mulia sejak dini melalui pengaliran pilar karakter yang berjalan beriringan dengan pencapaian ilmu akademik yang tinggi.',
    date: '22 November 2026',
    uploadedAt: '2026-11-22T09:15:00+07:00',
    readTime: '3 menit baca',
    author: 'Tim Kurikulum Cahaya Qolbu',
    image: IMAGES.academicShowcase,
    imageAlt: 'Tim pendidik SDIT Cahaya Qolbu dalam acara Penguatan Materi PHBK bersama Indonesia Heritage Foundation (IHF)',
    body: [
      'TAMBAKDAHAN, SUBANG — Pendidikan usia dini dan sekolah dasar merupakan masa emas dalam membentuk kepribadian serta pola pikir anak. Menyadari pentingnya fase tersebut, Yayasan Pendidikan Cahaya Qolbu secara konsisten menerapkan Pendidikan Holistik Berbasis Karakter (PHBK) melalui metode pengaliran pilar karakter yang terintegrasi dalam seluruh lingkungan sekolah.',
      'Di setiap unit mulai dari KOBER, TK IT, hingga SDIT Cahaya Qolbu, pengaliran pilar karakter tidak berhenti pada hafalan teori, melainkan dihadirkan melalui pembiasaan nyata dan beragam metode seperti Knowing-Reasoning-Feeling dalam aktivitas pelajar serta keseharian siswa. Mulai dari penyambutan pagi, doa dan murojaah bersama, adab makan serta bertutur kata, kerja sama di kelas, hingga ibadah harian dirancang agar nilai kejujuran, empati, dan kemandirian mengakar secara alami.',
      'Melalui penerapan PHBK yang terarah dan penguatan berkala para pendidik bersama Indonesia Heritage Foundation (IHF), yayasan menargetkan terbentuknya karakter peserta didik sejak usia dini. Dengan demikian, lulusan Cahaya Qolbu diharapkan mampu menyeimbangkan adab dan akhlak yang baik bersanding dengan penguasaan ilmu akademik yang tinggi.',
    ],
  },
  {
    id: 'program-boarding-fullday',
    category: 'Berita Sekolah',
    title: 'Mengenal Kelas Fullday dan Boarding School SDIT Cahaya Qolbu di Tambakdahan',
    excerpt:
      'Dua jalur pembinaan terpadu SDIT Cahaya Qolbu: program Fullday School untuk pembiasaan dan penguatan hafalan tahfidz Al-Qur’an, serta Boarding School sebagai persiapan menuju kemandirian.',
    date: '14 November 2026',
    uploadedAt: '2026-11-14T14:20:00+07:00',
    readTime: '3 menit baca',
    author: 'Sekretariat Yayasan',
    image: IMAGES.boardingHalaqah,
    imageAlt: 'Pembinaan halaqah dan tahfidz santri Boarding School SDIT Cahaya Qolbu bersama musyrif',
    body: [
      'TAMBAKDAHAN, SUBANG — Untuk menjawab kebutuhan pendidikan keluarga di Kabupaten Subang dan sekitarnya, SDIT Cahaya Qolbu menghadirkan dua layanan pembelajaran terpadu, yakni program Fullday School dan Boarding School. Keduanya memadukan penguasaan ilmu akademik dengan pembiasaan adab serta penguatan karakter Islami sejak usia sekolah dasar.',
      'Pada program Fullday School, siswa mengikuti kegiatan sekolah hingga sore hari dengan titik tekan pada pembiasaan ibadah dan penguatan dalam hafalan tahfidz Al-Qur’an. Di sela pembelajaran kelas, anak-anak dibimbing melalui setoran dan murojaah Al-Qur’an, shalat Dzuhur dan Ashar berjamaah, makan siang bergizi, serta aktivitas ekstrakurikuler sebelum pulang bersama orang tua.',
      'Sementara itu, program Boarding School hadir sebagai wadah pembiasaan sekaligus persiapan anak menuju kemandirian di lingkungan asrama putra dan putri yang terpisah. Dengan pengasuhan musyrif dan musyrifah yang terarah, santri dibiasakan menata kedisiplinan harian, merawat tanggung jawab diri, bermasyarakat secara sehat, serta memperdalam hafalan Al-Qur’an sebagai bekal matang ke jenjang selanjutnya.',
    ],
  },
  {
    id: 'kegiatan-olahraga-karakter',
    category: 'Berita Sekolah',
    title: 'Pekan Olahraga & Kemandirian Santri KOBER, TK IT, dan SDIT Cahaya Qolbu',
    excerpt:
      'Kegiatan lapangan bersama melatih sportivitas, kerja sama tim, dan keberanian anak di lingkungan kampus Kamalsari.',
    date: '3 November 2026',
    uploadedAt: '2026-11-03T10:45:00+07:00',
    readTime: '2 menit baca',
    author: 'Humas Cahaya Qolbu',
    image: IMAGES.sportsPavilion,
    imageAlt: 'Siswa SDIT Cahaya Qolbu bertanding futsal bersama pendamping pada Pekan Olahraga sekolah',
    body: [
      'Lapangan olahraga Yayasan Pendidikan Cahaya Qolbu dipenuhi keceriaan siswa KOBER, TK IT, dan SDIT dalam agenda Pekan Olahraga dan Kemandirian tahun ini.',
      'Beragam perlombaan ramah anak seperti estafet bola, futsal persahabatan, dan permainan kelompok diselenggarakan untuk menumbuhkan semangat sportif dan kebersamaan lintas kelas.',
    ],
  },
  {
    id: 'open-house-subang',
    category: 'Agenda',
    title: 'Semarak Coloring Competition Tingkat KOBER, TK IT & RA: Ajang Kreativitas Ceria di Cahaya Qolbu',
    excerpt:
      'Ajang lomba mewarnai ceria bagi peserta tingkat KOBER, TK IT, dan RA untuk mengasah kreativitas, keberanian berkarya, sekaligus mengenal lingkungan Kampus Cahaya Qolbu.',
    date: '25 Oktober 2026',
    uploadedAt: '2026-10-25T08:30:00+07:00',
    readTime: '2 menit baca',
    author: 'Panitia SPMB Cahaya Qolbu',
    image: IMAGES.elementaryArt,
    imageAlt: 'Peserta cilik tingkat KOBER, TK IT, dan RA mengikuti acara Coloring Competition di Yayasan Pendidikan Cahaya Qolbu',
    body: [
      'TAMBAKDAHAN, SUBANG — Yayasan Pendidikan Cahaya Qolbu menghadirkan ajang Coloring Competition bagi putra-putri tingkat KOBER, TK IT, dan RA di lingkungan kampus Dusun Kamalsari, Desa Kertajaya, Kecamatan Tambakdahan, Kabupaten Subang.',
      'Kegiatan ini dirancang sebagai wadah ekspresi yang menyenangkan untuk melatih motorik halus, daya imajinasi, serta kepercayaan diri anak sejak usia dini. Sembari mendampingi ananda berkreasi, para orang tua juga dapat bersilaturahmi dan mengenal lebih dekat program KOBER, TK IT, serta SDIT Cahaya Qolbu.',
    ],
  },
];

export const CAMPUS_SERVICES: ServiceItem[] = [
  {
    id: 'admisi-spmb',
    title: 'Layanan Informasi SPMB / PPDB',
    hours: 'Senin – Sabtu · 08.00 – 15.00 WIB',
    description:
      'Konsultasi pendaftaran siswa baru KOBER, TK IT, dan SDIT untuk kelas Fullday maupun Boarding School.',
    actionLabel: 'Tanya Informasi SPMB',
    topicValue: 'Informasi SPMB / PPDB',
  },
  {
    id: 'kunjungan-kampus',
    title: 'Jadwal Kunjungan & Survei Asrama',
    hours: 'Senin – Sabtu · Dengan Janji Temu',
    description:
      'Kunjungan langsung melihat ruang belajar anak, perpustakaan, serta fasilitas asrama putra dan putri.',
    actionLabel: 'Jadwalkan Kunjungan',
    topicValue: 'Jadwal Kunjungan Kampus & Asrama',
  },
  {
    id: 'tata-usaha',
    title: 'Tata Usaha & Administrasi Siswa',
    hours: 'Senin – Jumat · 07.30 – 15.30 WIB',
    description:
      'Pengurusan surat keterangan aktif sekolah, mutasi siswa pindahan, dan administrasi daftar ulang.',
    actionLabel: 'Hubungi Tata Usaha',
    topicValue: 'Layanan Tata Usaha Sekolah',
  },
];
