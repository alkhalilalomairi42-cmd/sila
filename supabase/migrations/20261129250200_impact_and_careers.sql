-- Cumulative impact summary (the council's "measure the impact" request)
-- and career-pathway content tied to Oman Vision 2040.

-- ---------------------------------------------------------------------
-- Impact summary — cumulative totals per visible teen, all-time.
-- ---------------------------------------------------------------------

create function public.impact_summary()
returns table (
  teen_id uuid,
  display_name text,
  total_points int,
  total_lessons int,
  total_tasks int,
  total_challenges int
)
language sql
stable
security invoker
set search_path = ''
as $$
  with teens as (
    select id, display_name
    from public.profiles
    where role = 'teen'
      and (id = (select auth.uid()) or private.is_parent_of(id))
  )
  select
    t.id,
    t.display_name,
    coalesce((select sum(amount)::int from public.point_events e where e.teen_id = t.id), 0),
    (select count(*)::int from public.digital_lesson_completions c where c.teen_id = t.id),
    (select count(*)::int from public.tasks k where k.teen_id = t.id and k.completed_at is not null),
    (select count(*)::int from public.challenge_submissions s where s.teen_id = t.id)
  from teens t;
$$;

revoke all on function public.impact_summary() from public, anon;
grant execute on function public.impact_summary() to authenticated;

-- ---------------------------------------------------------------------
-- Career pathways (Vision 2040 sectors) — readable by every member.
-- ---------------------------------------------------------------------

create table public.career_paths (
  id uuid primary key default gen_random_uuid(),
  position int not null unique check (position >= 0),
  sector text not null,
  title text not null,
  body text not null
);

alter table public.career_paths enable row level security;
revoke all on public.career_paths from anon, authenticated;
grant select on public.career_paths to authenticated;

create policy "Members read career paths"
  on public.career_paths for select to authenticated
  using (true);

insert into public.career_paths (position, sector, title, body) values
(0, 'التقنية', 'البرمجة والذكاء الاصطناعي', $t$مجال واعد في عُمان: تطوير البرمجيات، البيانات، والذكاء الاصطناعي. ابدأ بتعلّم البرمجة ومهارات التفكير المنطقي.$t$),
(1, 'الطاقة', 'الطاقة المتجددة', $t$الشمس والرياح والهيدروجين الأخضر من ركائز مستقبل عُمان. تخصّصات الهندسة والبيئة تفتح فرصاً كبيرة.$t$),
(2, 'السياحة', 'السياحة والضيافة', $t$تراث عُمان وطبيعتها كنزٌ سياحي. مهارات اللغات والتواصل وإدارة الضيافة مطلوبة ومتنامية.$t$),
(3, 'اللوجستيات', 'الموانئ والنقل', $t$موقع عُمان الاستراتيجي يجعل الموانئ واللوجستيات قطاعاً حيوياً. إدارة سلاسل الإمداد مجالٌ مهم.$t$),
(4, 'الغذاء', 'الزراعة والأسماك', $t$الأمن الغذائي أولوية وطنية. التقنيات الحديثة في الزراعة والثروة السمكية تصنع فرصاً مبتكرة.$t$),
(5, 'ريادة الأعمال', 'بناء مشروعك', $t$عُمان تدعم رواد الأعمال الشباب. تعلّم كيف تحوّل فكرةً إلى مشروع، وجرّب ذلك في تحدّيات المنصة.$t$);
