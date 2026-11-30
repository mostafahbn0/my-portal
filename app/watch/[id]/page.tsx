"use client";

import React, { useState, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { 
  Play, ArrowRight, Server, AlertTriangle, ShieldCheck, 
  ExternalLink, Sparkles, RefreshCw, Film, Tv, CheckCircle2
} from "lucide-react";

export default function CinemaWatchPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const id = params?.id as string;
  const initialSeason = Number(searchParams.get("season")) || 1;
  const initialEpisode = Number(searchParams.get("episode")) || 1;
  const queryType = searchParams.get("type"); // 'tv' or 'movie'

  const [item, setItem] = useState<any>(null);
  const [isTv, setIsTv] = useState<boolean>(false);
  const [season, setSeason] = useState(initialSeason);
  const [episode, setEpisode] = useState(initialEpisode);
  const [activeServer, setActiveServer] = useState(1);
  const [loading, setLoading] = useState(true);

  // حالة فك القفل بالإعلانات
  const [unlocked, setUnlocked] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [directLink, setDirectLink] = useState("https://uplcm.com/4/12311730");
  const [requiredClicks, setRequiredClicks] = useState(2);

  useEffect(() => {
    fetchMediaData();
    fetchSiteSettings();
  }, [id]);

  const fetchSiteSettings = async () => {
    try {
      const { data } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "global_config")
        .single();
      if (data) {
        if (data.monetag_direct_link) setDirectLink(data.monetag_direct_link);
        if (data.unlock_clicks_count) setRequiredClicks(data.unlock_clicks_count);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const fetchMediaData = async () => {
    try {
      // 1. الاستعلام من قاعدة البيانات المحلية لمعرفة هل هو فيلم أم مسلسل
      const { data } = await supabase
        .from("media")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setItem(data);
        const determinedTv = data.type === "tv" || queryType === "tv";
        setIsTv(determinedTv);
      } else {
        // Fallback: فحص TMDB
        const TMDB_KEY = "204ce203e280acdfec221ea09ea5e763";
        // إذا حُدد في الرابط أنه tv أو تم طلب حلقة
        if (queryType === "tv" || searchParams.has("episode")) {
          setIsTv(true);
          const res = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${TMDB_KEY}&language=ar-SA`);
          const d = await res.json();
          setItem(d);
        } else {
          // تجربة Movie أولاً
          const resM = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}&language=ar-SA`);
          if (resM.ok) {
            const d = await resM.json();
            setItem(d);
            setIsTv(false);
          } else {
            const resT = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${TMDB_KEY}&language=ar-SA`);
            const d = await resT.json();
            setItem(d);
            setIsTv(true);
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // توليد روابط السيرفرات بدقة كاملة بحسب نوع العمل (فيلم أو مسلسل)
  const getServerUrl = (srvId: number) => {
    if (isTv) {
      switch (srvId) {
        case 1: // VidLink Pro TV (سيرفر أساسي مع إجبار الترجمة العربية)
          return `https://vidlink.pro/tv/${id}/${season}/${episode}?sub.ar=true&sub_lang=ar&autoplay=false`;
        case 2: // SuperEmbed TV
          return `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${episode}`;
        case 3: // AutoEmbed TV
          return `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}`;
        case 4: // VidSrc Pro TV
          return `https://vidsrc.pro/embed/tv/${id}/${season}/${episode}`;
        default:
          return `https://vidlink.pro/tv/${id}/${season}/${episode}?sub.ar=true`;
      }
    } else {
      switch (srvId) {
        case 1: // VidLink Pro Movie
          return `https://vidlink.pro/movie/${id}?sub.ar=true&sub_lang=ar&autoplay=false`;
        case 2: // SuperEmbed Movie
          return `https://multiembed.mov/?video_id=${id}&tmdb=1`;
        case 3: // AutoEmbed Movie
          return `https://player.autoembed.cc/embed/movie/${id}`;
        case 4: // VidSrc Pro Movie
          return `https://vidsrc.pro/embed/movie/${id}`;
        default:
          return `https://vidlink.pro/movie/${id}?sub.ar=true`;
      }
    }
  };

  const handleUnlockClick = () => {
    window.open(directLink, "_blank");
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    if (nextCount >= requiredClicks) {
      setUnlocked(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const title = item?.title || item?.name || "مشاهدة العمل";

  return (
    <main className="min-h-screen bg-[#07090e] text-white selection:bg-rose-500 pb-24">
      {/* Top Bar */}
      <header className="bg-[#0b0e17] border-b border-white/5 px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/media/${id}`}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 transition-all"
          >
            <ArrowRight className="w-4 h-4" />
            <span>رجوع للتفاصيل</span>
          </Link>
          <div className="h-4 w-[1px] bg-white/10" />
          <h1 className="text-sm sm:text-base font-bold text-white line-clamp-1">
            {title} {isTv && `- الموسم ${season} (الحلقة ${episode})`}
          </h1>
        </div>

        <span className={`text-[11px] font-extrabold px-3 py-1 rounded-lg ${isTv ? "bg-indigo-600 text-white" : "bg-rose-600 text-white"}`}>
          {isTv ? "مسلسل / أنمي" : "فيلم سينمائي"}
        </span>
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-6 space-y-6">
        {/* مشغل الفيديو */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
          {!unlocked ? (
            /* بوابة فتح المشغل */
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-black via-black/90 to-black/70 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center mb-4 text-rose-500">
                <Play className="w-8 h-8 fill-rose-500" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mb-2">
                جاهز للمشاهدة بجودة 4K وسيرفرات فائقة السرعة
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm max-w-md mb-6">
                اضغط على الزر أدناه لفك تشفير البث المباشر وتشغيل السيرفرات السريعة بدون تقطيع.
              </p>
              <button
                onClick={handleUnlockClick}
                className="bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white font-black px-8 py-3.5 rounded-2xl text-sm shadow-xl shadow-rose-600/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>بدء تشغيل الفيديو ({clickCount}/{requiredClicks})</span>
              </button>
            </div>
          ) : (
            <iframe
              key={`${activeServer}-${season}-${episode}`}
              src={getServerUrl(activeServer)}
              className="w-full h-full border-0"
              allowFullScreen
              referrerPolicy="no-referrer"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            />
          )}
        </div>

        {/* أدوات السيرفرات والتنقل بين الحلقات */}
        <div className="bg-[#0e121a] p-5 rounded-2xl border border-white/5 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-rose-500" />
              <span className="text-xs font-bold text-slate-300">سيرفرات التشغيل (مترجمة للعربية تلقائياً):</span>
            </div>

            {/* سيرفرات متعددة */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 1, name: "سيرفر 1 (VidLink Pro 4K)" },
                { id: 2, name: "سيرفر 2 (SuperEmbed)" },
                { id: 3, name: "سيرفر 3 (AutoEmbed)" },
                { id: 4, name: "سيرفر 4 (VidSrc Pro)" },
              ].map((srv) => (
                <button
                  key={srv.id}
                  onClick={() => setActiveServer(srv.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeServer === srv.id
                      ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                  }`}
                >
                  {srv.name}
                </button>
              ))}
            </div>
          </div>

          {/* للمسلسلات: محدد الحلقات السريع */}
          {isTv && (
            <div className="pt-4 border-t border-white/5 flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                <Tv className="w-4 h-4" />
                اختر الحلقة للمشاهدة:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {Array.from({ length: 30 }, (_, i) => i + 1).map((epNum) => (
                  <button
                    key={epNum}
                    onClick={() => {
                      setEpisode(epNum);
                      router.push(`/watch/${id}?type=tv&season=${season}&episode=${epNum}`);
                    }}
                    className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                      episode === epNum
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/40"
                        : "bg-white/5 hover:bg-white/10 text-slate-300"
                    }`}
                  >
                    {epNum}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
