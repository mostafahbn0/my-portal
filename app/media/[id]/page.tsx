"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { 
  Play, Star, Calendar, Film, Tv, ArrowRight, CheckCircle2,
  Share2, ShieldCheck, Layers, ListVideo
} from "lucide-react";

export default function MediaDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [episodes, setEpisodes] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      fetchMediaDetails();
    }
  }, [id]);

  const fetchMediaDetails = async () => {
    try {
      // 1. جلب العمل من Supabase أولاً
      const { data, error } = await supabase
        .from("media")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setItem(data);
        if (data.type === "tv") {
          fetchEpisodes(data.id, 1);
        }
      } else {
        // Fallback من TMDB إذا لم يكن مسجلاً
        fetchFromTMDB(id);
      }
    } catch (err) {
      console.error(err);
      fetchFromTMDB(id);
    } finally {
      setLoading(false);
    }
  };

  const fetchFromTMDB = async (mediaId: string) => {
    try {
      const TMDB_KEY = "204ce203e280acdfec221ea09ea5e763";
      // تجربة هل هو مسلسل أم فيلم
      let res = await fetch(`https://api.themoviedb.org/3/tv/${mediaId}?api_key=${TMDB_KEY}&language=ar-SA`);
      let isTv = res.ok;
      let data = isTv ? await res.json() : null;

      if (!data || data.success === false) {
        res = await fetch(`https://api.themoviedb.org/3/movie/${mediaId}?api_key=${TMDB_KEY}&language=ar-SA`);
        data = await res.json();
        isTv = false;
      }

      if (data) {
        const formatted = {
          id: data.id,
          title: data.title || data.name,
          original_title: data.original_title || data.original_name,
          description: data.overview || "مشاهدة وتحميل بجودة فائقة Full HD مع ترجمة عربية كاملة على سينما بلاس.",
          poster_url: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : "",
          backdrop_url: data.backdrop_path ? `https://image.tmdb.org/t/p/original${data.backdrop_path}` : "",
          type: isTv ? "tv" : "movie",
          rating: data.vote_average ? Number(data.vote_average.toFixed(1)) : 8.5,
          release_year: (data.release_date || data.first_air_date || "2024").split("-")[0],
          genre: data.genres?.map((g: any) => g.name).join(" | ") || "سينما",
          seasons_count: data.number_of_seasons || 1
        };
        setItem(formatted);
        if (isTv) fetchEpisodes(data.id, 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEpisodes = async (tvId: string | number, seasonNum: number) => {
    try {
      const TMDB_KEY = "204ce203e280acdfec221ea09ea5e763";
      const res = await fetch(`https://api.themoviedb.org/3/tv/${tvId}/season/${seasonNum}?api_key=${TMDB_KEY}&language=ar-SA`);
      if (res.ok) {
        const data = await res.json();
        setEpisodes(data.episodes || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-[#07090e] text-white flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold mb-4">عذراً، لم يتم العثور على العمل المطلوب</h2>
        <Link href="/" className="bg-rose-600 px-6 py-2 rounded-xl text-sm font-bold">العودة للرئيسية</Link>
      </div>
    );
  }

  const isTv = item.type === "tv";

  return (
    <main className="min-h-screen bg-[#07090e] text-white selection:bg-rose-500 pb-24">
      {/* Backdrop */}
      <div className="relative w-full h-[55vh] min-h-[380px] overflow-hidden">
        <img
          src={item.backdrop_url || item.poster_url}
          alt={item.title}
          className="w-full h-full object-cover object-top scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/50 to-transparent" />
        
        <Link
          href="/"
          className="absolute top-6 right-6 z-20 flex items-center gap-2 bg-black/60 hover:bg-black/90 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold border border-white/10 transition-all"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للرئيسية
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-40 relative z-10 space-y-12">
        {/* Main Details Info Box */}
        <div className="flex flex-col md:flex-row gap-8 items-start bg-[#0e121a]/90 backdrop-blur-xl p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl">
          {/* Poster */}
          <div className="w-48 sm:w-56 md:w-64 shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-white/10 aspect-[2/3] mx-auto md:mx-0">
            <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-extrabold px-3 py-1 rounded-lg ${isTv ? "bg-indigo-600 text-white" : "bg-rose-600 text-white"}`}>
                {isTv ? "مسلسل تلفزيوني" : "فيلم سينمائي"}
              </span>
              <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                {item.rating}
              </span>
              <span className="text-slate-400 text-xs font-semibold">{item.release_year}</span>
              <span className="text-slate-400 text-xs">• {item.genre}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white">{item.title}</h1>
            {item.original_title && item.original_title !== item.title && (
              <p className="text-slate-400 text-sm font-medium">{item.original_title}</p>
            )}

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed pt-2">
              {item.description}
            </p>

            {/* Watch CTA Button */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href={isTv ? `/watch/${item.id}?season=1&episode=1` : `/watch/${item.id}`}
                className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white px-8 py-3.5 rounded-2xl font-bold text-sm shadow-xl shadow-rose-600/30 hover:scale-105 active:scale-95 transition-all"
              >
                <Play className="w-4 h-4 fill-white" />
                {isTv ? "بدء مشاهدة الحلقة 1" : "مشاهدة الفيلم الآن"}
              </Link>
            </div>
          </div>
        </div>

        {/* 📺 قسم الحلقات للمسلسلات */}
        {isTv && (
          <div className="space-y-6 bg-[#0e121a]/80 p-6 md:p-8 rounded-3xl border border-white/5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                <ListVideo className="w-5 h-5 text-rose-500" />
                قائمة الحلقات
              </h2>

              {/* Season Selector */}
              {item.seasons_count && item.seasons_count > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">الموسم:</span>
                  <select
                    value={selectedSeason}
                    onChange={(e) => {
                      const s = Number(e.target.value);
                      setSelectedSeason(s);
                      fetchEpisodes(item.id, s);
                    }}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    {Array.from({ length: item.seasons_count }, (_, i) => (
                      <option key={i + 1} value={i + 1} className="bg-slate-900 text-white">
                        الموسم {i + 1}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Episodes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {episodes.length > 0 ? (
                episodes.map((ep) => (
                  <Link
                    key={ep.episode_number}
                    href={`/watch/${item.id}?season=${selectedSeason}&episode=${ep.episode_number}`}
                    className="group bg-white/5 hover:bg-rose-600/10 border border-white/5 hover:border-rose-500/40 rounded-2xl overflow-hidden p-3 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900">
                      <img
                        src={ep.still_path ? `https://image.tmdb.org/t/p/w500${ep.still_path}` : item.backdrop_url}
                        alt={ep.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-6 h-6 fill-white text-white" />
                      </div>
                      <span className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-bold px-2 py-0.5 rounded text-white">
                        الحلقة {ep.episode_number}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-200 group-hover:text-rose-400 transition-colors line-clamp-1">
                        {ep.name || `الحلقة ${ep.episode_number}`}
                      </h4>
                      <p className="text-[11px] text-slate-400 line-clamp-1 pt-0.5">
                        {ep.overview || "مشاهدة وتحميل بجودة فائقة Full HD"}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="col-span-full py-8 text-center text-slate-400 text-sm">
                  اختر الحلقة مباشرة لبدء المشاهدة فوراً
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
