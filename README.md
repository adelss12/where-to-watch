
<div dir="rtl" align="right">

<div align="center">

<img src="./icons/icon-192.png" width="110" alt="أين أشاهد؟">

# 🎬 أين أشاهد؟ | Where to Watch

دليلك الشخصي لمعرفة منصات مشاهدة الأفلام والمسلسلات.

![Version](https://img.shields.io/badge/Version-1.0.0-gold)
![Language](https://img.shields.io/badge/Language-Arabic-green)
![PWA](https://img.shields.io/badge/PWA-Supported-blue)

</div>

## 📖 نبذة عن المشروع

تطبيق ويب عربي يساعد المستخدم على البحث عن الأفلام
والمسلسلات ومعرفة منصات المشاهدة المتاحة حسب الدولة،
مع التركيز على المملكة العربية السعودية.

## ✨ المميزات

- البحث باللغة العربية والإنجليزية.
- عرض أغلفة الأفلام والمسلسلات.
- عرض التقييم وسنة الإنتاج والنبذة.
- معرفة منصات المشاهدة المتاحة.
- تصنيف المشاهدة إلى اشتراك وإيجار وشراء.
- حفظ الأفلام في المفضلة.
- قائمة أشاهد لاحقاً.
- حفظ سجل البحث.
- ترتيب النتائج حسب تطابق الاسم.
- واجهة عربية متجاوبة مع الجوال والكمبيوتر.
- دعم الإضافة إلى الشاشة الرئيسية كتطبيق PWA.
- إمكانية فتح الواجهة دون إنترنت بعد تخزينها.

## 📺 منصات المشاهدة

- Netflix
- Shahid
- OSN+
- Disney+
- Prime Video
- Apple TV
- STARZPLAY

تختلف المنصات المتاحة حسب الدولة والعمل وتاريخ البحث.

## 🛠️ التقنيات المستخدمة

- HTML5
- CSS3
- JavaScript
- LocalStorage
- Service Worker
- Web App Manifest
- Cloudflare Workers
- TMDB API
- JustWatch
- GitHub Pages

## 📁 هيكل المشروع

</div>

```text
where-to-watch/
├── icons/
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
├── index.html
├── style.css
├── app.js
├── manifest.json
├── sw.js
└── README.md
```

<div dir="rtl" align="right">

## 🔐 الأمان والخصوصية

- لا يتم تضمين مفتاح API في ملفات الواجهة.
- يتم حفظ مفتاح API داخل Cloudflare Secrets.
- يتم حفظ المفضلة وسجل البحث محلياً على الجهاز.
- لا يتطلب التطبيق إنشاء حساب للمستخدم.

## 🌐 تشغيل المشروع محلياً

</div>

```powershell
cd C:\where-to-watch
npx http-server -p 8080 -c-1
```

<div dir="rtl" align="right">

ثم افتح الرابط:

http://localhost:8080

## 📱 التثبيت على الآيفون

بعد نشر الموقع:

1. افتح الموقع باستخدام Safari.
2. اضغط على زر المشاركة.
3. اختر إضافة إلى الشاشة الرئيسية.
4. اضغط إضافة.

## ⚠️ ملاحظات

- البحث وتحديث منصات المشاهدة يتطلبان الإنترنت.
- قد تتغير بيانات توفر الأفلام حسب الدولة والوقت.
- عدم ظهور منصة لا يعني بالضرورة عدم توفر العمل.
- التطبيق دليل للمشاهدة وليس منصة لبث الأفلام.
- البيانات المحفوظة محلياً لا تتزامن بين الأجهزة.

## 📚 مصادر البيانات

- [TMDB](https://www.themoviedb.org/)
- [JustWatch](https://www.justwatch.com/)
- [Cloudflare](https://www.cloudflare.com/)

This product uses the TMDB API but is not endorsed
or certified by TMDB.

Watch provider data is powered by JustWatch.

---

<div align="center">

🎬 أين أشاهد؟ — Where to Watch

2026 | الإصدار 1.0.0

مشروع شخصي غير تجاري

</div>

</div>
