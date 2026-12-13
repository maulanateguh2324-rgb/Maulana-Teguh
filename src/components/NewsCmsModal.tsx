import { useState, useEffect, FormEvent } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FilePlus2,
  LogOut,
  Pencil,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  googleSignInForSheets,
  initAuth,
  logoutGoogle,
} from '../lib/firebase';
import { ADMIN_EMAIL } from '../lib/spmbService';
import {
  CAMPUS_IMAGE_PRESETS,
  deleteNewsArticleAdmin,
  estimateReadTime,
  fetchAllNewsArticlesAdmin,
  formatIndonesianDate,
  getArticleDisplayDate,
  NEWS_CATEGORIES,
  PersistentNewsArticle,
  saveNewsArticleAdmin,
  seedStarterArticlesAdmin,
  toggleArticlePublishedAdmin,
} from '../lib/newsService';
import { NewsCategory } from '../data/schoolData';
import { CampusImage } from './CampusImage';

interface NewsCmsModalProps {
  open: boolean;
  initialEditArticle?: PersistentNewsArticle | null;
  onClose: () => void;
  onArticlesChanged: () => Promise<void>;
}

type CmsView = 'list' | 'editor';

export function NewsCmsModal({
  open,
  initialEditArticle,
  onClose,
  onArticlesChanged,
}: NewsCmsModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [view, setView] = useState<CmsView>('list');
  const [articles, setArticles] = useState<PersistentNewsArticle[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Editor form state
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [isNew, setIsNew] = useState(true);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('Berita Sekolah');
  const [author, setAuthor] = useState('Redaksi Cahaya Qolbu');
  const [date, setDate] = useState(formatIndonesianDate());
  const [image, setImage] = useState(CAMPUS_IMAGE_PRESETS[0].url);
  const [imageAlt, setImageAlt] = useState(CAMPUS_IMAGE_PRESETS[0].alt);
  const [useCustomImageUrl, setUseCustomImageUrl] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [published, setPublished] = useState(true);

  const isAuthorizedAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    const unsub = initAuth((currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  const loadAdminArticles = async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingList(true);
    setError('');
    try {
      const list = await fetchAllNewsArticlesAdmin();
      setArticles(list);
    } catch {
      setError('Gagal memuat daftar artikel dari basis data.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setMessage('');
    setError('');
    setConfirmDeleteId(null);

    if (isAuthorizedAdmin) {
      loadAdminArticles();
    }
    if (initialEditArticle) {
      startEditArticle(initialEditArticle);
    } else {
      setView('list');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isAuthorizedAdmin, initialEditArticle]);

  if (!open) return null;

  const uploaderName =
    user?.displayName?.trim() || user?.email || 'Redaksi Cahaya Qolbu';

  const startNewArticle = () => {
    setEditingId(undefined);
    setIsNew(true);
    setTitle('');
    setCategory('Berita Sekolah');
    setAuthor(uploaderName);
    setDate(formatIndonesianDate(new Date()));
    setImage(CAMPUS_IMAGE_PRESETS[0].url);
    setImageAlt(CAMPUS_IMAGE_PRESETS[0].alt);
    setUseCustomImageUrl(false);
    setExcerpt('');
    setBodyText('');
    setPublished(true);
    setError('');
    setMessage('');
    setView('editor');
  };

  function startEditArticle(article: PersistentNewsArticle) {
    setEditingId(article.id);
    setIsNew(false);
    setTitle(article.title);
    setCategory(article.category);
    setAuthor(article.author);
    setDate(article.date);
    setImage(article.image);
    setImageAlt(article.imageAlt);
    setUseCustomImageUrl(
      !CAMPUS_IMAGE_PRESETS.some((preset) => preset.url === article.image)
    );
    setExcerpt(article.excerpt);
    setBodyText(article.body.join('\n\n'));
    setPublished(article.published);
    setError('');
    setMessage('');
    setView('editor');
  }

  const handleLogin = async () => {
    setLoggingIn(true);
    setError('');
    try {
      await googleSignInForSheets();
    } catch {
      setError('Login Google dibatalkan atau gagal. Silakan coba kembali.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSeedStarter = async () => {
    if (!user?.email) return;
    setBusyId('__seed__');
    setError('');
    setMessage('');
    try {
      await seedStarterArticlesAdmin(user.email);
      await loadAdminArticles();
      await onArticlesChanged();
      setMessage('4 artikel awal berhasil disimpan ke basis data cloud dan siap dikelola.');
    } catch {
      setError('Gagal mengimpor artikel awal ke basis data.');
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (article: PersistentNewsArticle) => {
    if (!user?.email) return;
    setBusyId(article.id);
    setError('');
    setMessage('');
    try {
      await toggleArticlePublishedAdmin(article.id, !article.published, user.email);
      await loadAdminArticles();
      await onArticlesChanged();
      setMessage(
        !article.published
          ? `Artikel "${article.title}" berhasil diterbitkan.`
          : `Artikel "${article.title}" dipindahkan ke draf.`
      );
    } catch {
      setError('Gagal mengubah status publikasi artikel.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (articleId: string) => {
    setBusyId(articleId);
    setError('');
    setMessage('');
    try {
      await deleteNewsArticleAdmin(articleId);
      setConfirmDeleteId(null);
      await loadAdminArticles();
      await onArticlesChanged();
      setMessage('Artikel berhasil dihapus permanen.');
    } catch {
      setError('Gagal menghapus artikel.');
    } finally {
      setBusyId(null);
    }
  };

  const parsedParagraphs = bodyText
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const handleSubmitEditor = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setError('');
    setMessage('');

    const cleanTitle = title.trim();
    const cleanExcerpt = excerpt.trim();
    const paragraphs =
      parsedParagraphs.length > 0
        ? parsedParagraphs
        : bodyText
            .split('\n')
            .map((p) => p.trim())
            .filter(Boolean);

    if (cleanTitle.length < 6) {
      setError('Judul berita atau artikel minimal 6 karakter.');
      return;
    }
    if (cleanExcerpt.length < 12) {
      setError('Ringkasan berita (teras berita) minimal 12 karakter.');
      return;
    }
    if (paragraphs.length === 0 || paragraphs[0].length < 10) {
      setError('Isi tulisan artikel paragraf pertama minimal 10 karakter.');
      return;
    }
    if (author.trim().length < 2) {
      setError('Nama penulis minimal 2 karakter.');
      return;
    }

    const uploadDateNow = formatIndonesianDate(new Date());

    setSaving(true);
    try {
      await saveNewsArticleAdmin({
        id: editingId,
        isNew,
        category,
        title: cleanTitle,
        excerpt: cleanExcerpt,
        date: isNew ? uploadDateNow : date.trim() || uploadDateNow,
        author: author.trim(),
        image: image.trim() || CAMPUS_IMAGE_PRESETS[0].url,
        imageAlt: imageAlt.trim() || `Ilustrasi ${cleanTitle}`,
        body: paragraphs,
        published,
        authorEmail: user.email,
      });

      await loadAdminArticles();
      await onArticlesChanged();
      setMessage(
        isNew
          ? published
            ? 'Berita baru berhasil diterbitkan ke halaman website.'
            : 'Berita baru berhasil disimpan sebagai draf.'
          : 'Perubahan artikel berhasil disimpan.'
      );
      setView('list');
    } catch {
      setError('Gagal menyimpan artikel. Pastikan seluruh kolom sudah sesuai.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-cms-modal-title"
      className="fixed inset-0 z-50 bg-[#08182E]/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-5 sm:px-7 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">
              Meja Redaksi · Cahaya Qolbu
            </p>
            <h3
              id="news-cms-modal-title"
              className="font-[Arial,sans-serif] text-lg sm:text-xl font-semibold text-[#0F294A]"
            >
              Kelola &amp; Tulis Berita Pendidikan
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {isAuthorizedAdmin && (
              <button
                type="button"
                onClick={() => logoutGoogle()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold text-slate-600 hover:text-[#0F294A] border border-slate-200 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel kelola berita"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-[#0F294A] rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {!user ? (
            <div className="py-8 max-w-md mx-auto text-center">
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Masuk dengan akun Google resmi admin yayasan (<strong>{ADMIN_EMAIL}</strong>)
                untuk menulis, menerbitkan, atau mengedit berita sekolah dan artikel pendidikan.
              </p>
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/40 text-xs text-[#9A3412] flex items-center gap-2 text-left">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#EA580C]" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={handleLogin}
                disabled={loggingIn}
                className="gsi-material-button mx-auto"
              >
                <span className="gsi-material-button-content-wrapper">
                  <span className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                  </span>
                  <span className="gsi-material-button-contents">
                    {loggingIn ? 'Menghubungkan...' : 'Sign in with Google'}
                  </span>
                </span>
              </button>
            </div>
          ) : !isAuthorizedAdmin ? (
            <div className="py-6 max-w-md mx-auto text-center">
              <AlertCircle className="w-8 h-8 text-[#EA580C] mx-auto mb-3" />
              <p className="text-sm text-slate-700 mb-4">
                Akun <strong>{user.email}</strong> tidak memiliki akses redaksi. Silakan masuk
                menggunakan akun admin resmi (<strong>{ADMIN_EMAIL}</strong>).
              </p>
              <button
                type="button"
                onClick={() => logoutGoogle()}
                className="px-4 min-h-[44px] text-sm font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
              >
                Ganti Akun Google
              </button>
            </div>
          ) : view === 'list' ? (
            <div>
              {message && (
                <div className="mb-4 p-3 rounded-lg bg-[#EFF6FF] border border-[#1D4ED8]/30 text-sm text-[#0F294A] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                  <span>{message}</span>
                </div>
              )}
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/40 text-sm text-[#9A3412] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200">
                <div className="text-xs sm:text-sm text-slate-600">
                  Admin aktif: <strong className="text-[#0F294A]">{user.email}</strong> ·{' '}
                  <span className="tabular-nums">{articles.length} artikel tersimpan</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  {articles.length === 0 && !loadingList && (
                    <button
                      type="button"
                      onClick={handleSeedStarter}
                      disabled={busyId === '__seed__'}
                      className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold text-[#0F294A] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer disabled:opacity-60 flex-1 sm:flex-initial"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>
                        {busyId === '__seed__' ? 'Mengimpor...' : 'Impor 4 Berita Awal'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={startNewArticle}
                    className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer flex-1 sm:flex-initial"
                  >
                    <FilePlus2 className="w-4 h-4" />
                    <span>Tulis Berita / Artikel Baru</span>
                  </button>
                </div>
              </div>

              {loadingList ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  Memuat daftar berita dan artikel...
                </p>
              ) : articles.length === 0 ? (
                <div className="py-10 px-4 text-center bg-[#F8FAFC] border border-slate-200 rounded-xl">
                  <p className="text-sm font-semibold text-[#0F294A] mb-1">
                    Belum Ada Artikel di Basis Data Cloud
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
                    Saat ini website menampilkan 4 berita bawaan. Klik{' '}
                    <strong>Impor 4 Berita Awal</strong> untuk mengeditnya, atau langsung klik{' '}
                    <strong>Tulis Berita / Artikel Baru</strong> untuk menerbitkan tulisan baru.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                  {articles.map((article) => (
                    <div
                      key={article.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-200 bg-[#0F294A] shrink-0">
                          <CampusImage
                            src={article.image}
                            alt={article.imageAlt}
                            className="w-full h-full object-cover"
                            fallbackTitle={article.category}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-0.5">
                            <span
                              className={`font-semibold ${
                                article.published ? 'text-[#1D4ED8]' : 'text-[#EA580C]'
                              }`}
                            >
                              {article.published ? 'Terbit' : 'Draf'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{article.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{getArticleDisplayDate(article)}</span>
                          </div>
                          <h4 className="text-sm sm:text-base font-semibold text-[#0F294A] truncate">
                            {article.title}
                          </h4>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {article.author} · {article.readTime}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(article)}
                          disabled={busyId === article.id}
                          className="inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer disabled:opacity-50"
                        >
                          {article.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Jadikan Draf</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Terbitkan</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditArticle(article)}
                          disabled={busyId === article.id}
                          className="inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === article.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(article.id)}
                              disabled={busyId === article.id}
                              className="px-3 min-h-[40px] text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 min-h-[40px] text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(article.id)}
                            disabled={busyId === article.id}
                            aria-label={`Hapus ${article.title}`}
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmitEditor} noValidate className="space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <h4 className="font-[Arial,sans-serif] text-base sm:text-lg font-semibold text-[#0F294A]">
                  {isNew ? 'Tulis Berita / Artikel Pendidikan Baru' : 'Edit Artikel'}
                </h4>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className="px-3 min-h-[38px] text-xs font-semibold text-slate-600 hover:text-[#0F294A] bg-slate-100 rounded-lg cursor-pointer"
                >
                  Kembali ke Daftar
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/40 text-sm text-[#9A3412] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="cms-title" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                    Judul Berita / Artikel *
                  </label>
                  <input
                    id="cms-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Pendidikan Karakter Sejak Dini untuk Generasi Qurani"
                    className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label htmlFor="cms-category" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                    Kategori Rubrik
                  </label>
                  <select
                    id="cms-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NewsCategory)}
                    className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {NEWS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cms-author" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                    Penulis / Redaksi *
                  </label>
                  <input
                    id="cms-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Nama penulis atau tim redaksi"
                    className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label htmlFor="cms-date" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                    Tanggal Upload
                  </label>
                  <input
                    id="cms-date"
                    type="text"
                    readOnly
                    value={isNew ? formatIndonesianDate(new Date()) : date}
                    className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-600 focus:outline-none cursor-not-allowed"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    {isNew
                      ? 'Otomatis mengikuti tanggal & jam WIB saat artikel di-upload.'
                      : 'Mengikuti waktu upload pertama artikel.'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="cms-image-select" className="text-sm font-semibold text-[#0F294A]">
                      Foto Utama Berita
                    </label>
                    <button
                      type="button"
                      onClick={() => setUseCustomImageUrl((v) => !v)}
                      className="text-xs font-semibold text-[#1D4ED8] hover:text-[#EA580C] cursor-pointer"
                    >
                      {useCustomImageUrl ? 'Pilih Foto Kampus' : 'Pakai Link Gambar'}
                    </button>
                  </div>

                  {useCustomImageUrl ? (
                    <input
                      id="cms-image-select"
                      type="url"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  ) : (
                    <select
                      id="cms-image-select"
                      value={image}
                      onChange={(e) => {
                        const preset = CAMPUS_IMAGE_PRESETS.find((p) => p.url === e.target.value);
                        setImage(e.target.value);
                        if (preset) setImageAlt(preset.alt);
                      }}
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    >
                      {CAMPUS_IMAGE_PRESETS.map((preset) => (
                        <option key={preset.url} value={preset.url}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="cms-excerpt" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                    Ringkasan Singkat (Teras Berita) *
                  </label>
                  <textarea
                    id="cms-excerpt"
                    rows={2}
                    required
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Ringkasan 1-2 kalimat yang muncul di daftar kabar utama..."
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="cms-body" className="text-sm font-semibold text-[#0F294A]">
                      Isi Artikel Lengkap *
                    </label>
                    <span className="text-xs text-slate-500">
                      Pisahkan antarparagraf dengan baris kosong · Estimasi{' '}
                      {estimateReadTime(parsedParagraphs)}
                    </span>
                  </div>
                  <textarea
                    id="cms-body"
                    rows={8}
                    required
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    placeholder={
                      'Tulis paragraf pembuka artikel atau berita di sini...\n\nTekan Enter dua kali untuk membuat paragraf kedua dan seterusnya seperti tulisan media berita.'
                    }
                    className="w-full px-3.5 py-3 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200">
                <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#EA580C] rounded"
                  />
                  <span>Langsung terbitkan di halaman website</span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    className="px-4 min-h-[46px] text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 min-h-[46px] text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {saving
                      ? 'Menyimpan...'
                      : isNew
                      ? published
                        ? 'Terbitkan Berita'
                        : 'Simpan Draf'
                      : 'Simpan Perubahan'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
