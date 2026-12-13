import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { IMAGES, NEWS_ARTICLES, NewsArticle, NewsCategory } from '../data/schoolData';

export interface PersistentNewsArticle extends NewsArticle {
  published: boolean;
  authorEmail: string;
  createdAtMs: number;
}

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Berita Sekolah',
  'Artikel Pendidikan',
  'Program Karakter',
  'Pengumuman',
  'Agenda',
];

export const CAMPUS_IMAGE_PRESETS = [
  {
    label: 'Penguatan Materi PHBK (IHF × SDIT)',
    url: IMAGES.academicShowcase,
    alt: 'Tim pendidik SDIT Cahaya Qolbu dalam acara Penguatan Materi PHBK bersama IHF',
  },
  {
    label: 'Kegiatan Belajar & Perpustakaan',
    url: IMAGES.libraryLearning,
    alt: 'Siswa SDIT Cahaya Qolbu belajar kelompok di ruang perpustakaan yang terang',
  },
  {
    label: 'Pembinaan Boarding School',
    url: IMAGES.boardingHalaqah,
    alt: 'Pembinaan halaqah dan tahfidz santri Boarding School SDIT Cahaya Qolbu bersama musyrif',
  },
  {
    label: 'Gedung Kampus Cahaya Qolbu',
    url: IMAGES.heroCampus,
    alt: 'Lingkungan kampus Yayasan Pendidikan Cahaya Qolbu di Tambakdahan, Subang',
  },
  {
    label: 'Kelas Kreatif KOBER & TK IT',
    url: IMAGES.elementaryArt,
    alt: 'Guru mendampingi anak-anak belajar kreatif di ruang kelas',
  },
  {
    label: 'Pertandingan Futsal & Olahraga Siswa',
    url: IMAGES.sportsPavilion,
    alt: 'Siswa SDIT Cahaya Qolbu bertanding futsal bersama pendamping pada Pekan Olahraga sekolah',
  },
];

const clampStr = (val: string, maxLen: number): string =>
  val.trim().slice(0, maxLen);

export function slugifyArticleId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72)
    .replace(/^-|-$/g, '');
  const suffix = Math.floor(100 + Math.random() * 899);
  const safeBase = base.length >= 3 ? base : 'artikel-cahaya-qolbu';
  return `${safeBase}-${suffix}`.slice(0, 100);
}

export function estimateReadTime(paragraphs: string[]): string {
  const words = paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} menit baca`;
}

const INDONESIAN_DAYS = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  "Jum'at",
  'Sabtu',
];

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function getWibParts(timestampMs: number) {
  // Offset +7 hours (WIB / Asia/Jakarta) for deterministic formatting across all client timezones
  const wib = new Date(timestampMs + 7 * 60 * 60 * 1000);
  const year = wib.getUTCFullYear();
  const monthIndex = wib.getUTCMonth();
  const day = wib.getUTCDate();
  const weekday = wib.getUTCDay();
  const hours = String(wib.getUTCHours()).padStart(2, '0');
  const minutes = String(wib.getUTCMinutes()).padStart(2, '0');

  return {
    year,
    monthName: INDONESIAN_MONTHS[monthIndex],
    day,
    dayName: INDONESIAN_DAYS[weekday],
    hours,
    minutes,
  };
}

export function formatIndonesianDate(date = new Date()): string {
  const { day, monthName, year } = getWibParts(date.getTime());
  return `${day} ${monthName} ${year}`;
}

export function getArticleUploadMs(article: NewsArticle): number | null {
  if (typeof article.createdAtMs === 'number' && article.createdAtMs > 0) {
    return article.createdAtMs;
  }
  if (article.uploadedAt) {
    const parsed = Date.parse(article.uploadedAt);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return null;
}

export function getArticleDisplayDate(article: NewsArticle): string {
  const uploadMs = getArticleUploadMs(article);
  if (uploadMs) {
    return formatIndonesianDate(new Date(uploadMs));
  }
  return article.date;
}

export function formatArticleUploadTime(
  article: NewsArticle,
  nowMs = Date.now()
): string {
  const uploadMs = getArticleUploadMs(article);
  if (!uploadMs) {
    return article.date;
  }

  const diffMs = Math.max(0, nowMs - uploadMs);
  const oneDayMs = 24 * 60 * 60 * 1000;

  if (diffMs < oneDayMs) {
    const diffMinutes = Math.floor(diffMs / 60000);
    if (diffMinutes < 1) {
      return 'Baru saja';
    }
    if (diffMinutes < 60) {
      return `${diffMinutes} menit yang lalu`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    return `${diffHours} jam yang lalu`;
  }

  const { hours, minutes, dayName, day, monthName, year } = getWibParts(uploadMs);
  return `${hours}.${minutes} WIB ${dayName}, ${day} ${monthName} ${year}`;
}

function mapDocToArticle(data: Record<string, unknown>): PersistentNewsArticle {
  const created = data.createdAt as Timestamp | undefined;
  const createdAtMs =
    created && typeof created.toMillis === 'function' ? created.toMillis() : 0;
  const articleId = String(data.id ?? '');
  const rawImage = String(data.image ?? IMAGES.academicShowcase);

  let resolvedImage = rawImage;
  if (
    articleId === 'penerapan-cambridge-karakter' &&
    rawImage === '/src/assets/images/news_academic_showcase_1796274699996.jpg'
  ) {
    resolvedImage = IMAGES.academicShowcase;
  } else if (
    articleId === 'program-boarding-fullday' &&
    rawImage === '/src/assets/images/hero_campus_architecture_1796274699462.jpg'
  ) {
    resolvedImage = IMAGES.boardingHalaqah;
  } else if (
    articleId === 'kegiatan-olahraga-karakter' &&
    rawImage === '/src/assets/images/campus_sports_pavilion_1796274700482.jpg'
  ) {
    resolvedImage = IMAGES.sportsPavilion;
  }

  return {
    id: articleId,
    category: (data.category as NewsCategory) || 'Berita Sekolah',
    title: String(data.title ?? ''),
    excerpt: String(data.excerpt ?? ''),
    date:
      createdAtMs > 0
        ? formatIndonesianDate(new Date(createdAtMs))
        : String(data.date ?? ''),
    readTime: String(data.readTime ?? '2 menit baca'),
    author: String(data.author ?? 'Redaksi Cahaya Qolbu'),
    image: resolvedImage,
    imageAlt: String(data.imageAlt ?? 'Dokumentasi kegiatan Cahaya Qolbu'),
    body: Array.isArray(data.body) ? data.body.map((p) => String(p)) : [],
    published: Boolean(data.published),
    authorEmail: String(data.authorEmail ?? ''),
    createdAtMs,
  };
}

function normalizeParagraphs(paragraphs: string[]): string[] {
  const cleaned = paragraphs
    .map((p) => p.trim().slice(0, 4000))
    .filter((p) => p.length > 0)
    .slice(0, 30);

  if (cleaned.length === 0) {
    return ['Artikel informasi resmi Yayasan Pendidikan Cahaya Qolbu.'];
  }
  if (cleaned[0].length < 10) {
    cleaned[0] = `${cleaned[0]} — Yayasan Pendidikan Cahaya Qolbu`.slice(0, 4000);
  }
  return cleaned;
}

export async function fetchPublishedNewsArticles(): Promise<PersistentNewsArticle[]> {
  const path = 'newsArticles';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToArticle(d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllNewsArticlesAdmin(): Promise<PersistentNewsArticle[]> {
  const path = 'newsArticles';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) =>
      mapDocToArticle(d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveNewsArticleAdmin(input: {
  id?: string;
  isNew: boolean;
  category: NewsCategory;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  image: string;
  imageAlt: string;
  body: string[];
  published: boolean;
  authorEmail: string;
}): Promise<PersistentNewsArticle> {
  const articleId =
    input.isNew || !input.id || !/^[a-z0-9-]+$/.test(input.id)
      ? slugifyArticleId(input.title)
      : input.id;

  const cleanBody = normalizeParagraphs(input.body);
  const cleanTitle = clampStr(input.title, 180);
  const cleanExcerpt = clampStr(input.excerpt, 400);
  const cleanDate = clampStr(
    input.isNew ? formatIndonesianDate(new Date()) : input.date || formatIndonesianDate(),
    40
  );
  const cleanAuthor = clampStr(input.author || 'Redaksi Cahaya Qolbu', 100);
  const cleanImage = clampStr(input.image || IMAGES.academicShowcase, 500);
  const cleanImageAlt = clampStr(
    input.imageAlt || `Ilustrasi ${cleanTitle}`,
    200
  );
  const cleanReadTime = clampStr(estimateReadTime(cleanBody), 30);
  const cleanAuthorEmail = clampStr(input.authorEmail, 120);

  const path = `newsArticles/${articleId}`;

  try {
    if (input.isNew) {
      await setDoc(doc(db, 'newsArticles', articleId), {
        id: articleId,
        category: input.category,
        title: cleanTitle,
        excerpt: cleanExcerpt,
        date: cleanDate,
        readTime: cleanReadTime,
        author: cleanAuthor,
        image: cleanImage,
        imageAlt: cleanImageAlt,
        body: cleanBody,
        published: Boolean(input.published),
        authorEmail: cleanAuthorEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'newsArticles', articleId), {
        category: input.category,
        title: cleanTitle,
        excerpt: cleanExcerpt,
        date: cleanDate,
        readTime: cleanReadTime,
        author: cleanAuthor,
        image: cleanImage,
        imageAlt: cleanImageAlt,
        body: cleanBody,
        published: Boolean(input.published),
        authorEmail: cleanAuthorEmail,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      input.isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }

  return {
    id: articleId,
    category: input.category,
    title: cleanTitle,
    excerpt: cleanExcerpt,
    date: cleanDate,
    readTime: cleanReadTime,
    author: cleanAuthor,
    image: cleanImage,
    imageAlt: cleanImageAlt,
    body: cleanBody,
    published: Boolean(input.published),
    authorEmail: cleanAuthorEmail,
    createdAtMs: Date.now(),
  };
}

export async function toggleArticlePublishedAdmin(
  articleId: string,
  nextPublished: boolean,
  authorEmail: string
): Promise<void> {
  const path = `newsArticles/${articleId}`;
  try {
    await updateDoc(doc(db, 'newsArticles', articleId), {
      published: nextPublished,
      authorEmail: clampStr(authorEmail, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNewsArticleAdmin(articleId: string): Promise<void> {
  const path = `newsArticles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'newsArticles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterArticlesAdmin(authorEmail: string): Promise<void> {
  const batch = writeBatch(db);
  const cleanEmail = clampStr(authorEmail, 120);

  for (const item of NEWS_ARTICLES) {
    const cleanId = clampStr(item.id.toLowerCase().replace(/[^a-z0-9-]/g, '-'), 100);
    batch.set(doc(db, 'newsArticles', cleanId), {
      id: cleanId,
      category: item.category,
      title: clampStr(item.title, 180),
      excerpt: clampStr(item.excerpt, 400),
      date: clampStr(item.date, 40),
      readTime: clampStr(item.readTime, 30),
      author: clampStr(item.author, 100),
      image: clampStr(item.image, 500),
      imageAlt: clampStr(item.imageAlt, 200),
      body: normalizeParagraphs(item.body),
      published: true,
      authorEmail: cleanEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'newsArticles');
  }
}
