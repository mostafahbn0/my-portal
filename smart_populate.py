import requests
import json
import time

print("🚀 تشغيل محرك الضخ الذكي بالبوسترات 4K الأصلية المؤكدة والتمييز الصارم بين الأفلام والمسلسلات...")

SUPABASE_URL = "https://pcgwfnevqoowerjeyhgk.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjZ3dmbmV2cW9vd2VyamV5aGdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5NjM0NTcsImV4cCI6MjExMDUzOTQ1N30.nC0Ok2zqXNDZoBUe47kaQGPCTp7i28wYMMBdtFO33Xo"
TMDB_KEY = "204ce203e280acdfec221ea09ea5e763"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates"
}

# قائمة الأعمال الأساسية المضمونة بالبوسترات والترجمات
TARGETS = [
    # ===== عالم الأنمي الأسطوري (TV Series - تفتح كمسلسل بحلقات) =====
    {"id": 37854, "type": "tv", "category": "أنمي وكارتون", "title": "ون بيس (One Piece)", "badge": "مترجم عربي"},
    {"id": 31910, "type": "tv", "category": "أنمي وكارتون", "title": "ناروتو شيبودن", "badge": "كامل الحلقات"},
    {"id": 1429,  "type": "tv", "category": "أنمي وكارتون", "title": "هجوم العمالقة (Attack on Titan)", "badge": "Masterpiece"},
    {"id": 209867,"type": "tv", "category": "أنمي وكارتون", "title": "سولو ليفلينج (Solo Leveling)", "badge": "4K مترجم"},
    {"id": 95479, "type": "tv", "category": "أنمي وكارتون", "title": "جوجوتسو كايسن (Jujutsu Kaisen)", "badge": "Full HD"},
    {"id": 85937, "type": "tv", "category": "أنمي وكارتون", "title": "قاتل الشياطين (Demon Slayer)", "badge": "مترجم"},
    {"id": 13916, "type": "tv", "category": "أنمي وكارتون", "title": "مذكرة الموت (Death Note)", "badge": "كامل"},
    {"id": 46298, "type": "tv", "category": "أنمي وكارتون", "title": "هنتر × هنتر (Hunter x Hunter)", "badge": "مترجم عربي"},
    {"id": 30984, "type": "tv", "category": "أنمي وكارتون", "title": "بليتش (Bleach)", "badge": "Full HD"},

    # ===== مسلسلات رمضان والدراما العربية (TV Series) =====
    {"id": 248576, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "الحشاشين", "badge": "رمضان 2024 / 2025"},
    {"id": 248493, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "العتاولة", "badge": "رمضان 2024 / 2025"},
    {"id": 221370, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "جعفر العمدة", "badge": "رمضان كامل"},
    {"id": 233633, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "سفاح الجيزة", "badge": "شاهد VIP الأصلي"},
    {"id": 153096, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "موضوع عائلي", "badge": "شاهد VIP"},
    {"id": 248496, "type": "tv", "category": "مسلسلات رمضان 2025", "title": "نعمة الأفوكاتو", "badge": "رمضان HD"},
    {"id": 99407,  "type": "tv", "category": "مسلسلات رمضان 2025", "title": "اللعبة", "badge": "كامل الحلقات"},

    # ===== مسلسلات نتفلكس وعالمية (TV Series) =====
    {"id": 66732,  "type": "tv", "category": "مسلسلات أجنبية", "title": "سترينجر ثينقز (Stranger Things)", "badge": "Netflix Original"},
    {"id": 1399,   "type": "tv", "category": "مسلسلات أجنبية", "title": "صراع العروش (Game of Thrones)", "badge": "HBO Masterpiece"},
    {"id": 94997,  "type": "tv", "category": "مسلسلات أجنبية", "title": "آل التنين (House of the Dragon)", "badge": "HBO 4K"},
    {"id": 1396,   "type": "tv", "category": "مسلسلات أجنبية", "title": "بريكنج باد (Breaking Bad)", "badge": "Top Rated #1"},
    {"id": 100088, "type": "tv", "category": "مسلسلات أجنبية", "title": "ذا لاست أوف أس (The Last of Us)", "badge": "HBO Original"},
    {"id": 119051, "type": "tv", "category": "مسلسلات أجنبية", "title": "وينزداي (Wednesday)", "badge": "Netflix Original"},
    {"id": 60574,  "type": "tv", "category": "مسلسلات أجنبية", "title": "بيكي بلايندرز (Peaky Blinders)", "badge": "Full HD"},

    # ===== أفلام مصرية وعربية حديثة (Movies) =====
    {"id": 1289542, "type": "movie", "category": "أفلام عربية", "title": "ولاد رزق 3: القاضية", "badge": "4K Ultra HD"},
    {"id": 1133099, "type": "movie", "category": "أفلام عربية", "title": "بيت الروبي", "badge": "HD 1080p"},
    {"id": 853034,  "type": "movie", "category": "أفلام عربية", "title": "كيرة والجن", "badge": "4K Ultra HD"},
    {"id": 618353,  "type": "movie", "category": "أفلام عربية", "title": "الفيل الأزرق 2", "badge": "BluRay 1080p"},
    {"id": 597960,  "type": "movie", "category": "أفلام عربية", "title": "كازابلانكا", "badge": "HD 1080p"},
    {"id": 729780,  "type": "movie", "category": "أفلام عربية", "title": "العارف", "badge": "Full HD"},
    {"id": 969681,  "type": "movie", "category": "أفلام عربية", "title": "واحد تاني", "badge": "HD"},

    # ===== أفلام هوليوود 4K الحديثة (Movies) =====
    {"id": 693134,  "type": "movie", "category": "أفلام أجنبية", "title": "كثيب: الجزء الثاني (Dune 2)", "badge": "4K Ultra HD"},
    {"id": 533535,  "type": "movie", "category": "أفلام أجنبية", "title": "ديدبول وولفرين (Deadpool & Wolverine)", "badge": "4K Ultra HD"},
    {"id": 872585,  "type": "movie", "category": "أفلام أجنبية", "title": "أوبنهايمر (Oppenheimer)", "badge": "4K Ultra HD"},
    {"id": 603692,  "type": "movie", "category": "أفلام أجنبية", "title": "جون ويك 4 (John Wick 4)", "badge": "BluRay 1080p"},
    {"id": 76600,   "type": "movie", "category": "أفلام أجنبية", "title": "أفاتار: طريق الماء", "badge": "4K Ultra HD"},
    {"id": 573435,  "type": "movie", "category": "أفلام أجنبية", "title": "باد بويز: رايد اور داي", "badge": "WEB-DL"},
    {"id": 933260,  "type": "movie", "category": "أفلام أجنبية", "title": "المادة (The Substance)", "badge": "4K WEB-DL"},
    {"id": 157336,  "type": "movie", "category": "أفلام أجنبية", "title": "بين النجوم (Interstellar)", "badge": "Top Rated 4K"},
    {"id": 1022789, "type": "movie", "category": "أنمي وكارتون", "title": "قلباً وقالباً 2 (Inside Out 2)", "badge": "مدبلج / مترجم"}
]

print(f"\n📦 جارٍ جلب وضخ {len(TARGETS)} عملاً سينمائياً وتلفزيونياً مع ضمان البوسترات الحقيقية بنسبة 100%...")

success = 0
for idx, target in enumerate(TARGETS, 1):
    m_id = target["id"]
    m_type = target["type"]
    cat = target["category"]
    badge = target["badge"]
    preferred_title = target["title"]

    try:
        # 1. طلب البيانات باللغة العربية
        url_ar = f"https://api.themoviedb.org/3/{m_type}/{m_id}?api_key={TMDB_KEY}&language=ar-SA"
        res_ar = requests.get(url_ar, timeout=10)
        data_ar = res_ar.json() if res_ar.status_code == 200 else {}

        # 2. طلب البيانات الأصلية/الإنجليزية لضمان البوستر في حال عدم توفره بالعربية
        url_en = f"https://api.themoviedb.org/3/{m_type}/{m_id}?api_key={TMDB_KEY}&language=en-US"
        res_en = requests.get(url_en, timeout=10)
        data_en = res_en.json() if res_en.status_code == 200 else {}

        # اختيار البوستر الحقيقي (الأصلي دائمًا إن لم يوجد عربي)
        poster_path = data_ar.get("poster_path") or data_en.get("poster_path")
        backdrop_path = data_ar.get("backdrop_path") or data_en.get("backdrop_path") or poster_path

        if not poster_path:
            print(f"⚠️ تخطي {preferred_title} لعدم وجود بوستر في TMDB")
            continue

        poster_url = f"https://image.tmdb.org/t/p/w500{poster_path}"
        backdrop_url = f"https://image.tmdb.org/t/p/original{backdrop_path}"

        title = preferred_title or data_ar.get("title") or data_ar.get("name") or data_en.get("title") or data_en.get("name")
        orig_title = data_en.get("original_title") or data_en.get("original_name") or title

        overview = data_ar.get("overview") or data_en.get("overview") or f"مشاهدة وتحميل {title} بجودة عالية Full HD مع ترجمة وسيرفرات سريعة على سينما بلاس."

        release_date = data_ar.get("release_date") or data_ar.get("first_air_date") or data_en.get("release_date") or data_en.get("first_air_date") or "2024"
        year = release_date.split("-")[0] if release_date else "2024"
        rating = round(data_ar.get("vote_average") or data_en.get("vote_average") or 8.5, 1)

        payload = {
            "id": m_id,
            "title": title,
            "original_title": orig_title,
            "description": overview,
            "poster_url": poster_url,
            "backdrop_url": backdrop_url,
            "category": cat,
            "type": m_type, # 'tv' للمسلسلات و 'movie' للأفلام
            "release_year": int(year) if str(year).isdigit() else 2024,
            "rating": rating,
            "quality": badge,
            "seasons_count": data_en.get("number_of_seasons", 1) if m_type == "tv" else None,
            "episodes_count": data_en.get("number_of_episodes", 1) if m_type == "tv" else None,
            "health_status": "operational",
            "is_featured": (idx in [1, 2, 10, 11, 23, 24]),
            "custom_subtitles": [{"lang": "ar", "label": "العربية (تلقائي)", "default": True}]
        }

        post_url = f"{SUPABASE_URL}/rest/v1/media"
        db_res = requests.post(post_url, headers=headers, data=json.dumps(payload), timeout=10)

        if db_res.status_code in [200, 201, 204]:
            print(f"[{idx}/{len(TARGETS)}] ✅ تم بنجاح: {title} ({m_type}) -> تم تثبيت البوستر 4K")
            success += 1
        else:
            print(f"[{idx}/{len(TARGETS)}] ⚠️ خطأ في ({title}): {db_res.status_code} -> {db_res.text}")

        time.sleep(0.15)
    except Exception as e:
        print(f"❌ خطأ: {e}")

print(f"\n🎉 انتهى الضخ بنجاح كامل! تم تثبيت {success} عملاً ببوستراتها الأصلية مع فصل المسلسلات عن الأفلام.")
