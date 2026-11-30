"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { 
  Play, Info, Star, Flame, Film, Tv, Sparkles, Moon,
  ShieldCheck, Search, Shuffle, ChevronRight, ChevronLeft
} from "lucide-react";

export default function CinemaHomePage() {
  const [allMedia, setAllMedia] = useState<any[]>([]);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("الكل");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      const { data, error } = await supabase
        .from("media")
        .select("*")
        .order("rating", { ascending: false });

      if (data && data.length > 0) {
        setAllMedia(data);
      }
    } catch (err) {
      console.error("Error fetching media:", err);
    } finally {
      setLoading(false);
    }
  };

  // تقسيم الأقسام بدقة تامة
  const heroItems = allMedia.filter(m => m.is_featured || m.rating >= 8.5).slice(0, 6);
  const currentHero = heroItems[activeHeroIdx] || allMedia[0] || null;

  const ramadanSeries = allMedia.filter(m => m.category === "مسلسلات رمضان 2025" || (m.type === "tv" && m.category === "مسلسلات عربية"));
  const arabicMovies = allMedia.filter(m => m.category === "أفلام عربية");
  const foreignMovies = allMedia.filter(m => m.category === "أفلام أجنبية");
  const foreignSeries = allMedia.filter(m => m.category === "مسلسلات أجنبية");
  const animeList = allMedia.filter(m => m.category === "أنمي وكارتون");

  // الفلترة في حال البحث
  const filteredMedia = allMedia.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (m.original_title && m.original_title.toLowerCase().includes(searchQuery.toLowerCase()));
    if (selectedFilter === "الكل") return matchesSearch;
    if (selectedFilter === "أفلام") return matchesSearch && m.type === "movie";
    if (selectedFilter === "مسلسلات") return matchesSearch && m.type === "tv";
    if (selectedFilter === "رمضان") return matchesSearch && (m.category === "مسلسلات رمضان 2025" || m.category === "مسلسلات عربية");
    if (selectedFilter === "أنمي") return matchesSearch && m.category === "أنمي وكارتون";
    return matchesSearch;
  });

  const handleRandomPick = () => {
    if (allMedia.length === 0) return;
    const randomItem = allMedia[Math.floor(Math.random() * allMedia.length)];
    window.location.href = `/media/${randomItem.id}`;
  };

  return (
    <main className="min-h-screen bg-[#07090e] text-white selection:bg-rose-500 selection:text-white pb-24">
      
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 bg-[#07090e]/90 backdrop-blur-md border-b border-white/5 px-4 md:px-12 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-600/30 group-hover:scale-105 transition-transform">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-black bg-gradient-to-r from-white via-slate-100 to-rose-400 bg-clip-text text-transparent">سينما بلاس</span>
              <span className="block text-[10px] text-rose-400/90 font-medium tracking-wider">CINEMA PLUS 4K</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5 text-sm">
            {["الكل", "أفلام", "مسلسلات", "رمضان", "أنمي"].map((tab) => (
              <button
                key={tab}
                onClick={() => { setSelectedFilter(tab); setSearchQuery(""); }}
                className={`px-4 py-1.5 rounded-lg font-medium transition-all ${
                  selectedFilter === tab 
                    ? "bg-rose-600 text-white shadow-md shadow-rose-600/30" 
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab === "رمضان" ? "🌙 مسلسلات رمضان" : tab}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-48 sm:w-64 md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث عن فيلم، مسلسل، ممثل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pr-10 pl-4 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
            />
          </div>

          <button
            onClick={handleRandomPick}
            title="فشار الحظ: اختر لي عملاً عشوائياً"
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-rose-600 px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-lg shadow-rose-600/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">فشار الحظ</span>
          </button>
        </div>
      </header>

      {/* 2. Hero Billboard Carousel */}
      {currentHero && !searchQuery && selectedFilter === "الكل" && (
        <section className="relative w-full h-[65vh] min-h-[480px] max-h-[680px] overflow-hidden mb-12">
          <div className="absolute inset-0">
            <img 
              src={currentHero.backdrop_url || currentHero.poster_url} 
              alt={currentHero.title}
              className="w-full h-full object-cover object-top scale-105 animate-fade-in duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/40 to-transparent" />
          </div>

          <div className="relative h-full max-w-7xl mx-auto px-4 md:px-12 flex flex-col justify-end pb-12 z-10">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="bg-rose-600 text-white text-xs font-extrabold px-2.5 py-1 rounded-md shadow-md uppercase">
                  {currentHero.quality || "4K Ultra HD"}
                </span>
                <span className="bg-white/10 backdrop-blur-md text-amber-400 text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1 border border-white/10">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {currentHero.rating}
                </span>
                <span className="text-slate-300 text-xs font-semibold">{currentHero.release_year}</span>
                <span className="text-slate-400 text-xs font-medium">• {currentHero.genre}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight drop-shadow-xl">
                {currentHero.title}
              </h1>

              <p className="text-slate-300 text-sm line-clamp-3 leading-relaxed drop-shadow">
                {currentHero.description}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <Link
                  href={`/watch/${currentHero.id}`}
                  className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-xl shadow-rose-600/30 hover:scale-105 active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  مشاهدة الآن
                </Link>

                <Link
                  href={`/media/${currentHero.id}`}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/10 px-5 py-3 rounded-xl font-semibold text-sm transition-all"
                >
                  <Info className="w-4 h-4 text-slate-300" />
                  تفاصيل العمل
                </Link>
              </div>
            </div>

            {/* Hero Indicators */}
            {heroItems.length > 1 && (
              <div className="absolute left-4 md:left-12 bottom-12 flex items-center gap-2">
                {heroItems.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveHeroIdx(i)}
                    className={`h-2 rounded-full transition-all ${
                      activeHeroIdx === i ? "w-8 bg-rose-500" : "w-2 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Main Content Sections */}
      <div className="max-w-7xl mx-auto px-4 md:px-12 space-y-12">

        {/* إذا كان المستخدم يبحث أو مفلتر */}
        {(searchQuery || selectedFilter !== "الكل") ? (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Search className="w-5 h-5 text-rose-500" />
                نتائج التصفح ({filteredMedia.length})
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredMedia.map(item => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* 🌙 قسم مسلسلات رمضان 2025 والدراما العربية (ستايل ذهبي فاخر) */}
            {ramadanSeries.length > 0 && (
              <section className="space-y-4 bg-gradient-to-r from-amber-950/20 via-yellow-900/10 to-transparent p-6 rounded-2xl border border-amber-500/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/30">
                      <Moon className="w-5 h-5 fill-amber-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-amber-400">مسلسلات رمضان والدراما العربية 2025</h2>
                      <p className="text-xs text-amber-200/60 font-medium">كامل الحلقات بجودة Full HD مع تشغيل مباشر فائق السرعة</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
                    {ramadanSeries.length} عمل
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 pt-2">
                  {ramadanSeries.map(item => (
                    <MediaCard key={item.id} item={item} isGold />
                  ))}
                </div>
              </section>
            )}

            {/* 🇪🇬 أفلام السينما العربية والمصرية */}
            {arabicMovies.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-rose-500" />
                    <h2 className="text-xl font-black text-white">أحدث الأفلام العربية والمصرية</h2>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">{arabicMovies.length} فيلم</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {arabicMovies.map(item => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {/* 🎬 أفلام هوليوود 4K الحديثة */}
            {foreignMovies.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Film className="w-5 h-5 text-rose-500" />
                    <h2 className="text-xl font-black text-white">أفلام هوليوود والعالمية 4K (مترجمة)</h2>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">{foreignMovies.length} فيلم</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {foreignMovies.map(item => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {/* 📺 مسلسلات نتفلكس وعالمية */}
            {foreignSeries.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Tv className="w-5 h-5 text-rose-500" />
                    <h2 className="text-xl font-black text-white">مسلسلات نتفلكس والعالمية (كاملة الحلقات)</h2>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">{foreignSeries.length} مسلسل</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {foreignSeries.map(item => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {/* ⚔️ عالم الأنمي والكارتون */}
            {animeList.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h2 className="text-xl font-black text-white">عالم الأنمي والرسوم المتحركة</h2>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">{animeList.length} عمل</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {animeList.map(item => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

// كارت الميديا الذكي والموحد لمنع أي خلط
function MediaCard({ item, isGold = false }: { item: any, isGold?: boolean }) {
  const isTv = item.type === "tv";

  return (
    <Link
      href={`/media/${item.id}`}
      className="group relative bg-[#0e121a] rounded-xl overflow-hidden border border-white/5 hover:border-rose-500/40 hover:-translate-y-1.5 transition-all duration-300 shadow-md flex flex-col"
    >
      {/* Poster Image */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
        <img
          src={item.poster_url || item.backdrop_url}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Badges */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded shadow ${
            isGold 
              ? "bg-amber-500 text-black" 
              : isTv ? "bg-indigo-600 text-white" : "bg-rose-600 text-white"
          }`}>
            {isTv ? "مسلسل" : "فيلم"}
          </span>
          {item.quality && (
            <span className="bg-black/70 backdrop-blur-md text-[9px] font-bold text-slate-200 px-1.5 py-0.5 rounded border border-white/10">
              {item.quality}
            </span>
          )}
        </div>

        {/* Rating */}
        <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-md text-amber-400 text-[10px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 border border-white/10">
          <Star className="w-2.5 h-2.5 fill-amber-400" />
          {item.rating || "8.5"}
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
          <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/50 scale-75 group-hover:scale-100 transition-transform">
            <Play className="w-4 h-4 fill-white" />
          </div>
        </div>
      </div>

      {/* Meta */}
      <div className="p-3 flex-1 flex flex-col justify-between space-y-1">
        <h3 className="font-bold text-xs sm:text-sm text-slate-100 group-hover:text-rose-400 transition-colors line-clamp-1" title={item.title}>
          {item.title}
        </h3>
        
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>{item.release_year || "2024"}</span>
          <span className="text-emerald-400 font-medium">مترجم / عربي</span>
        </div>
      </div>
    </Link>
  );
}
