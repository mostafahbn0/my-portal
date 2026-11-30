"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { 
  Play, Info, Star, Flame, Film, Tv, Sparkles, Moon,
  Search, Shuffle, ChevronRight, ChevronLeft, Clock, ShieldCheck,
  Video, Layers, Zap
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
      const { data } = await supabase
        .from("media")
        .select("*")
        .order("created_at", { ascending: false });

      if (data && data.length > 0) {
        setAllMedia(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // تصنيف الأقسام بدقة
  const heroItems = allMedia.filter(m => m.is_featured || m.rating >= 8.8).slice(0, 6);
  const currentHero = heroItems[activeHeroIdx] || allMedia[0] || null;

  const latestAdditions = allMedia.slice(0, 12); // آخر الإضافات
  const ramadanSeries = allMedia.filter(m => m.category === "مسلسلات رمضان 2025");
  const arabicMovies = allMedia.filter(m => m.category === "أفلام عربية");
  const foreignMovies = allMedia.filter(m => m.category === "أفلام أجنبية");
  const foreignSeries = allMedia.filter(m => m.category === "مسلسلات أجنبية");
  const animeList = allMedia.filter(m => m.category === "أنمي وكارتون");
  const tvSeriesAll = allMedia.filter(m => m.type === "tv");

  // الفلترة بالبحث والتصنيف
  const filteredMedia = allMedia.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (m.original_title && m.original_title.toLowerCase().includes(searchQuery.toLowerCase()));
    if (selectedFilter === "الكل") return matchesSearch;
    if (selectedFilter === "أفلام") return matchesSearch && m.type === "movie";
    if (selectedFilter === "مسلسلات") return matchesSearch && m.type === "tv";
    if (selectedFilter === "رمضان") return matchesSearch && m.category === "مسلسلات رمضان 2025";
    if (selectedFilter === "أنمي") return matchesSearch && m.category === "أنمي وكارتون";
    return matchesSearch;
  });

  const handleRandomPick = () => {
    if (allMedia.length === 0) return;
    const randomItem = allMedia[Math.floor(Math.random() * allMedia.length)];
    window.location.href = `/media/${randomItem.id}?type=${randomItem.type}`;
  };

  return (
    <main className="min-h-screen bg-[#06080d] text-white selection:bg-rose-500 pb-28">
      
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 bg-[#06080d]/95 backdrop-blur-xl border-b border-white/5 px-4 md:px-12 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-600/30 group-hover:scale-105 transition-transform">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-black bg-gradient-to-r from-white via-slate-100 to-rose-400 bg-clip-text text-transparent">سينما بلاس</span>
              <span className="block text-[10px] text-rose-400/90 font-bold tracking-widest">CINEMA PLUS 4K</span>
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
          <div className="relative w-44 sm:w-64 md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث عن فيلم، مسلسل، ممثل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pr-10 pl-4 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 transition-all"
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
        <section className="relative w-full h-[65vh] min-h-[480px] max-h-[680px] overflow-hidden mb-10">
          <div className="absolute inset-0">
            <img 
              src={currentHero.backdrop_url || currentHero.poster_url} 
              alt={currentHero.title}
              className="w-full h-full object-cover object-top scale-105 animate-fade-in duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06080d] via-[#06080d]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#06080d] via-[#06080d]/40 to-transparent" />
          </div>

          <div className="relative h-full max-w-7xl mx-auto px-4 md:px-12 flex flex-col justify-end pb-12 z-10">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="bg-rose-600 text-white text-xs font-extrabold px-2.5 py-1 rounded-md uppercase shadow">
                  {currentHero.quality || "4K Ultra HD"}
                </span>
                <span className="bg-black/60 backdrop-blur-md text-amber-400 text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1 border border-white/10">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {currentHero.rating}
                </span>
                <span className="text-slate-300 text-xs font-semibold">{currentHero.release_year}</span>
                <span className="bg-white/10 text-slate-300 text-xs font-bold px-2 py-0.5 rounded">{currentHero.age_rating || "+13"}</span>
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
                  href={currentHero.type === "tv" ? `/watch/${currentHero.id}?type=tv&season=1&episode=1` : `/watch/${currentHero.id}?type=movie`}
                  className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-xl shadow-rose-600/30 hover:scale-105 active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  مشاهدة الآن
                </Link>

                <Link
                  href={`/media/${currentHero.id}?type=${currentHero.type}`}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/10 px-5 py-3 rounded-xl font-semibold text-sm transition-all"
                >
                  <Info className="w-4 h-4 text-slate-300" />
                  تفاصيل العمل
                </Link>
              </div>
            </div>

            {/* Slider Switcher */}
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

        {(searchQuery || selectedFilter !== "الكل") ? (
          <section className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2 border-b border-white/5 pb-4">
              <Search className="w-5 h-5 text-rose-500" />
              نتائج التصفح ({filteredMedia.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredMedia.map(item => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* ⚡ 1. آخر الإضافات على سينما بلاس (سلايدر مميز جداً) */}
            <CinemaSlider
              title="آخر الإضافات على سينما بلاس"
              subtitle="أحدث الأفلام والمسلسلات المضافة حديثاً بجودة فائقة"
              icon={<Zap className="w-5 h-5 text-amber-400" />}
              items={latestAdditions}
              badge="جديد"
            />

            {/* 📺 2. بنر أحدث الحلقات المضافة للمسلسلات والأنمي */}
            {tvSeriesAll.length > 0 && (
              <section className="space-y-4 bg-gradient-to-r from-indigo-950/30 via-slate-900/40 to-transparent p-6 rounded-3xl border border-indigo-500/20">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-indigo-600/20 rounded-xl text-indigo-400 border border-indigo-500/30">
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-white">أحدث حلقات المسلسلات والأنمي</h2>
                      <p className="text-xs text-slate-400">حلقات جديدة مضافة مع الترجمة العربية الفورية</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-2">
                  {tvSeriesAll.slice(0, 4).map(item => (
                    <Link
                      key={item.id}
                      href={`/watch/${item.id}?type=tv&season=1&episode=1`}
                      className="group bg-white/5 hover:bg-indigo-600/10 border border-white/5 hover:border-indigo-500/40 rounded-2xl p-3 transition-all flex items-center gap-4"
                    >
                      <div className="relative w-20 h-28 shrink-0 rounded-xl overflow-hidden bg-slate-800">
                        <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <span className="absolute bottom-1 right-1 bg-indigo-600 text-[9px] font-extrabold px-1.5 py-0.5 rounded text-white">
                          EP 1
                        </span>
                      </div>
                      <div className="flex-1 space-y-1">
                        <span className="text-[10px] font-bold text-indigo-400">{item.category}</span>
                        <h4 className="font-bold text-sm text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">{item.title}</h4>
                        <p className="text-xs text-slate-400">الموسم الأول • حلقة 1</p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium pt-1">
                          <Play className="w-3 h-3 fill-emerald-400" /> تشغيل فوري
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 🌙 3. مسلسلات رمضان 2025 والدراما العربية (سلايدر ذهبي) */}
            {ramadanSeries.length > 0 && (
              <CinemaSlider
                title="مسلسلات رمضان والدراما العربية 2025"
                subtitle="كامل الحلقات بجودة Full HD مع تشغيل مباشر فائق السرعة"
                icon={<Moon className="w-5 h-5 fill-amber-400 text-amber-400" />}
                items={ramadanSeries}
                isGold
              />
            )}

            {/* 🇪🇬 4. الأفلام العربية والمصرية */}
            {arabicMovies.length > 0 && (
              <CinemaSlider
                title="أحدث الأفلام العربية والمصرية"
                subtitle="أحدث إنتاجات السينما المصرية والعربية بجودة رقمية WEB-DL"
                icon={<Flame className="w-5 h-5 text-rose-500" />}
                items={arabicMovies}
              />
            )}

            {/* 🎬 5. أفلام هوليوود 4K الحديثة */}
            {foreignMovies.length > 0 && (
              <CinemaSlider
                title="أفلام هوليوود والعالمية بدقة 4K"
                subtitle="أقوى أفلام الأكشن والخيال العلمي مترجمة للعربية باحترافية"
                icon={<Film className="w-5 h-5 text-rose-500" />}
                items={foreignMovies}
              />
            )}

            {/* 🌐 6. مسلسلات نتفلكس وعالمية */}
            {foreignSeries.length > 0 && (
              <CinemaSlider
                title="مسلسلات نتفلكس و HBO العالمية"
                subtitle="أضخم الأعمال الدرامية والملحمية بجميع مواسمها كاملة"
                icon={<Tv className="w-5 h-5 text-rose-500" />}
                items={foreignSeries}
              />
            )}

            {/* ⚔️ 7. عالم الأنمي الأسطوري */}
            {animeList.length > 0 && (
              <CinemaSlider
                title="عالم الأنمي الأسطوري المترجم"
                subtitle="ون بيس، هجوم العمالقة، سولو ليفلينج وجميع روائع الأنمي الياباني"
                icon={<Sparkles className="w-5 h-5 text-amber-500" />}
                items={animeList}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}

// سلايدر سينمائي احترافي مع أزرار تنقل
function CinemaSlider({ title, subtitle, icon, items, isGold = false, badge }: { title: string, subtitle?: string, icon: any, items: any[], isGold?: boolean, badge?: string }) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const scrollAmount = direction === "left" ? -400 : 400;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section className={`space-y-4 p-5 rounded-3xl border transition-all ${
      isGold 
        ? "bg-gradient-to-r from-amber-950/20 via-yellow-950/10 to-transparent border-amber-500/20" 
        : "bg-white/[0.02] border-white/5"
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${isGold ? "bg-amber-500/20 text-amber-400" : "bg-rose-600/20 text-rose-500"}`}>
            {icon}
          </div>
          <div>
            <h2 className={`text-xl font-black ${isGold ? "text-amber-400" : "text-white"}`}>{title}</h2>
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("right")}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll("left")}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div ref={rowRef} className="flex gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1">
        {items.map(item => (
          <div key={item.id} className="w-36 sm:w-44 md:w-48 shrink-0">
            <MediaCard item={item} isGold={isGold} />
          </div>
        ))}
      </div>
    </section>
  );
}

// كارت الميديا الذكي والموحد
function MediaCard({ item, isGold = false }: { item: any, isGold?: boolean }) {
  const isTv = item.type === "tv";

  return (
    <Link
      href={`/media/${item.id}?type=${item.type}`}
      className="group relative bg-[#0d1017] rounded-2xl overflow-hidden border border-white/5 hover:border-rose-500/50 hover:-translate-y-1.5 transition-all duration-300 shadow-lg flex flex-col"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
        <img
          src={item.poster_url}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Badges */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
          <span className={`text-[10px] font-black px-2 py-0.5 rounded shadow ${
            isGold 
              ? "bg-amber-500 text-black" 
              : isTv ? "bg-indigo-600 text-white" : "bg-rose-600 text-white"
          }`}>
            {isTv ? "مسلسل" : "فيلم"}
          </span>
          {item.quality && (
            <span className="bg-black/75 backdrop-blur-md text-[9px] font-bold text-slate-200 px-1.5 py-0.5 rounded border border-white/10">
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
          <div className="w-11 h-11 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xl shadow-rose-600/50 scale-75 group-hover:scale-100 transition-transform">
            <Play className="w-5 h-5 fill-white" />
          </div>
        </div>
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between space-y-1">
        <h3 className="font-bold text-xs sm:text-sm text-slate-100 group-hover:text-rose-400 transition-colors line-clamp-1" title={item.title}>
          {item.title}
        </h3>
        
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>{item.release_year || "2024"}</span>
          <span className="text-emerald-400 font-semibold">{item.age_rating || "مترجم"}</span>
        </div>
      </div>
    </Link>
  );
}
