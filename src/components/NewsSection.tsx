import { useState, useEffect } from 'react';
import { ArrowRight, FileEdit, Search, X } from 'lucide-react';
import { User } from 'firebase/auth';
import { NEWS_ARTICLES, NewsArticle, NewsCategory } from '../data/schoolData';
import { CampusImage } from './CampusImage';
import {
  fetchPublishedNewsArticles,
  formatArticleUploadTime,
  getArticleDisplayDate,
  PersistentNewsArticle,
} from '../lib/newsService';
import { initAuth } from '../lib/firebase';
import { ADMIN_EMAIL } from '../lib/spmbService';
import { NewsCmsModal } from './NewsCmsModal';

type CategoryFilter = 'Semua' | NewsCategory;

const CATEGORIES: CategoryFilter[] = [
  'Semua',
  'Berita Sekolah',
  'Artikel Pendidikan',
  'Program Karakter',
  'Agenda',
  'Pengumuman',
];

export function NewsSection() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const [cloudArticles, setCloudArticles] = useState<PersistentNewsArticle[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [user, setUser] = useState<User | null>(null);
  const [cmsOpen, setCmsOpen] = useState(false);
  const [cmsEditArticle, setCmsEditArticle] = useState<PersistentNewsArticle | null>(null);

  const isAuthorizedAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const loadPublishedArticles = async () => {
    setLoadingArticles(true);
    try {
      const items = await fetchPublishedNewsArticles();
      setCloudArticles(items);
    } catch {
      // Fallback safely to built-in articles if offline or rules unavailable
    } finally {
      setLoadingArticles(false);
    }
  };

  useEffect(() => {
    loadPublishedArticles();
    const unsub = initAuth((currentUser) => setUser(currentUser));
    return () => unsub();
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    if (activeArticle) {
      setNowMs(Date.now());
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeArticle]);

  const usingCloud = cloudArticles.length > 0;
  const allArticles: NewsArticle[] = usingCloud ? cloudArticles : NEWS_ARTICLES;

  const filteredArticles = allArticles.filter((item) => {
    const matchCategory =
      selectedCategory === 'Semua' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      q === '' ||
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  const leadArticle = filteredArticles[0];
  const secondaryAll = filteredArticles.slice(1);
  const secondaryArticles = showAll ? secondaryAll : secondaryAll.slice(0, 4);

  const handleOpenEditFromReader = (article: NewsArticle) => {
    const matchingCloud = cloudArticles.find((item) => item.id === article.id) ?? null;
    setActiveArticle(null);
    setCmsEditArticle(matchingCloud);
    setCmsOpen(true);
  };

  return (
    <section id="berita" className="py-14 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] mb-2">
              05. Berita &amp; Artikel Pendidikan
            </p>
            <h2 className="font-[Arial,sans-serif] text-3xl font-semibold tracking-tight text-[#0F294A]">
              Kabar &amp; Kegiatan Cahaya Qolbu
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setCmsEditArticle(null);
                setCmsOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold text-[#0F294A] bg-slate-100 hover:bg-[#0F294A] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileEdit className="w-4 h-4" />
              <span>Tulis &amp; Kelola Berita</span>
            </button>
          </div>
        </div>

        {/* Filter Rubrik & Kolom Pencarian Berita */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-8 pb-5 border-b border-slate-200">
          <div
            role="tablist"
            aria-label="Filter rubrik berita"
            className="flex items-center gap-1 p-1.5 bg-slate-100/90 border border-slate-200/90 rounded-xl overflow-x-auto no-scrollbar max-w-full"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(category);
                    setShowAll(false);
                  }}
                  className={`px-3 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center ${
                    active ? 'bg-[#0F294A] text-white' : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita atau artikel..."
              aria-label="Cari berita atau artikel pendidikan"
              className="w-full pl-9 pr-3.5 min-h-[44px] text-base sm:text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
          </div>
        </div>

        {loadingArticles && cloudArticles.length === 0 ? (
          <p className="py-10 text-sm text-slate-500">Memuat kabar dan artikel...</p>
        ) : !leadArticle ? (
          <div className="py-12 px-6 text-center bg-[#F8FAFC] border border-slate-200 rounded-xl">
            <p className="text-base font-semibold text-[#0F294A] mb-1">
              Belum ada artikel di rubrik ini
            </p>
            <p className="text-sm text-slate-600 mb-4">
              Coba pilih rubrik &ldquo;Semua&rdquo; atau hapus kata kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setSearchQuery('');
              }}
              className="px-4 min-h-[44px] text-sm font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
            >
              Tampilkan Semua Berita
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <article className="lg:col-span-7 group">
              <button
                type="button"
                onClick={() => setActiveArticle(leadArticle)}
                className="w-full text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-xl"
              >
                <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_12px_30px_-14px_rgba(15,41,74,0.18)] bg-[#0F294A] mb-4">
                  <CampusImage
                    src={leadArticle.image}
                    alt={leadArticle.imageAlt}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    fallbackTitle={leadArticle.title}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-[#EA580C]">{leadArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{getArticleDisplayDate(leadArticle)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.author}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#0F294A] group-hover:text-[#1D4ED8] transition-colors leading-snug mb-2">
                  {leadArticle.title}
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
                  {leadArticle.excerpt}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] group-hover:text-[#EA580C] transition-colors">
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            </article>

            <div className="lg:col-span-5 flex flex-col divide-y divide-slate-200 border-t lg:border-t-0 border-slate-200">
              {secondaryArticles.length === 0 ? (
                <div className="py-6 text-sm text-slate-500">
                  Menampilkan 1 artikel utama pada kategori ini.
                </div>
              ) : (
                secondaryArticles.map((article) => (
                  <article key={article.id} className="py-4 first:pt-0">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="w-full text-left grid grid-cols-12 gap-4 items-start group cursor-pointer rounded-lg"
                    >
                      <div className="col-span-4 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-[#0F294A]">
                        <CampusImage
                          src={article.image}
                          alt={article.imageAlt}
                          className="w-full h-full object-cover"
                          fallbackTitle={article.category}
                        />
                      </div>
                      <div className="col-span-8">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-1">
                          <span className="font-semibold text-[#EA580C]">{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{getArticleDisplayDate(article)}</span>
                        </div>
                        <h4 className="text-sm sm:text-base font-semibold text-[#0F294A] group-hover:text-[#1D4ED8] transition-colors leading-snug line-clamp-2">
                          {article.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{article.excerpt}</p>
                      </div>
                    </button>
                  </article>
                ))
              )}

              {secondaryAll.length > 4 && (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="w-full min-h-[44px] text-xs font-semibold text-[#1D4ED8] hover:text-[#EA580C] bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors"
                  >
                    {showAll
                      ? 'Tampilkan Lebih Ringkas'
                      : `Lihat ${secondaryAll.length - 4} Artikel Lainnya`}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Baca Artikel Penuh */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 bg-[#08182E]/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6 overflow-y-auto"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl max-w-2xl w-full max-h-[88vh] sm:max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5" aria-hidden="true" />
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-5 sm:px-6 py-3 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500 flex items-center gap-2 truncate">
                <span className="font-semibold text-[#EA580C]">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{getArticleDisplayDate(activeArticle)}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isAuthorizedAdmin && usingCloud && (
                  <button
                    type="button"
                    onClick={() => handleOpenEditFromReader(activeArticle)}
                    className="px-3 min-h-[36px] text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer"
                  >
                    Edit Artikel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Tutup artikel"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-[#0F294A] rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h3
                id="article-modal-title"
                className="font-display text-2xl sm:text-[1.7rem] font-semibold text-[#0F294A] leading-tight mb-2"
              >
                {activeArticle.title}
              </h3>
              <p className="text-xs text-slate-500 mb-5 tabular-nums">
                Ditulis oleh {activeArticle.author} · {formatArticleUploadTime(activeArticle, nowMs)} · {activeArticle.readTime}
              </p>
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 mb-6 bg-[#0F294A]">
                <CampusImage
                  src={activeArticle.image}
                  alt={activeArticle.imageAlt}
                  className="w-full h-full object-cover"
                  fallbackTitle={activeArticle.title}
                />
              </div>
              <div className="space-y-4 text-slate-700 text-base leading-relaxed">
                {activeArticle.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Kelola & Tulis Berita Admin */}
      <NewsCmsModal
        open={cmsOpen}
        initialEditArticle={cmsEditArticle}
        onClose={() => {
          setCmsOpen(false);
          setCmsEditArticle(null);
        }}
        onArticlesChanged={loadPublishedArticles}
      />
    </section>
  );
}
