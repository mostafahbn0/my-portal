import requests
import json
import time

print("🚀 بدء الضخ الشامل للمكتبة السينمائية (مع الممثلين، التريلرات، البوسترات 4K، والمواسم)...")

SUPABASE_URL = "https://pcgwfnevqoowerjeyhgk.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjZ3dmbmV2cW9vd2VyamV5aGdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5NjM0NTcsImV4cCI6MjExMDUzOTQ1N30.nC0Ok2zqXNDZoBUe47kaQGPCTp7i28wYMMBdtFO33Xo"
TMDB_KEY = "204ce203e280acdfec221ea09ea5e763"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates"
}

# قائمة الأعمال الكبرى المعتمدة
MEDIA_CATALOG = [
    # ================= 1. السينما والأفلام العربية والمصرية =================
    {"id": 1289542, "type": "movie", "category": "أفلام عربية", "title": "ولاد رزق 3: القاضية", "badge": "4K Ultra HD", "age": "+16"},
    {"id": 1133099, "type": "movie", "category": "أفلام عربية", "title": "بيت الروبي", "badge": "HD 1080p", "age": "عائلي"},
    {"id": 853034,  "type": "movie", "category": "أفلام عربية", "title": "كيرة والجن", "badge": "4K Ultra HD", "age": "+16"},
    {"id": 618353,  "type": "movie", "category": "أفلام عربية", "title": "الفيل الأزرق 2", "badge": "BluRay 1080p", "age": "+18"},
    {"id": 597960,  "type": "movie", "category": "أفلام عربية", "title": "كازابلانكا", "badge": "HD 1080p", "age": "+13"},
    {"id": 729780,  "type": "movie", "category": "أفلام عربية", "title": "العارف", "badge": "Full HD", "age": "+13"},
    {"id": 969681,  "type": "movie", "category": "أفلام عربية", "title": "واحد تاني", "badge": "HD", "age": "+13"},
    {"id": 1146205, "type": "movie", "category": "أفلام عربية", "title": "تاج", "badge": "HD 1080p", "age": "عائلي"},
    {"id": 1297843, "type": "movie", "category": "أفلام عربية", "title": "إكس مراتي", "badge": "HD 1080p", "age": "+13"},
    {"id": 1029285, "type": "movie", "category": "أفلام عربية", "title": "فضل ونعمة", "badge": "HD", "age": "عائلي"},

    # ================= 2. مسلسلات رمضان 2025 والدراما العربية =================
    {"id": 248576, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "الحشاشين", "badge": "رمضان 2024 / 2025", "age": "+16"},
    {"id": 248493, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "العتاولة", "badge": "رمضان 2024 / 2025", "age": "+16"},
    {"id": 221370, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "جعفر العمدة", "badge": "رمضان كامل", "age": "+13"},
    {"id": 233633, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "سفاح الجيزة", "badge": "شاهد VIP الأصلي", "age": "+18"},
    {"id": 153096, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "موضوع عائلي", "badge": "شاهد VIP", "age": "عائلي"},
    {"id": 248496, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "نعمة الأفوكاتو", "badge": "رمضان HD", "age": "+13"},
    {"id": 99407,  "type": "tv", "category": "مسلسلات رمضان 2025", "title": "اللعبة", "badge": "كامل الحلقات", "age": "عائلي"},
    {"id": 248494, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "الكبير أوي 8", "badge": "رمضان كوميدي", "age": "عائلي"},
    {"id": 248497, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "أشغال شقة", "badge": "رمضان HD", "age": "عائلي"},
    {"id": 248492, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "كوبرا", "badge": "رمضان 2024", "age": "+13"},

    # ================= 3. أفلام هوليوود 4K الحديثة الرقمية =================
    {"id": 693134,  "type": "movie", "category": "أفلام أجنبية", "title": "كثيب: الجزء الثاني (Dune 2)", "badge": "4K Ultra HD", "age": "+13"},
    {"id": 533535,  "type": "movie", "category": "أفلام أجنبية", "title": "ديدبول وولفرين", "badge": "4K Ultra HD", "age": "+18"},
    {"id": 872585,  "type": "movie", "category": "أفلام أجنبية", "title": "أوبنهايمر (Oppenheimer)", "badge": "4K Ultra HD", "age": "+16"},
    {"id": 603692,  "type": "movie", "category": "أفلام أجنبية", "title": "جون ويك 4 (John Wick 4)", "badge": "BluRay 1080p", "age": "+18"},
    {"id": 76600,   "type": "movie", "category": "أفلام أجنبية", "title": "أفاتار: طريق الماء", "badge": "4K Ultra HD", "age": "+13"},
    {"id": 573435,  "type": "movie", "category": "أفلام أجنبية", "title": "باد بويز: رايد اور داي", "badge": "WEB-DL", "age": "+16"},
    {"id": 823464,  "type": "movie", "category": "أفلام أجنبية", "title": "جودزيلا × كونج: الإمبراطورية الجديدة", "badge": "4K Ultra HD", "age": "+13"},
    {"id": 945961,  "type": "movie", "category": "أفلام أجنبية", "title": "فضائي: رومولوس (Alien: Romulus)", "badge": "4K WEB-DL", "age": "+18"},
    {"id": 933260,  "type": "movie", "category": "أفلام أجنبية", "title": "المادة (The Substance)", "badge": "4K WEB-DL", "age": "+18"},
    {"id": 157336,  "type": "movie", "category": "أفلام أجنبية", "title": "بين النجوم (Interstellar)", "badge": "Top Rated 4K", "age": "+13"},
    {"id": 414906,  "type": "movie", "category": "أفلام أجنبية", "title": "ذا باتمان (The Batman)", "badge": "4K HDR", "age": "+16"},
    {"id": 558449,  "type": "movie", "category": "أفلام أجنبية", "title": "المصارع 2 (Gladiator II)", "badge": "4K WEB-DL", "age": "+18"},
    {"id": 1022789, "type": "movie", "category": "أنمي وكارتون", "title": "قلباً وقالباً 2 (Inside Out 2)", "badge": "مدبلج / مترجم", "age": "عائلي"},
    {"id": 519182,  "type": "movie", "category": "أنمي وكارتون", "title": "الحقير أنا 4 (Despicable Me 4)", "badge": "مدبلج عربي", "age": "عائلي"},

    # ================= 4. مسلسلات نتفلكس وHBO العالمية =================
    {"id": 66732,  "type": "tv", "category": "مسلسلات أجنبية", "title": "أشياء غريبة (Stranger Things)", "badge": "Netflix Original", "age": "+16"},
    {"id": 1399,   "type": "tv", "category": "مسلسلات أجنبية", "title": "صراع العروش (Game of Thrones)", "badge": "HBO Masterpiece", "age": "+18"},
    {"id": 94997,  "type": "tv", "category": "مسلسلات أجنبية", "title": "آل التنين (House of the Dragon)", "badge": "HBO 4K", "age": "+18"},
    {"id": 1396,   "type": "tv", "category": "مسلسلات أجنبية", "title": "بريكنج باد (Breaking Bad)", "badge": "Top Rated #1", "age": "+18"},
    {"id": 100088, "type": "tv", "category": "مسلسلات أجنبية", "title": "ذا لاست أوف أس (The Last of Us)", "badge": "HBO Original", "age": "+18"},
    {"id": 119051, "type": "tv", "category": "مسلسلات أجنبية", "title": "وينزداي (Wednesday)", "badge": "Netflix Original", "age": "+13"},
    {"id": 60574,  "type": "tv", "category": "مسلسلات أجنبية", "title": "بيكي بلايندرز (Peaky Blinders)", "badge": "BBC / Netflix", "age": "+18"},
    {"id": 2288,   "type": "tv", "category": "مسلسلات أجنبية", "title": "الهروب من السجن (Prison Break)", "badge": "كامل المواسم", "age": "+16"},
    {"id": 93405,  "type": "tv", "category": "مسلسلات أجنبية", "title": "لعبة الحبار (Squid Game)", "badge": "Netflix Top 1", "age": "+18"},

    # ================= 5. عالم الأنمي الأسطوري المترجم والمدبلج =================
    {"id": 37854,  "type": "tv", "category": "أنمي وكارتون", "title": "ون بيس (One Piece)", "badge": "مترجم عربي", "age": "+13"},
    {"id": 31910,  "type": "tv", "category": "أنمي وكارتون", "title": "ناروتو شيبودن (Naruto Shippuden)", "badge": "كامل الحلقات", "age": "+13"},
    {"id": 1429,   "type": "tv", "category": "أنمي وكارتون", "title": "هجوم العمالقة (Attack on Titan)", "badge": "Masterpiece", "age": "+18"},
    {"id": 209867, "type": "tv", "category": "أنمي وكارتون", "title": "سولو ليفلينج (Solo Leveling)", "badge": "4K مترجم", "age": "+16"},
    {"id": 95479,  "type": "tv", "category": "أنمي وكارتون", "title": "جوجوتسو كايسن (Jujutsu Kaisen)", "badge": "Full HD", "age": "+16"},
    {"id": 85937,  "type": "tv", "category": "أنمي وكارتون", "title": "قاتل الشياطين (Demon Slayer)", "badge": "مترجم", "age": "+16"},
    {"id": 46298,  "type": "tv", "category": "أنمي وكارتون", "title": "هنتر × هنتر (Hunter x Hunter)", "badge": "مترجم عربي", "age": "+13"},
    {"id": 30984,  "type": "tv", "category": "أنمي وكارتون", "title": "بليتش (Bleach)", "badge": "Full HD", "age": "+13"},
    {"id": 13916,  "type": "tv", "category": "أنمي وكارتون", "title": "مذكرة الموت (Death Note)", "badge": "كامل ومترجم", "age": "+16"}
]

print(f"🎬 معالجة {len(MEDIA_CATALOG)} عملاً مع استخراج طاقم التمثيل، التريلر، والبوسترات الرسمية...")

success = 0
for idx, item in enumerate(MEDIA_CATALOG, 1):
    m_id = item["id"]
    m_type = item["type"]
    cat = item["category"]
    custom_title = item["title"]
    badge = item["badge"]
    age_rating = item["age"]

    try:
        # جلب البيانات بالعربية مع credits و videos
        url_ar = f"https://api.themoviedb.org/3/{m_type}/{m_id}?api_key={TMDB_KEY}&language=ar-SA&append_to_response=credits,videos"
        res_ar = requests.get(url_ar, timeout=12)
        data_ar = res_ar.json() if res_ar.status_code == 200 else {}

        # جلب البيانات الإنجليزية للحصول على البوستر والتريلر إن لم يتوفرا بالعربية
        url_en = f"https://api.themoviedb.org/3/{m_type}/{m_id}?api_key={TMDB_KEY}&language=en-US&append_to_response=credits,videos"
        res_en = requests.get(url_en, timeout=12)
        data_en = res_en.json() if res_en.status_code == 200 else {}

        # اختيار البوستر الأصلي حصراً (مستحيل صورة سوداء)
        poster_path = data_ar.get("poster_path") or data_en.get("poster_path")
        backdrop_path = data_ar.get("backdrop_path") or data_en.get("backdrop_path") or poster_path

        if not poster_path:
            continue

        poster_url = f"https://image.tmdb.org/t/p/w500{poster_path}"
        backdrop_url = f"https://image.tmdb.org/t/p/original{backdrop_path}"

        title = custom_title or data_ar.get("title") or data_ar.get("name") or data_en.get("title") or data_en.get("name")
        orig_title = data_en.get("original_title") or data_en.get("original_name") or title

        overview = data_ar.get("overview") or data_en.get("overview") or f"مشاهدة وتحميل {title} بجودة عالية Full HD / 4K مع ترجمة عربية وسيرفرات فائقة السرعة على سينما بلاس."

        release_date = data_ar.get("release_date") or data_ar.get("first_air_date") or data_en.get("release_date") or data_en.get("first_air_date") or "2024"
        year = release_date.split("-")[0] if release_date else "2024"
        rating = round(data_ar.get("vote_average") or data_en.get("vote_average") or 8.5, 1)

        runtime = data_ar.get("runtime") or data_en.get("runtime") or (data_ar.get("episode_run_time", [45])[0] if data_ar.get("episode_run_time") else 120)

        # استخراج طاقم الممثلين بصورهم
        credits_data = data_ar.get("credits") or data_en.get("credits") or {}
        raw_cast = credits_data.get("cast", [])[:10]
        cast_list = []
        for c in raw_cast:
            cast_list.append({
                "name": c.get("name"),
                "character": c.get("character") or "دور رئيسي",
                "profile_path": f"https://image.tmdb.org/t/p/w185{c.get('profile_path')}" if c.get("profile_path") else None
            })

        # استخراج المخرج
        director = "غير محدد"
        for crew in credits_data.get("crew", []):
            if crew.get("job") == "Director":
                director = crew.get("name")
                break

        # استخراج كود التريلر من YouTube
        videos_data = data_ar.get("videos", {}).get("results", []) + data_en.get("videos", {}).get("results", [])
        trailer_key = None
        for vid in videos_data:
            if vid.get("site") == "YouTube" and vid.get("type") in ["Trailer", "Teaser"]:
                trailer_key = vid.get("key")
                break

        genres = [g.get("name") for g in (data_ar.get("genres") or data_en.get("genres") or [])]
        genre_str = " | ".join(genres) if genres else cat

        seasons_count = data_en.get("number_of_seasons", 1) if m_type == "tv" else None
        episodes_count = data_en.get("number_of_episodes", 1) if m_type == "tv" else None

        payload = {
            "id": m_id,
            "title": title,
            "original_title": orig_title,
            "description": overview,
            "poster_url": poster_url,
            "backdrop_url": backdrop_url,
            "category": cat,
            "type": m_type,
            "release_year": int(year) if str(year).isdigit() else 2024,
            "rating": rating,
            "runtime": runtime,
            "age_rating": age_rating,
            "trailer_key": trailer_key,
            "director": director,
            "cast": cast_list,
            "genre": genre_str,
            "quality": badge,
            "seasons_count": seasons_count,
            "episodes_count": episodes_count,
            "health_status": "operational",
            "is_featured": (idx in [1, 2, 11, 12, 21, 22, 35, 44]),
            "custom_subtitles": [{"lang": "ar", "label": "العربية (تلقائي)", "default": True}]
        }

        post_url = f"{SUPABASE_URL}/rest/v1/media"
        db_res = requests.post(post_url, headers=headers, data=json.dumps(payload), timeout=12)

        if db_res.status_code in [200, 201, 204]:
            print(f"[{idx}/{len(MEDIA_CATALOG)}] ✅ تم بنجاح: {title} ({m_type}) -> تم حفظ البوستر والممثلين")
            success += 1
        else:
            print(f"[{idx}/{len(MEDIA_CATALOG)}] ⚠️ خطأ في ({title}): {db_res.status_code} -> {db_res.text}")

        time.sleep(0.1)
    except Exception as e:
        print(f"❌ خطأ: {e}")

print(f"\n🎉 انتهى الضخ النظيف بنجاح تام! تم تسجيل {success} عملاً كاملاً في قاعدة البيانات.")
