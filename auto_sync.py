import requests
import json
import time

print("🚀 تشغيل محرك السحب الآلي التلقائي من TMDB إلى سينما بلاس...")

SUPABASE_URL = "https://pcgwfnevqoowerjeyhgk.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjZ3dmbmV2cW9vd2VyamV5aGdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5NjM0NTcsImV4cCI6MjExMDUzOTQ1N30.nC0Ok2zqXNDZoBUe47kaQGPCTp7i28wYMMBdtFO33Xo"
TMDB_KEY = "204ce203e280acdfec221ea09ea5e763"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates"
}

# خطط الاكتشاف الآلية (بدون كتابة أي فيلم يدوياً)
PLANS = [
    {
        "name": "الأفلام العربية والمصرية الرائجة",
        "category": "أفلام عربية",
        "type": "movie",
        "url": f"https://api.themoviedb.org/3/discover/movie?api_key={TMDB_KEY}&language=ar-SA&with_original_language=ar&sort_by=popularity.desc&page=1"
    },
    {
        "name": "مسلسلات رمضان والدراما العربية",
        "category": "مسلسلات رمضان 2025",
        "type": "tv",
        "url": f"https://api.themoviedb.org/3/discover/tv?api_key={TMDB_KEY}&language=ar-SA&with_original_language=ar&sort_by=popularity.desc&page=1"
    },
    {
        "name": "أفلام هوليوود والعالمية 4K",
        "category": "أفلام أجنبية",
        "type": "movie",
        "url": f"https://api.themoviedb.org/3/movie/popular?api_key={TMDB_KEY}&language=ar-SA&page=1"
    },
    {
        "name": "مسلسلات نتفلكس والعالمية",
        "category": "مسلسلات أجنبية",
        "type": "tv",
        "url": f"https://api.themoviedb.org/3/tv/popular?api_key={TMDB_KEY}&language=ar-SA&page=1"
    },
    {
        "name": "عالم الأنمي والكارتون",
        "category": "أنمي وكارتون",
        "type": "tv",
        "url": f"https://api.themoviedb.org/3/discover/tv?api_key={TMDB_KEY}&language=ar-SA&with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=1"
    }
]

total_count = 0

for plan in PLANS:
    print(f"\n📡 جارٍ البحث التلقائي عن: [{plan['name']}]...")
    try:
        res = requests.get(plan["url"], timeout=15)
        if res.status_code != 200:
            print(f"⚠️ فشل الاتصال بـ TMDB ({res.status_code})")
            continue

        items = res.json().get("results", [])[:8] # جلب أفضل 8 من كل قسم آلياً
        
        for item in items:
            media_id = item.get("id")
            m_type = plan["type"]
            cat = plan["category"]

            # جلب التفاصيل الكاملة بالعربية
            det_url = f"https://api.themoviedb.org/3/{m_type}/{media_id}?api_key={TMDB_KEY}&language=ar-SA"
            det_res = requests.get(det_url, timeout=10)
            data = det_res.json() if det_res.status_code == 200 else item

            # إذا لم يتوفر بوستر نتجاوز العمل
            poster_path = data.get("poster_path")
            if not poster_path:
                continue

            title = data.get("title") or data.get("name") or "عنوان غير متوفر"
            orig_title = data.get("original_title") or data.get("original_name") or title
            
            poster = f"https://image.tmdb.org/t/p/w500{poster_path}"
            backdrop = f"https://image.tmdb.org/t/p/original{data.get('backdrop_path')}" if data.get("backdrop_path") else poster

            release_date = data.get("release_date") or data.get("first_air_date") or "2024"
            year = release_date.split("-")[0] if release_date else "2024"
            rating = round(data.get("vote_average", 8.0), 1)

            genres = [g.get("name") for g in data.get("genres", [])]
            genre_str = " | ".join(genres) if genres else cat

            overview = data.get("overview")
            if not overview:
                overview = f"مشاهدة وتحميل {title} بجودة عالية Full HD / 4K مع ترجمة عربية كاملة وسيرفرات فائقة السرعة على سينما بلاس."

            payload = {
                "id": media_id,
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
                "quality": "4K Ultra HD" if rating >= 8.2 else "Full HD",
                "seasons_count": data.get("number_of_seasons", 1) if m_type == "tv" else None,
                "episodes_count": data.get("number_of_episodes", 1) if m_type == "tv" else None,
                "health_status": "operational",
                "is_featured": (rating >= 8.5),
                "custom_subtitles": [{"lang": "ar", "label": "العربية (تلقائي)", "default": True}]
            }

            post_url = f"{SUPABASE_URL}/rest/v1/media"
            db_res = requests.post(post_url, headers=headers, data=json.dumps(payload), timeout=10)

            if db_res.status_code in [200, 201, 204]:
                print(f"  ✅ تم بنجاح: {title} ({cat} - {year})")
                total_count += 1
            else:
                print(f"  ⚠️ خطأ في ({title}): {db_res.status_code} -> {db_res.text}")

            time.sleep(0.2) # تجنب تجاوز حدود الـ API

    except Exception as e:
        print(f"❌ خطأ: {e}")

print(f"\n🎉 انتهت العملية بنجاح! تم سحب وإضافة {total_count} عملاً تلقائياً بالكامل إلى قاعدة البيانات.")
