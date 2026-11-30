"use client";

import React, { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { 
  Play, Star, Clock, Calendar, ArrowRight, User,
  Video, ListVideo, X, ShieldAlert, Sparkles, Film, Tv
} from "lucide-react";

export default function MediaDetailsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params?.id as string;
  const explicitType = searchParams.get("type");

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [episodes, setEpisodes] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      fetchMedia();
    }
  }, [id]);

  const fetchMedia = async () => {
    try {
      const { data } = await supabase
        .from("media")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setItem(data);
        if (data.type === "tv") {
          fetchEpisodes(data.id, 1);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
      <div className="min-h-screen bg-[#06080d] flex items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-[#06080d] text-white flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold mb-4">لم يتم العثور على العمل المطلوب</h2>
        <Link href="/" className="bg-rose-600 px-6 py-2 rounded-xl text-sm font-bold">العودة للرئيسية</Link>
      </div>
    );
  }

  const isTv = item.type === "tv";
  const castList = Array.isArray(item.cast) ? item.cast : [];

  return (
    <main className="min-h-screen bg-[#06080d] text-white selection:bg-rose-500 pb-28">
      
      {/* 1. Backdrop Banner */}
      <div className="relative w-full h-[60vh] min-h-[420px] overflow-hidden">
        <img
          src={item.backdrop_url || item.poster_url}
          alt={item.title}
          className="w-full h-full object-cover object-top scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06080d] via-[#06080d]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06080d] via-[#06080d]/50 to-transparent" />
        
        <Link
          href="/"
          className="absolute top-6 right-6 z-20 flex items-center gap-2 bg-black/60 hover:bg-black/90 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold border border-white/10 transition-all"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للرئيسية
        </Link>
      </div>

      {/* 2. Main Details Content */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-48 relative z-10 space-y-12">
        <div className="flex flex-col md:flex-row gap-8 items-start bg-[#0d1017]/95 backdrop-blur-2xl p-6 md:p-10 rounded-3xl border border-white/10 shadow-2xl">
          {/* Poster */}
          <div className="w-52 sm:w-60 md:w-64 shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-white/10 aspect-[2/3] mx-auto md:mx-0">
            <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" />
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-black px-3 py-1 rounded-lg ${isTv ? "bg-indigo-600 text-white" : "bg-rose-600 text-white"}`}>
                {isTv ? "مسلسل تلفزيوني" : "فيلم سينمائي"}
              </span>
              <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                {item.rating}
              </span>
              <span className="bg-white/10 text-slate-300 text-xs font-bold px-2.5 py-1 rounded-lg">
                {item.age_rating || "+13"}
              </span>
              {item.runtime && !isTv && (
                <span className="text-slate-400 text-xs font-medium flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {item.runtime} دقيقة
                </span>
              )}
              <span className="text-slate-400 text-xs font-medium">• {item.release_year}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white">{item.title}</h1>
            {item.original_title && item.original_title !== item.title && (
              <p className="text-slate-400 text-sm font-semibold">{item.original_title}</p>
            )}

            <div className="text-xs text-rose-400 font-bold">{item.genre}</div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed pt-2">
              {item.description}
            </p>

            {item.director && (
              <div className="text-xs text-slate-400">
                <span className="font-bold text-slate-200">إخراج: </span>
                {item.director}
              </div>
            )}

            {/* CTAs */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              <Link
                href={isTv ? `/watch/${item.id}?type=tv&season=1&episode=1` : `/watch/${item.id}?type=movie`}
                className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white px-8 py-3.5 rounded-2xl font-bold text-sm shadow-xl shadow-rose-600/30 hover:scale-105 active:scale-95 transition-all"
              >
                <Play className="w-4 h-4 fill-white" />
                {isTv ? "بدء مشاهدة الحلقة 1" : "مشاهدة الفيلم الآن"}
              </Link>

              {item.trailer_key && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/10 px-6 py-3.5 rounded-2xl font-bold text-sm transition-all"
                >
                  <Video className="w-4 h-4 text-amber-400" />
                  مشاهدة الإعلان الرسمي (Trailer)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. Cast Members (طاقم الممثلين بصورهم) */}
        {castList.length > 0 && (
          <div className="space-y-4 bg-[#0d1017]/80 p-6 md:p-8 rounded-3xl border border-white/5">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <User className="w-5 h-5 text-rose-500" />
              أبطال وطاقم العمل
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {castList.map((actor: any, idx: number) => (
                <div key={idx} className="bg-white/5 p-3 rounded-2xl border border-white/5 flex flex-col items-center text-center space-y-2">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-800 border-2 border-rose-500/30">
                    {actor.profile_path ? (
                      <img src={actor.profile_path} alt={actor.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-lg">
                        {actor.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white line-clamp-1">{actor.name}</h4>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{actor.character}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Episodes Section for TV Shows & Anime */}
        {isTv && (
          <div className="space-y-6 bg-[#0d1017]/80 p-6 md:p-8 rounded-3xl border border-white/5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <h2 className="text-xl font-black flex items-center gap-2 text-white">
                <ListVideo className="w-5 h-5 text-rose-500" />
                قائمة الحلقات
              </h2>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {episodes.length > 0 ? (
                episodes.map((ep) => (
                  <Link
                    key={ep.episode_number}
                    href={`/watch/${item.id}?type=tv&season=${selectedSeason}&episode=${ep.episode_number}`}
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
                  جاهز للمشاهدة المباشرة للحلقة 1 فوراً
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 5. Trailer Modal */}
      {showTrailer && item.trailer_key && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-3xl overflow-hidden border border-white/20 shadow-2xl">
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/80 text-white flex items-center justify-center hover:bg-rose-600 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${item.trailer_key}?autoplay=1`}
              className="w-full h-full border-0"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </main>
  );
}
