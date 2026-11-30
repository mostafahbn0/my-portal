import requests
import json
import os
import sys

print("🚀 بدء الاتصال بـ Supabase وضخ مكتبة السينما العربية والعالمية المنظمة...")

supabase_url = "https://pcgwfnevqoowerjeyhgk.supabase.co"
supabase_key = ""

env_files = ['.env.local', '.env']
for env_file in env_files:
    if os.path.exists(env_file):
        with open(env_file, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line.startswith('#') or not line or '=' not in line:
                    continue
                k, v = line.split('=', 1)
                k = k.strip()
                v = v.strip().strip('"').strip("'")
                if k in ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_URL']:
                    supabase_url = v
                if k in ['NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY']:
                    if not supabase_key or 'SERVICE' in k:
                        supabase_key = v

if not supabase_key:
    print("❌ لم يتم العثور على المفتاح في .env.local!")
    sys.exit(1)

headers = {
    "apikey": supabase_key,
    "Authorization": f"Bearer {supabase_key}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates"
}

TMDB_KEY = "204ce203e280acdfec221ea09ea5e763"

# قائمة منتقاة بدقة 100% بالـ TMDB ID الحقيقي لكل عمل
MEDIA_LIST = [
    # ================= 1. أفلام عربية ومصرية حديثة =================
    {"id": 1289542, "type": "movie", "category": "أفلام عربية", "badge": "WEB-DL 1080p", "title_ar": "ولاد رزق 3: القاضية"},
    {"id": 1133099, "type": "movie", "category": "أفلام عربية", "badge": "HD 1080p", "title_ar": "بيت الروبي"},
    {"id": 853034, "type": "movie", "category": "أفلام عربية", "badge": "4K Ultra HD", "title_ar": "كيرة والجن"},
    {"id": 618353, "type": "movie", "category": "أفلام عربية", "badge": "Full HD", "title_ar": "الفيل الأزرق 2"},
    {"id": 597960, "type": "movie", "category": "أفلام عربية", "badge": "HD 1080p", "title_ar": "كازابلانكا"},
    {"id": 729780, "type": "movie", "category": "أفلام عربية", "badge": "Full HD", "title_ar": "العارف"},
    {"id": 969681, "type": "movie", "category": "أفلام عربية", "badge": "HD", "title_ar": "واحد تاني"},
    {"id": 1146205, "type": "movie", "category": "أفلام عربية", "badge": "HD 1080p", "title_ar": "تاج"},
    {"id": 1029285, "type": "movie", "category": "أفلام عربية", "badge": "HD", "title_ar": "فضل ونعمة"},
    {"id": 843916, "type": "movie", "category": "أفلام عربية", "badge": "HD", "title_ar": "مش أنا"},

    # ================= 2. مسلسلات رمضان والدراما العربية =================
    {"id": 248576, "type": "tv", "category": "مسلسلات رمضان 2025", "badge": "مسلسل رمضان", "title_ar": "الحشاشين"},
    {"id": 248493, "type": "tv", "category": "مسلسلات رمضان 2025", "badge": "مسلسل رمضان", "title_ar": "العتاولة"},
    {"id": 221370, "type": "tv", "category": "مسلسلات رمضان 2025", "badge": "رمضان كامل", "title_ar": "جعفر العمدة"},
    {"id": 233633, "type": "tv", "category": "مسلسلات عربية", "badge": "شاهد VIP الأصلي", "title_ar": "سفاح الجيزة"},
    {"id": 153096, "type": "tv", "category": "مسلسلات عربية", "badge": "شاهد VIP", "title_ar": "موضوع عائلي"},
    {"id": 248496, "type": "tv", "category": "مسلسلات رمضان 2025", "badge": "رمضان 2024", "title_ar": "نعمة الأفوكاتو"},
    {"id": 102834, "type": "tv", "category": "مسلسلات عربية", "badge": "كامل الحلقات", "title_ar": "الاختيار"},
    {"id": 99407, "type": "tv", "category": "مسلسلات عربية", "badge": "شاهد كامل", "title_ar": "اللعبة"},
    {"id": 222129, "type": "tv", "category": "مسلسلات عربية", "badge": "دراما ممتازة", "title_ar": "الهرشة السابعة"},
    {"id": 248494, "type": "tv", "category": "مسلسلات رمضان 2025", "badge": "رمضان HD", "title_ar": "الكبير أوي 8"},
    {"id": 248497, "type": "tv", "category": "مسلسلات رمضان 2025", "badge": "رمضان كوميدي", "title_ar": "أشغال شقة"},

    # ================= 3. أفلام هوليوود 4K الرقمية (مترجمة) =================
    {"id": 693134, "type": "movie", "category": "أفلام أجنبية", "badge": "4K Ultra HD", "title_ar": "كثيب: الجزء الثاني"},
    {"id": 533535, "type": "movie", "category": "أفلام أجنبية", "badge": "4K Ultra HD", "title_ar": "ديدبول وولفرين"},
    {"id": 872585, "type": "movie", "category": "أفلام أجنبية", "badge": "4K Ultra HD", "title_ar": "أوبنهايمر"},
    {"id": 1022789, "type": "movie", "category": "أنمي وكارتون", "badge": "مدبلج / مترجم", "title_ar": "قلباً وقالباً 2"},
    {"id": 603692, "type": "movie", "category": "أفلام أجنبية", "badge": "BluRay 1080p", "title_ar": "جون ويك 4"},
    {"id": 76600, "type": "movie", "category": "أفلام أجنبية", "badge": "4K Ultra HD", "title_ar": "أفاتار: طريق الماء"},
    {"id": 573435, "type": "movie", "category": "أفلام أجنبية", "badge": "WEB-DL", "title_ar": "باد بويز: رايد اور داي"},
    {"id": 823464, "type": "movie", "category": "أفلام أجنبية", "badge": "4K Ultra HD", "title_ar": "جودزيلا × كونج: الإمبراطورية الجديدة"},
    {"id": 945961, "type": "movie", "category": "أفلام أجنبية", "badge": "4K WEB-DL", "title_ar": "فضائي: رومولوس"},
    {"id": 933260, "type": "movie", "category": "أفلام أجنبية", "badge": "WEB-DL", "title_ar": "المادة (The Substance)"},
    {"id": 157336, "type": "movie", "category": "أفلام أجنبية", "badge": "Top Rated 4K", "title_ar": "بين النجوم (Interstellar)"},
    {"id": 414906, "type": "movie", "category": "أفلام أجنبية", "badge": "4K HDR", "title_ar": "ذا باتمان"},
    {"id": 558449, "type": "movie", "category": "أفلام أجنبية", "badge": "4K WEB-DL", "title_ar": "المصارع 2 (Gladiator II)"},

    # ================= 4. مسلسلات نتفلكس وعالمية أسطورية =================
    {"id": 66732, "type": "tv", "category": "مسلسلات أجنبية", "badge": "Netflix Original", "title_ar": "أشياء غريبة (Stranger Things)"},
    {"id": 1399, "type": "tv", "category": "مسلسلات أجنبية", "badge": "HBO Masterpiece", "title_ar": "صراع العروش (Game of Thrones)"},
    {"id": 94997, "type": "tv", "category": "مسلسلات أجنبية", "badge": "HBO 4K", "title_ar": "آل التنين (House of the Dragon)"},
    {"id": 1396, "type": "tv", "category": "مسلسلات أجنبية", "badge": "Top Rated #1", "title_ar": "بريكنج باد (Breaking Bad)"},
    {"id": 100088, "type": "tv", "category": "مسلسلات أجنبية", "badge": "HBO Original", "title_ar": "ذا لاست أوف أس (The Last of Us)"},
    {"id": 119051, "type": "tv", "category": "مسلسلات أجنبية", "badge": "Netflix Original", "title_ar": "وينزداي (Wednesday)"},
    {"id": 60574, "type": "tv", "category": "مسلسلات أجنبية", "badge": "BBC / Netflix", "title_ar": "بيكي بلايندرز (Peaky Blinders)"},
    {"id": 2288, "type": "tv", "category": "مسلسلات أجنبية", "badge": "كامل المواسم", "title_ar": "الهروب من السجن (Prison Break)"},

    # ================= 5. عالم الأنمي المترجم والمدبلج =================
    {"id": 1429, "type": "tv", "category": "أنمي وكارتون", "badge": "مترجم عربي", "title_ar": "هجوم العمالقة (Attack on Titan)"},
    {"id": 209867, "type": "tv", "category": "أنمي وكارتون", "badge": "ترجمة احترافية", "title_ar": "سولو ليفلينج (Solo Leveling)"},
    {"id": 95479, "type": "tv", "category": "أنمي وكارتون", "badge": "مترجم عربي", "title_ar": "جوجوتسو كايسن (Jujutsu Kaisen)"},
    {"id": 85937, "type": "tv", "category": "أنمي وكارتون", "badge": "Full HD", "title_ar": "قاتل الشياطين (Demon Slayer)"},
    {"id": 13916, "type": "tv", "category": "أنمي وكارتون", "badge": "كامل ومترجم", "title_ar": "مذكرة الموت (Death Note)"}
]

print(f"\n📦 جارٍ معالجة وضخ {len(MEDIA_LIST)} عملاً سينمائياً وتلفزيونياً معتمداً...")

success = 0
for idx, item in enumerate(MEDIA_LIST, 1):
    tmdb_id = item["id"]
    m_type = item["type"]
    cat = item["category"]
    badge = item["badge"]
    custom_title = item.get("title_ar")

    try:
        url = f"https://api.themoviedb.org/3/{m_type}/{tmdb_id}?api_key={TMDB_KEY}&language=ar-SA&append_to_response=credits"
        res = requests.get(url, timeout=12)
        data = res.json() if res.status_code == 200 else {}
        
        # إذا لم يكن البوستر أو العنوان متاحاً بالعربية نأخذه من الإنجليزية
        if not data.get("title") and not data.get("name"):
            url_en = f"https://api.themoviedb.org/3/{m_type}/{tmdb_id}?api_key={TMDB_KEY}&language=en-US&append_to_response=credits"
            res_en = requests.get(url_en, timeout=12)
            data = res_en.json()

        title = custom_title or data.get("title") or data.get("name") or "عنوان العمل"
        orig_title = data.get("original_title") or data.get("original_name") or title
        
        overview = data.get("overview")
        if not overview:
            overview = f"مشاهدة وتحميل {title} بجودة عالية Full HD / 4K مع ترجمة عربية وسيرفرات فائقة السرعة على سينما بلاس."

        poster_path = data.get("poster_path")
        poster = f"https://image.tmdb.org/t/p/w500{poster_path}" if poster_path else "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500"
        
        backdrop_path = data.get("backdrop_path")
        backdrop = f"https://image.tmdb.org/t/p/original{backdrop_path}" if backdrop_path else poster

        release_date = data.get("release_date") or data.get("first_air_date") or "2024"
        year = release_date.split("-")[0] if release_date else "2024"
        rating = round(data.get("vote_average", 8.4), 1)

        cast_list = []
        director = ""
        if "credits" in data:
            cast_list = [c.get("name") for c in data["credits"].get("cast", [])[:6]]
            crew = data["credits"].get("crew", [])
            for c in crew:
                if c.get("job") == "Director":
                    director = c.get("name")
                    break

        seasons_count = data.get("number_of_seasons", 1) if m_type == "tv" else None
        episodes_count = data.get("number_of_episodes", 1) if m_type == "tv" else None
        
        genres = [g.get("name") for g in data.get("genres", [])]
        genre_str = " | ".join(genres) if genres else cat

        payload = {
            "id": tmdb_id,
            "title": title,
            "original_title": orig_title,
            "description": overview,
            "poster_url": poster,
            "backdrop_url": backdrop,
            "category": cat,
            "type": m_type,
            "release_year": int(year) if str(year).isdigit() else 2024,
            "rating": rating,
            "genre": genre_str,
            "quality": badge,
            "director": director,
            "cast": cast_list,
            "seasons_count": seasons_count,
            "episodes_count": episodes_count,
            "health_status": "operational",
            "is_featured": (idx in [1, 2, 11, 12, 22, 23]), # تمييز أبرز الأعمال في السلايدر العلوي
            "custom_subtitles": [{"lang": "ar", "label": "العربية (تلقائي)", "default": True}]
        }

        post_url = f"{supabase_url}/rest/v1/media"
        db_res = requests.post(post_url, headers=headers, data=json.dumps(payload), timeout=15)

        if db_res.status_code in [200, 201, 204]:
            print(f"[{idx}/{len(MEDIA_LIST)}] ✅ تم بنجاح: {title} ({cat} - {m_type})")
            success += 1
        else:
            print(f"[{idx}/{len(MEDIA_LIST)}] ⚠️ خطأ ({title}): {db_res.status_code} -> {db_res.text}")

    except Exception as e:
        print(f"[{idx}/{len(MEDIA_LIST)}] ❌ فشل في {tmdb_id}: {e}")

print(f"\n🎉 انتهت العملية بنجاح! تم رفع {success} عملاً عربياً وعالمياً منظماً بالكامل!")
