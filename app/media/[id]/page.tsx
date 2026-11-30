'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://pcgwfnevqoowerjeyhgk.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjZ3dmbmV2cW9vd2VyamV5aGdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDEyMzg3NjgsImV4cCI6MjA1NjgxNDc2OH0.m9bQ21Qv9aI6L-f3gEsqFp2rU8P4eB3qVfT-YgM2UeU';
const supabase = createClient(supabaseUrl, supabaseKey);

const TMDB_API_KEY = '204ce203e280acdfec221ea09ea5e763';

export default function MediaDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [media, setMedia] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeason, setActiveSeason] = useState<number>(1);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState<boolean>(false);
  const [downloadLink, setDownloadLink] = useState('https://uplcm.com/4/12311730');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        // رابط Monetag
        const { data: setts } = await supabase.from('site_settings').select('monetag_direct_link').eq('id', 'global_config').single();
        if (setts?.monetag_direct_link) setDownloadLink(setts.monetag_direct_link);

        // جلب العمل
        let { data } = await supabase.from('media').select('*').eq('id', id).single();

        // لو لم يكن مخزناً في قاعدة البيانات، اجلبه مباشرة من TMDB
        if (!data) {
          let res = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}&language=ar-SA&append_to_response=credits,videos`);
          let mData = await res.json();
          let mType = 'movie';

          if (!mData?.id) {
            res = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${TMDB_API_KEY}&language=ar-SA&append_to_response=credits,videos`);
            mData = await res.json();
            mType = 'tv';
          }

          if (mData?.id) {
            const cast = (mData.credits?.cast || []).slice(0, 10).map((c: any) => ({
              name: c.name,
              character: c.character,
              profile_path: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null,
            }));

            data = {
              id: mData.id,
              title: mData.title || mData.name,
              original_title: mData.original_title || mData.original_name,
              overview: mData.overview || 'عمل سينمائي حصري مترجم بدقة 4K على سينما بلاس VIP.',
              poster_path: mData.poster_path ? `https://image.tmdb.org/t/p/w500${mData.poster_path}` : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500',
              backdrop_path: mData.backdrop_path ? `https://image.tmdb.org/t/p/original${mData.backdrop_path}` : null,
              media_type: mType,
              release_date: mData.release_date || mData.first_air_date || '2024',
              vote_average: mData.vote_average || 8.5,
              genres: (mData.genres || []).map((g: any) => g.name),
              cast_list: cast,
              number_of_seasons: mData.number_of_seasons || 1
            };
          }
        }

        if (data) {
          setMedia(data);

          // التريلر الرسمي
          const vidRes = await fetch(`https://api.themoviedb.org/3/${data.media_type}/${id}/videos?api_key=${TMDB_API_KEY}`);
          const vidData = await vidRes.json();
          const trailer = (vidData.results || []).find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
          if (trailer) setTrailerKey(trailer.key);

          // لو كان مسلسلاً، نجهز مواسمه وحلقاته
          if (data.media_type === 'tv') {
            const tvDetailRes = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${TMDB_API_KEY}&language=ar-SA`);
            const tvDetail = await tvDetailRes.json();
            if (tvDetail.seasons) {
              const validSeasons = tvDetail.seasons.filter((s: any) => s.season_number > 0);
              setSeasons(validSeasons.length > 0 ? validSeasons : [{ season_number: 1, name: 'الموسم 1' }]);
              loadSeasonEpisodes(1);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadData();
  }, [id]);

  // جلب حلقات موسم محدد
  const loadSeasonEpisodes = async (seasonNum: number) => {
    setActiveSeason(seasonNum);
    setLoadingEpisodes(true);
    try {
      const res = await fetch(`https://api.themoviedb.org/3/tv/${id}/season/${seasonNum}?api_key=${TMDB_API_KEY}&language=ar-SA`);
      const sData = await res.json();
      if (sData.episodes && sData.episodes.length > 0) {
        setEpisodes(sData.episodes);
      } else {
        // حلقة افتراضية إذا لم تتوفر ميتاداتا
        setEpisodes(Array.from({ length: 10 }, (_, i) => ({
          episode_number: i + 1,
          name: `الحلقة ${i + 1}`,
          overview: 'حلقة كاملة مترجمة بدقة 4K VIP.',
        })));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingEpisodes(false);
    }
  };

  const handleDownloadClick = () => {
    window.open(downloadLink, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white font-sans" dir="rtl">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-bold text-slate-400">جاري تحميل بيانات العمل السينمائي...</p>
      </div>
    );
  }

  if (!media) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4" dir="rtl">
        <p className="text-lg font-bold mb-4">عذراً، العمل غير متوفر حالياً.</p>
        <Link href="/" className="px-6 py-2.5 bg-red-600 rounded-xl text-xs font-bold">العودة للرئيسية</Link>
      </div>
    );
  }

  const isTV = media.media_type === 'tv';

  // Schema.org لجوجل (سحر الأرشفة السريعة)
  const schemaJsonLd = {
    '@context': 'https://schema.org',
    '@type': isTV ? 'TVSeries' : 'Movie',
    'name': media.title,
    'alternateName': media.original_title,
    'description': media.overview,
    'image': media.poster_path,
    'datePublished': media.release_date,
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': media.vote_average ? Number(media.vote_average).toFixed(1) : '8.5',
      'bestRating': '10',
      'ratingCount': '1450',
    },
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans" dir="rtl">
      {/* حقن Schema.org في كود الصفحة لمحركات البحث */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
      />

      {/* خلفية البانر 4K */}
      <div className="relative w-full h-[45vh] md:h-[60vh] overflow-hidden bg-black">
        <img
          src={media.backdrop_path || media.poster_path}
          alt={media.title}
          className="w-full h-full object-cover opacity-30 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent"></div>

        {/* زر الرجوع */}
        <div className="absolute top-6 right-6 z-20">
          <Link
            href="/"
            className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold backdrop-blur-md transition flex items-center gap-1.5"
          >
            ← الرئيسية
          </Link>
        </div>
      </div>

      {/* المحتوى الرئيسي للعمل */}
      <main className="max-w-6xl w-full mx-auto px-4 md:px-8 -mt-32 md:-mt-44 relative z-10 space-y-8 pb-16">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          {/* البوستر الرسمي */}
          <div className="w-48 sm:w-60 md:w-72 flex-shrink-0 mx-auto md:mx-0 rounded-3xl overflow-hidden border-2 border-slate-800 shadow-2xl bg-slate-900">
            <img src={media.poster_path} alt={media.title} className="w-full h-auto object-cover" />
          </div>

          {/* التفاصيل والأزرار */}
          <div className="flex-1 space-y-4 text-center md:text-right">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase">
                {isTV ? 'مسلسل VIP' : 'فيلم VIP'}
              </span>
              <span className="text-amber-400 font-bold text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-md">
                ⭐ {media.vote_average ? Number(media.vote_average).toFixed(1) : '8.5'} / 10
              </span>
              <span className="text-slate-400 text-xs">{media.release_date}</span>
              <span className="text-emerald-400 text-xs font-bold">● مترجم للعربية 100%</span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
              {media.title}
            </h1>
            {media.original_title && (
              <p className="text-slate-400 text-xs font-mono">{media.original_title}</p>
            )}

            {/* التصنيفات */}
            {media.genres && (
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 pt-1">
                {media.genres.map((g: string, i: number) => (
                  <span key={i} className="text-[11px] bg-slate-900/90 text-slate-300 border border-slate-800 px-3 py-1 rounded-xl">
                    {g}
                  </span>
                ))}
              </div>
            )}

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl pt-2">
              {media.overview}
            </p>

            {/* أزرار المشاهدة والتحميل */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-4">
              {!isTV && (
                <Link
                  href={`/watch/${media.id}`}
                  className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white text-sm font-black rounded-2xl shadow-xl shadow-red-600/30 transition flex items-center gap-2 active:scale-95"
                >
                  ▶️ مشاهدة الفيلم الآن 4K
                </Link>
              )}

              <button
                onClick={handleDownloadClick}
                className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center gap-2"
              >
                📥 تحميل مباشر (1080p / 720p)
              </button>
            </div>
          </div>
        </div>

        {/* قسم المسلسلات: اختيار المواسم والحلقات */}
        {isTV && (
          <section className="bg-slate-900/50 border border-slate-800 rounded-3xl p-5 md:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  📺 حلقات ومواسم المسلسل
                </h3>
                <p className="text-xs text-slate-400">اختر الحلقة للمشاهدة المباشرة فوراً بسيرفرات فائقة السرعة</p>
              </div>

              {/* أزرار اختيار الموسم */}
              {seasons.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
                  {seasons.map((s) => (
                    <button
                      key={s.season_number}
                      onClick={() => loadSeasonEpisodes(s.season_number)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                        activeSeason === s.season_number
                          ? 'bg-red-600 text-white shadow-md'
                          : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                      }`}
                    >
                      {s.name || `الموسم ${s.season_number}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* شبكة الحلقات */}
            {loadingEpisodes ? (
              <div className="p-8 text-center text-xs text-slate-400">جاري جلب حلقات الموسم {activeSeason}...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {episodes.map((ep) => (
                  <Link
                    key={ep.episode_number}
                    href={`/watch/${media.id}?season=${activeSeason}&episode=${ep.episode_number}`}
                    className="group bg-slate-950 border border-slate-800/80 hover:border-red-500 rounded-2xl p-3 transition flex flex-col justify-between hover:-translate-y-1 shadow-md"
                  >
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-900 mb-2.5">
                      <img
                        src={ep.still_path ? `https://image.tmdb.org/t/p/w300${ep.still_path}` : media.backdrop_path || media.poster_path}
                        alt={ep.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                      <div className="absolute top-2 right-2 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded shadow">
                        الحلقة {ep.episode_number}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-red-400 transition truncate">
                        {ep.name || `الحلقة ${ep.episode_number}`}
                      </h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">
                        {ep.overview || 'مشاهدة الحلقة كاملة بجودة عالية وسيرفرات VIP.'}
                      </p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between text-[10px]">
                      <span className="text-emerald-400 font-bold">▶️ مشاهدة الآن</span>
                      <span className="text-slate-500">{media.release_date?.substring(0, 4)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* الممثلون وطاقم العمل */}
        {media.cast_list && media.cast_list.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-base font-black text-white">🎭 أبطال العمل والنجوم:</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {media.cast_list.map((c: any, i: number) => (
                <div key={i} className="flex-shrink-0 w-24 text-center">
                  <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border border-slate-800 bg-slate-900 mb-2">
                    <img src={c.profile_path || 'https://placehold.co/100x100?text=Actor'} alt={c.name} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-xs font-bold text-white truncate">{c.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{c.character}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* الإعلان الترويجي الرسمي (Trailer) */}
        {trailerKey && (
          <section className="space-y-3">
            <h3 className="text-base font-black text-white">🎬 الإعلان الترويجي الرسمي (Trailer):</h3>
            <div className="aspect-video w-full max-w-3xl rounded-3xl overflow-hidden border border-slate-800 bg-black shadow-xl">
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}`}
                className="w-full h-full border-0"
                allowFullScreen
                title="Trailer"
              />
            </div>
          </section>
        )}
      </main>

      {/* الفوتر */}
      <footer className="mt-auto bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        منصة سينما بلاس VIP — بوابتك السينمائية الأولى لمشاهدة أحدث الأفلام والمسلسلات مجاناً
      </footer>
    </div>
  );
}
