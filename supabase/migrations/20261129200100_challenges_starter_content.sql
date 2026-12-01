-- Starter challenges, for development and demos.
--
-- These are illustrative examples, not real company briefs. Deadlines are
-- set relative to when this migration runs, so the content stays usable
-- while developing. Real challenges would be entered through an admin or
-- company tool, which does not exist yet.

insert into public.challenges
  (company_name, company_sector, title, brief, reward_label, reward_points, deadline, status)
values
  ('زيت عُمان', 'منتجات غذائية',
   'تصميم غلاف لزيت الزيتون',
   'نحتاج تصميم غلاف جديد لزيت الزيتون العُماني يعكس الهوية المحلية بأسلوب عصري. أرسل تصميمك كصورة أو رابط Figma.',
   '15 ر.ع + 50 نقطة', 50,
   (now() at time zone 'Asia/Muscat')::date + 14, 'open'),

  ('تقني', 'خدمات تقنية',
   'صفحة هبوط لتطبيق جديد',
   'ابنِ صفحة هبوط بسيطة تشرح فكرة تطبيقنا في خمس ثوانٍ. أرسل رابط الصفحة أو رابط التصميم.',
   '25 ر.ع + 80 نقطة', 80,
   (now() at time zone 'Asia/Muscat')::date + 21, 'open'),

  ('مذاق', 'مطاعم',
   'فكرة حملة على وسائل التواصل',
   'اقترح فكرة حملة قصيرة تعرّف الشباب بمطعمنا الجديد. اكتب الفكرة في مستند وأرسل رابطه.',
   '20 ر.ع + 60 نقطة', 60,
   (now() at time zone 'Asia/Muscat')::date + 10, 'open'),

  ('خطوة', 'تعليم',
   'شعار لمبادرة شبابية',
   'صمّم شعاراً بسيطاً لمبادرة تعليمية تستهدف طلاب المدارس. أرسل التصميم بصيغة صورة أو رابط.',
   'شهادة + 40 نقطة', 40,
   (now() at time zone 'Asia/Muscat')::date - 2, 'closed');
