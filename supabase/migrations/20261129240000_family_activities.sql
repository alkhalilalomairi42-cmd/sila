-- Family co-use activities — the council's recommendation for shared,
-- off-screen time ("تعلّم ثم العب"). A small, curated set of suggestions
-- every family member can read. No personal data of any kind.

create table public.family_activities (
  id uuid primary key default gen_random_uuid(),
  position int not null unique check (position >= 0),
  title text not null,
  body text not null
);

alter table public.family_activities enable row level security;
revoke all on public.family_activities from anon, authenticated;
grant select on public.family_activities to authenticated;

create policy "Members read family activities"
  on public.family_activities for select to authenticated
  using (true);

insert into public.family_activities (position, title, body) values
(0, 'جلسة قراءة عائلية', $t$اختاروا كتاباً واقرؤوا معاً نصف ساعة، ثم تحدّثوا عمّا أعجبكم.$t$),
(1, 'مشروع بسيط باليد', $t$اصنعوا شيئاً معاً: وجبة، أو حديقة صغيرة، أو إصلاح بسيط في البيت.$t$),
(2, 'رياضة أو مشي', $t$اخرجوا للمشي أو لعبةٍ رياضية؛ الحركة توازنٌ لوقت الشاشة.$t$),
(3, 'تعلّم ثم العب', $t$اتّفقوا: ننجز مهمة تعلّمٍ أولاً، ثم نلعب معاً وقتاً محدّداً.$t$),
(4, 'حوار العشاء بلا أجهزة', $t$اجعلوا وجبةً بلا أجهزة، وليحكِ كلٌّ أفضل ما في يومه.$t$),
(5, 'اكتشاف البيئة العُمانية', $t$زوروا مكاناً قريباً (وادٍ، شاطئ، سوق) وتعلّموا عنه معاً.$t$),
(6, 'لعبة ذهنية بلا شاشة', $t$العبوا لعبة ألغاز أو ذاكرة أو كلمات معاً.$t$);
