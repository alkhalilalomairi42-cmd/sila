-- Starter content for the daily practice: five sets per age band.
--
-- This is a first batch to make the feature usable. It was written for
-- the platform, not taken from a curriculum, and should be reviewed by a
-- teacher before the platform opens to families. New sets are added with
-- further migrations; positions continue from the last one in each band.
--
-- Options are zero-based: an answer of 0 is the first option.

insert into public.practice_sets
  (age_band, position, reading_passage, reading_question, reading_options, reading_answer,
   math_question, math_options, math_answer, math_explanation)
values
  -- ------------------------------ 13-14 ------------------------------
  ('13-14', 0,
   $t$Salim wakes up at six. He feeds the goats before school. On Fridays he helps his father at the farm.$t$,
   $t$What does Salim do before school?$t$,
   array[$t$He plays football$t$, $t$He feeds the goats$t$, $t$He goes to the market$t$], 1,
   $t$لعبة سعرها 15 ر.ع وعليها خصم 20%. كم تدفع؟$t$,
   array[$t$12 ر.ع$t$, $t$13 ر.ع$t$, $t$10 ر.ع$t$], 0,
   $t$الخصم = 15 × 0.20 = 3 ر.ع، فتدفع 15 − 3 = 12 ر.ع.$t$),

  ('13-14', 1,
   $t$Muna has a small garden. She waters the tomatoes every morning. In summer she waters them twice a day because it is very hot.$t$,
   $t$Why does Muna water the tomatoes twice a day in summer?$t$,
   array[$t$Because it is very hot$t$, $t$Because the tomatoes are new$t$, $t$Because she has more time$t$], 0,
   $t$اشتريت 3 دفاتر، سعر الواحد 0.400 ر.ع، ودفعت 2 ر.ع. كم الباقي؟$t$,
   array[$t$0.600 ر.ع$t$, $t$0.800 ر.ع$t$, $t$1.200 ر.ع$t$], 1,
   $t$ثمن الدفاتر = 3 × 0.400 = 1.200 ر.ع، والباقي = 2 − 1.200 = 0.800 ر.ع.$t$),

  ('13-14', 2,
   $t$The bus to Nizwa leaves at eight o'clock. Ali arrives at the station at half past eight. He has to wait for the next bus at ten.$t$,
   $t$Why does Ali have to wait?$t$,
   array[$t$The bus is full$t$, $t$He missed the first bus$t$, $t$The station is closed$t$], 1,
   $t$حافلة تسير بسرعة 60 كم في الساعة. كم تقطع في ساعتين ونصف؟$t$,
   array[$t$120 كم$t$, $t$150 كم$t$, $t$180 كم$t$], 1,
   $t$المسافة = السرعة × الزمن = 60 × 2.5 = 150 كم.$t$),

  ('13-14', 3,
   $t$Hamad saves one rial every week. After ten weeks he buys a football for eight rials. He keeps the rest.$t$,
   $t$How much money does Hamad keep?$t$,
   array[$t$Two rials$t$, $t$Eight rials$t$, $t$Ten rials$t$], 0,
   $t$في صفّك 30 طالباً، و40% منهم يحبون كرة القدم. كم طالباً يحبها؟$t$,
   array[$t$10 طلاب$t$, $t$12 طالباً$t$, $t$15 طالباً$t$], 1,
   $t$40% من 30 = 0.40 × 30 = 12 طالباً.$t$),

  ('13-14', 4,
   $t$Dates grow on palm trees. Farmers pick them in summer. Many families in Oman eat dates with coffee.$t$,
   $t$When do farmers pick dates?$t$,
   array[$t$In winter$t$, $t$In summer$t$, $t$In spring$t$], 1,
   $t$كيلو التمر بـ 1.500 ر.ع. كم ثمن 4 كيلو؟$t$,
   array[$t$5 ر.ع$t$, $t$6 ر.ع$t$, $t$7.500 ر.ع$t$], 1,
   $t$الثمن = 4 × 1.500 = 6 ر.ع.$t$),

  -- ------------------------------ 15-16 ------------------------------
  ('15-16', 0,
   $t$Many young Omanis now sell handmade products online. A good photo and a clear description often matter more than a low price.$t$,
   $t$According to the text, what often matters more than a low price?$t$,
   array[$t$Fast delivery$t$, $t$A famous brand$t$, $t$A good photo and a clear description$t$], 2,
   $t$مقهى صغير يبيع 40 كوباً في اليوم بربح 0.300 ر.ع للكوب. كم ربحه في 30 يوماً؟$t$,
   array[$t$120 ر.ع$t$, $t$360 ر.ع$t$, $t$400 ر.ع$t$], 1,
   $t$ربح اليوم = 40 × 0.300 = 12 ر.ع، وفي 30 يوماً = 12 × 30 = 360 ر.ع.$t$),

  ('15-16', 1,
   $t$Sleep helps the brain store what it learned during the day. Students who sleep less than six hours often remember less, even if they study longer.$t$,
   $t$What does the text say about students who sleep less than six hours?$t$,
   array[$t$They often remember less$t$, $t$They study faster$t$, $t$They need less food$t$], 0,
   $t$حلّ المعادلة: 3س + 5 = 20$t$,
   array[$t$س = 4$t$, $t$س = 5$t$, $t$س = 6$t$], 1,
   $t$3س = 20 − 5 = 15، إذن س = 15 ÷ 3 = 5.$t$),

  ('15-16', 2,
   $t$Plastic bottles can take hundreds of years to break down. Refilling one bottle every day is a small habit, but over a year it keeps hundreds of bottles out of the sea.$t$,
   $t$What is the main idea of the text?$t$,
   array[$t$Plastic is cheap to make$t$, $t$A small daily habit can make a big difference$t$, $t$The sea is far from cities$t$], 1,
   $t$هاتف سعره 120 ر.ع. ارتفع سعره 10% ثم خُفّض 10%. كم سعره الآن؟$t$,
   array[$t$120 ر.ع$t$, $t$118.800 ر.ع$t$, $t$121.200 ر.ع$t$], 1,
   $t$بعد الارتفاع: 120 × 1.10 = 132 ر.ع. بعد التخفيض: 132 × 0.90 = 118.800 ر.ع. التخفيض حُسب على السعر الأعلى، فلا يعود السعر كما كان.$t$),

  ('15-16', 3,
   $t$A good team does not need every player to be a star. It needs players who know their role and trust each other.$t$,
   $t$According to the text, what does a good team need?$t$,
   array[$t$Only star players$t$, $t$Players who know their role and trust each other$t$, $t$A bigger stadium$t$], 1,
   $t$مستطيل طوله 12 م وعرضه 5 م. كم طول قطره؟$t$,
   array[$t$13 م$t$, $t$17 م$t$, $t$60 م$t$], 0,
   $t$بنظرية فيثاغورس: القطر² = 12² + 5² = 144 + 25 = 169، إذن القطر = 13 م.$t$),

  ('15-16', 4,
   $t$Reading for twenty minutes a day does not sound like much. In one year, it adds up to more than a hundred and twenty hours.$t$,
   $t$What is the writer's point?$t$,
   array[$t$Reading is boring$t$, $t$Small amounts of time add up$t$, $t$Books are expensive$t$], 1,
   $t$متوسط درجاتك في 4 اختبارات هو 80. كم تحتاج في الاختبار الخامس ليصبح المتوسط 82؟$t$,
   array[$t$88$t$, $t$90$t$, $t$92$t$], 1,
   $t$المجموع المطلوب = 82 × 5 = 410، ومجموعك الحالي = 80 × 4 = 320، فتحتاج 410 − 320 = 90.$t$),

  -- ------------------------------ 17-19 ------------------------------
  ('17-19', 0,
   $t$Steady growth rewards patience. A small amount saved every month can grow larger than a big amount saved once, because earlier savings have more time to grow.$t$,
   $t$Why can small monthly savings grow larger?$t$,
   array[$t$Earlier savings have more time to grow$t$, $t$Banks prefer small amounts$t$, $t$Prices fall over time$t$], 0,
   $t$مشروع مبيعاته 100 ر.ع وتنمو 5% كل سنة. كم تصبح بعد سنتين؟$t$,
   array[$t$110.000 ر.ع$t$, $t$105.000 ر.ع$t$, $t$110.250 ر.ع$t$], 2,
   $t$بعد سنة: 100 × 1.05 = 105. بعد سنتين: 105 × 1.05 = 110.250 ر.ع، لأن النمو يُحسب على المبلغ الجديد.$t$),

  ('17-19', 1,
   $t$Employers often say they hire for skills, yet many interviews are decided by how clearly a candidate explains their thinking. Knowing something and communicating it are different abilities.$t$,
   $t$What does the writer suggest?$t$,
   array[$t$Skills do not matter$t$, $t$Clear communication can decide an interview$t$, $t$Interviews are unfair$t$], 1,
   $t$متجر يبيع القطعة بـ 8 ر.ع وتكلفتها 5 ر.ع، ومصاريفه الثابتة 600 ر.ع شهرياً. كم قطعة يبيع ليغطي مصاريفه؟$t$,
   array[$t$120 قطعة$t$, $t$200 قطعة$t$, $t$75 قطعة$t$], 1,
   $t$ربح القطعة = 8 − 5 = 3 ر.ع، ونقطة التعادل = 600 ÷ 3 = 200 قطعة.$t$),

  ('17-19', 2,
   $t$A correlation between two things does not prove that one causes the other. Ice cream sales and sunburn both rise in summer, but ice cream does not burn the skin.$t$,
   $t$Why does the writer mention ice cream?$t$,
   array[$t$To show that a correlation is not a cause$t$, $t$To explain how sunburn happens$t$, $t$To advertise ice cream$t$], 0,
   $t$احتمال أن تمطر غداً 0.3 وبعد غد 0.5، والحدثان مستقلان. ما احتمال أن تمطر في اليومين معاً؟$t$,
   array[$t$0.80$t$, $t$0.15$t$, $t$0.20$t$], 1,
   $t$للحدثين المستقلين نضرب الاحتمالين: 0.3 × 0.5 = 0.15.$t$),

  ('17-19', 3,
   $t$When a service is free, it is worth asking how the company earns money. Often the answer is attention: the longer you stay, the more advertisements you see.$t$,
   $t$According to the text, how do many free services earn money?$t$,
   array[$t$From the attention of their users$t$, $t$From government support$t$, $t$From selling devices$t$], 0,
   $t$قرض حسن قيمته 1,200 ر.ع يُسدَّد على 24 قسطاً متساوياً. سدّدت 9 أقساط. كم بقي عليك؟$t$,
   array[$t$750 ر.ع$t$, $t$450 ر.ع$t$, $t$700 ر.ع$t$], 0,
   $t$القسط = 1,200 ÷ 24 = 50 ر.ع. بقي 24 − 9 = 15 قسطاً، أي 15 × 50 = 750 ر.ع.$t$),

  ('17-19', 4,
   $t$Experts are not people who never make mistakes. They are people who have made many mistakes in a narrow field and learned from each one.$t$,
   $t$How does the text describe an expert?$t$,
   array[$t$Someone who never fails$t$, $t$Someone who learned from many mistakes in one field$t$, $t$Someone with many certificates$t$], 1,
   $t$ربح مشروع يُعطى بالدالة ر(س) = −س² + 40س − 300، حيث س عدد القطع المبيعة. عند أي عدد يكون الربح أكبر ما يمكن؟$t$,
   array[$t$15 قطعة$t$, $t$20 قطعة$t$, $t$40 قطعة$t$], 1,
   $t$رأس القطع المكافئ عند س = −ب ÷ (2أ) = −40 ÷ (2 × −1) = 20 قطعة.$t$);
