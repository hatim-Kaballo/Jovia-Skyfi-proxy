# JOVIA SAT — SkyFi Proxy + Portal

هذا المستودع يوفّر:
- **خادم Node.js (Express)** يعمل كوكيل آمن لـ SkyFi Platform API.
- **واجهة HTML بسيطة** يمكن رفعها على GoDaddy أو أي استضافة ثابتة.

## تشغيل محليًا
```bash
npm install
cp .env.example .env
# ضع مفتاحك في SKYFI_API_KEY
npm run dev
```

افتح: http://localhost:8080/health
ويمكنك استهلاك الواجهات:
- GET `/api/skyfi/ping`
- GET `/api/skyfi/whoami`
- POST `/api/skyfi/archives`

## نشر على Render
- أنشئ خدمة Web جديدة، واربط هذا المجلد.
- أضف متغيّر بيئي `SKYFI_API_KEY` بقيمة المفتاح (سري).
- أضف `ALLOWED_ORIGINS` بقائمة الدومينات المسموحة (مثل https://portal.joviasat.co.uk).
- صحّة الخدمة: `/health`.

## نشر على Vercel
- vercel.json بسيط؛ أنشئ مشروع Node واستخدم متغيّرات Environment.
- أضف SKYFI_API_KEY و ALLOWED_ORIGINS.
- تأكد أن خطة Vercel تسمح بالاتصالات الخارجية.

## ربط GoDaddy
1) أضف CNAME للدومين الفرعي `portal.joviasat.co.uk` يشير إلى مضيف الاستضافة (مثلاً onrender.com).
2) ارفع `portal.html` إلى موقعك أو صفحة مخصصة عبر Embed HTML.
3) عدّل خانة API في أعلى الصفحة لتشير إلى رابط خادمك.
4) اختبر الأزرار Ping/WhoAmI ثم إجراء بحث Archives.

## أمان
- لا تضع المفتاح داخل الواجهة الأمامية.
- غيّر المفتاح في SkyFi إذا تسرّب.
- فعّل HTTPS دائمًا.
