/**
 * Every Arabic string the interface shows, grouped by feature.
 *
 * Arabic is the platform's first language. Keeping the text here, away
 * from the components, is what will make a second language a matter of
 * adding one more file with the same shape.
 */
export const ar = {
  app: {
    name: "صِلة",
    tagline: "يومك ترتّبه أنت، وأهلك معك.",
    description: "منصة عُمانية تساعد الشباب على تنظيم يومهم، وتقرّب بينهم وبين أهلهم.",
  },

  common: {
    genericError: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    retry: "حاول مرة أخرى",
    cancel: "إلغاء",
    save: "احفظ",
    signOut: "خروج",
  },

  roles: {
    teen: "ابن / ابنة",
    parent: "وليّ أمر",
  },

  nav: {
    tasks: "مهامي",
    learn: "تعلّم",
    challenges: "التحديات",
    overview: "الرئيسية",
    family: "العائلة",
    companion: "رفيقي",
    label: "التنقل الرئيسي",
  },

  auth: {
    fields: {
      displayName: "الاسم",
      displayNamePlaceholder: "أحمد",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      passwordHint: "8 أحرف على الأقل.",
      role: "أنا",
    },
    login: {
      title: "تسجيل الدخول",
      submit: "ادخل",
      noAccount: "ليس لديك حساب؟",
      registerLink: "أنشئ حساباً",
    },
    register: {
      title: "حساب جديد",
      submit: "أنشئ الحساب",
      haveAccount: "لديك حساب؟",
      loginLink: "سجّل الدخول",
      teenNote: "ستحتاج كود العائلة من وليّ أمرك لتبدأ.",
      parentNote: "ستنشئ عائلتك ثم تشارك كودها مع أبنائك.",
    },
    checkEmail: {
      title: "تحقّق من بريدك",
      body: "أرسلنا لك رابط التفعيل. افتحه لتكمل إنشاء حسابك.",
      backToLogin: "العودة لتسجيل الدخول",
    },
    errors: {
      displayNameRequired: "اكتب اسمك.",
      displayNameTooLong: "الاسم طويل. 40 حرفاً كحدّ أقصى.",
      emailInvalid: "اكتب بريداً إلكترونياً صحيحاً.",
      passwordTooShort: "كلمة المرور قصيرة. 8 أحرف على الأقل.",
      passwordTooLong: "كلمة المرور طويلة. 72 حرفاً كحدّ أقصى.",
      roleRequired: "اختر نوع الحساب.",
      invalidCredentials: "البريد أو كلمة المرور غير صحيحة.",
      emailNotConfirmed: "حسابك غير مفعّل. أرسلنا رابط تفعيل جديداً إلى بريدك.",
      signUpFailed: "تعذّر إنشاء الحساب. تأكد من البريد وحاول مرة أخرى.",
      weakPassword: "كلمة المرور ضعيفة. اختر كلمة أقوى.",
      confirmationFailed: "رابط التفعيل غير صالح أو انتهت مدته. سجّل الدخول وسنرسل لك رابطاً جديداً.",
    },
  },

  onboarding: {
    title: (name: string) => `أهلاً ${name}`,
    create: {
      heading: "أنشئ عائلتك",
      body: "بعد الإنشاء ستحصل على كود تشاركه مع أبنائك لينضموا.",
      nameLabel: "اسم العائلة",
      namePlaceholder: "بيت العميري",
      submit: "أنشئ العائلة",
    },
    join: {
      headingTeen: "انضم إلى عائلتك",
      headingParent: "أو انضم إلى عائلة موجودة",
      bodyTeen: "اطلب كود العائلة من وليّ أمرك واكتبه هنا.",
      bodyParent: "إذا أنشأ الوليّ الآخر العائلة، اكتب كودها هنا.",
      codeLabel: "كود العائلة",
      codePlaceholder: "ABCDE-23456",
      submit: "انضم",
    },
    errors: {
      nameRequired: "اكتب اسم العائلة.",
      nameTooLong: "الاسم طويل. 60 حرفاً كحدّ أقصى.",
      codeRequired: "اكتب كود العائلة.",
      invalidCode: "الكود غير صحيح. تأكد منه مع وليّ أمرك.",
      tooManyAttempts: "محاولات كثيرة. انتظر ربع ساعة ثم حاول مرة أخرى.",
      alreadyInFamily: "أنت عضو في عائلة بالفعل.",
    },
  },

  family: {
    title: "العائلة",
    members: "أفراد العائلة",
    you: "أنت",
    invite: {
      heading: "كود العائلة",
      body: "شاركه مع أبنائك أو مع الوليّ الآخر لينضموا. لا يراه إلا أولياء الأمور.",
      rotate: "استبدل الكود",
      rotateHint: "استبدله إذا وصل إلى من لا تريد. الكود القديم يتوقف فوراً، ومن انضم يبقى.",
    },
  },

  tasks: {
    title: "مهامي",
    subtitle: "يومك ترتّبه أنت، وتعلّم إنجازه أنت.",
    progress: "إنجاز اليوم",
    progressValue: (done: number, total: number) => `${done} / ${total}`,
    empty: "لا مهام اليوم بعد. أضف أول مهمة من الأسفل.",
    complete: "أنجزتها",
    reopen: "تراجع",
    remove: "حذف",
    removeLabel: (title: string) => `حذف مهمة ${title}`,
    done: "تمّت",
    note: "وقت اللعب جزء من الخطة. لا نقاط على المهام ولا مراجعة من أحد؛ وليّ أمرك يرى يومك فقط.",
    categories: {
      study: "دراسة",
      home: "البيت",
      sport: "رياضة",
      play: "لعب وراحة",
      prayer: "صلاة",
    },
    form: {
      heading: "أضف مهمة",
      titleLabel: "المهمة",
      titlePlaceholder: "مراجعة درس الأحياء",
      categoryLabel: "النوع",
      timeLabel: "الوقت",
      submit: "أضف إلى يومي",
    },
    errors: {
      titleRequired: "اكتب اسم المهمة.",
      titleTooLong: "الاسم طويل. 60 حرفاً كحدّ أقصى.",
      categoryInvalid: "اختر نوع المهمة.",
      timeInvalid: "اختر وقت المهمة.",
    },
  },

  learn: {
    title: "تمرين اليوم",
    subtitle: "سؤال قراءة بالإنجليزية وسؤال رياضيات. إجابة واحدة لكل سؤال.",
    points: "نقاطك",
    pointsNote: (points: number) => `كل إجابة صحيحة = ${points} نقاط.`,
    reading: "الإنجليزية: قراءة",
    math: "الرياضيات: من الحياة",
    submit: "أرسل إجابتي",
    correct: (points: number) => `إجابة صحيحة. +${points} نقاط`,
    incorrect: "ليست هذه. الإجابة الصحيحة مظلّلة بالأخضر.",
    yourChoice: "اختيارك",
    rightAnswer: "الإجابة الصحيحة",
    doneToday: "أنهيت تمرين اليوم. تمرين جديد غداً.",
    noContent: "لا يوجد تمرين لفئتك اليوم. عُد غداً.",
    ageBand: {
      heading: "ما فئتك العمرية؟",
      body: "نختار مستوى التمرين حسبها. تستطيع تغييرها لاحقاً.",
      option: (band: string) => `${band} سنة`,
      submit: "ابدأ",
      change: "غيّر الفئة العمرية",
      changeNote: "التغيير يبدأ من تمرين الغد إذا بدأت تمرين اليوم.",
      save: "احفظ",
      current: (band: string) => `مستوى ${band} سنة`,
    },
    errors: {
      choiceRequired: "اختر إجابة أولاً.",
      alreadyAnswered: "أجبت عن هذا السؤال اليوم.",
      ageBandInvalid: "اختر فئتك العمرية.",
    },
  },

  challenges: {
    title: "التحديات",
    subtitle: "مشاكل حقيقية من شركات ناشئة عُمانية. حُلّها واكسب.",
    disclaimer: "هذه أمثلة توضيحية. الجوائز المالية تُسلَّم عبر وليّ أمرك خارج التطبيق.",
    deadline: (days: number) =>
      days <= 0 ? "ينتهي اليوم" : days === 1 ? "باقي يوم واحد" : `باقي ${days} يوم`,
    closed: "مغلق",
    reward: "الجائزة",
    empty: "لا توجد تحديات مفتوحة الآن. عُد قريباً.",
    submitted: {
      label: "شاركت",
      note: "عملك وصل. الشركة تراجع المشاركات وتختار. المتابعة تكون عبر وليّ أمرك.",
      yourWork: "عملك",
      edit: "عدّل الرابط",
      save: "احفظ الرابط",
      withdraw: "اسحب مشاركتي",
    },
    form: {
      heading: "شارك في التحدي",
      urlLabel: "رابط عملك",
      urlPlaceholder: "https://",
      urlHint: "رابط لتصميمك أو صفحتك أو مستندك (Figma، Drive، موقع…).",
      noteLabel: "ملاحظة (اختياري)",
      notePlaceholder: "اشرح فكرتك في سطر أو سطرين.",
      submit: "أرسل مشاركتي",
    },
    errors: {
      urlRequired: "أضف رابط عملك.",
      urlInvalid: "اكتب رابطاً صحيحاً يبدأ بـ https://",
      urlTooLong: "الرابط طويل جداً.",
      noteTooLong: "الملاحظة طويلة. 500 حرف كحدّ أقصى.",
      closed: "هذا التحدي أُغلق أو انتهت مدته.",
      alreadySubmitted: "شاركت في هذا التحدي بالفعل.",
    },
  },

  overview: {
    greeting: (name: string) => `أهلاً ${name}`,
    subtitle: "هكذا رتّب أبناؤك يومهم. تراه للاطمئنان، والتنظيم مسؤوليتهم هم.",
    noTeens: {
      heading: "لم ينضم أحد من أبنائك بعد",
      body: "شارك كود العائلة معهم ليبدؤوا.",
      action: "اعرض كود العائلة",
    },
    noTasks: "لا مهام مضافة اليوم بعد.",
    points: (total: number) => `${total} نقطة`,
    practice: {
      label: "تمرين اليوم",
      notStarted: "لم يبدأ بعد",
      result: (correct: number, answered: number) => `${correct} صحيحة من ${answered}`,
    },
    challenges: {
      label: "التحديات",
      none: "لا مشاركات",
      count: (n: number) => (n === 1 ? "مشاركة واحدة" : `${n} مشاركات`),
    },
  },

  companion: {
    title: "رفيق صِلة",
    teenIntro: "رفيقك الذكي: اسأله عن دراستك، أو كيف تبدأ حديثاً مع أهلك، أو أي شيء يشغلك. حديثك هنا خاص بك.",
    parentIntro: "رفيقك الذكي: استشره في فهم عالم ابنك المراهق ودعم تعلّمه والتواصل معه بلا صدام.",
    placeholder: "اكتب رسالتك…",
    send: "أرسل",
    thinking: "يكتب…",
    empty: "اكتب رسالتك أولاً.",
    emptyState: "ابدأ المحادثة بسؤال أو فكرة.",
    suggestionsLabel: "جرّب:",
    teenSuggestions: [
      "اشرح لي درساً في الرياضيات",
      "كيف أرتّب وقتي بين الدراسة واللعب؟",
      "صحّح لي جملة بالإنجليزية",
      "كيف أبدأ حديثاً مع أبي عن شيء يضايقني؟",
    ],
    parentSuggestions: [
      "كيف أساعد ابني على استخدام الجهاز بفائدة؟",
      "كم وقت الشاشة المناسب لطفلي؟",
      "كيف أتواصل مع ابني المراهق بلا صدام؟",
      "أفكار لنشاط عائلي بعيداً عن الشاشة",
    ],
    privacyNote: "حديثك مع الرفيق خاص بك ولا يراه أحد. إن شعرت بخطر أو ضيق، تحدّث فوراً مع شخص بالغ تثق به.",
    notConfigured: {
      heading: "الرفيق الذكي لم يُفعّل بعد",
      body: "رسالتك محفوظة. يبدأ الرفيق بالرد فور تفعيل مفتاح الذكاء الاصطناعي.",
    },
    errors: {
      empty: "اكتب رسالتك أولاً.",
      unreachable: "تعذّر الوصول إلى الرفيق الآن. رسالتك محفوظة، حاول مرة أخرى بعد قليل.",
    },
  },

  wellbeing: {
    impact: {
      title: "الأثر التراكمي",
      subtitle: "مجموع إنجاز ابنك منذ البداية.",
      points: "نقطة",
      lessons: "درس وعي",
      tasks: "مهمة منجزة",
      challenges: "مشاركة تحدٍّ",
    },
    report: {
      title: "تقرير الأسبوع",
      friday: "يصدر كل جمعة: إنجاز هذا الأسبوع مقارنةً بالأسبوع الماضي.",
      thisWeek: "هذا الأسبوع",
      lastWeek: "الأسبوع الماضي",
      metrics: {
        points: "النقاط",
        practice: "تمارين محلولة",
        correct: "إجابات صحيحة",
        tasks: "مهام مُنجزة",
        challenges: "مشاركات التحدي",
      },
      up: (d: number) => `▲ ${d} عن الأسبوع الماضي`,
      down: (d: number) => `▼ ${d} عن الأسبوع الماضي`,
      same: "مثل الأسبوع الماضي",
      empty: "لا بيانات بعد لهذا الأسبوع.",
      mineTitle: "أسبوعي",
    },
    limit: {
      title: "وقت الشاشة المتّفق عليه",
      note: "اتّفاق أسري تراه أنت وابنك. التطبيق لا يتحكّم بجهازه؛ هذا تذكيرٌ مشترك يدعم التوازن.",
      weekday: "أيام الدراسة (دقائق/يوم)",
      weekend: "العطلة (دقائق/يوم)",
      save: "احفظ الحدّ",
      forTeen: (name: string) => `حدّ ${name}`,
      unset: "لم يُحدَّد بعد",
      mineTitle: "وقت الشاشة المتّفق عليه",
      mineValue: (weekday: number, weekend: number) =>
        `${weekday} دقيقة في أيام الدراسة، و${weekend} في العطلة.`,
      mineUnset: "لم يتّفق أهلك على حدٍّ بعد.",
      minutesSuffix: "دقيقة",
    },
  },

  activities: {
    title: "نشاط عائلي مقترح",
    hint: "وقتٌ مشترك بعيداً عن الشاشة يقرّب العائلة ويوازن اليوم.",
  },

  careers: {
    title: "مسارات مهنية · رؤية ٢٠٤٠",
    subtitle: "مجالات واعدة في عُمان — اكتشف مستقبلك.",
  },

  certificates: {
    title: "شهاداتي",
    subtitle: "شهادات إنجازٍ تكسبها بتقدّمك.",
    earnedCount: (n: number) => (n === 1 ? "شهادة واحدة" : `${n} شهادات`),
    locked: "لم تُكتسب بعد",
    view: "اعرض واطبع",
    none: "لم تكسب شهادة بعد — واصل التعلّم!",
    print: {
      heading: "شهادة إنجاز",
      issuedBy: "منصة صِلة",
      awardedTo: "تُمنح هذه الشهادة إلى",
      forAchievement: "تقديراً لإنجازه:",
      note: "شهادة تقديرية من المنصة (ليست اعتماداً رسمياً).",
      printButton: "اطبع / احفظ PDF",
      notEarned: "هذه الشهادة لم تُكتسب بعد.",
      back: "عودة",
    },
  },

  children: {
    title: "أطفالي (٧–١٢)",
    intro: "سجّل أطفالك الصغار لمتابعة توازنهم الرقمي. الطفل لا يسجّل دخولاً؛ أنت من يديره.",
    reviewNote: "ميزة تجريبية قيد المراجعة التربوية والقانونية قبل تفعيلها لأطفال حقيقيين.",
    gatedError: "ميزة حسابات الأطفال غير مفعّلة بعد.",
    bands: { "7-9": "٧–٩ سنوات", "10-12": "١٠–١٢ سنة" },
    add: {
      heading: "أضف طفلاً",
      name: "اسم الطفل",
      band: "الفئة العمرية",
      submit: "أضف",
    },
    item: {
      weekday: "أيام الدراسة (دقائق/يوم)",
      weekend: "العطلة (دقائق/يوم)",
      save: "احفظ",
      edit: "تعديل",
      remove: "حذف",
    },
    empty: "لم تُضف أي طفل بعد.",
  },

  awareness: {
    title: "الوعي الرقمي",
    subtitle: "دروس قصيرة تجعل التقنية أداةً نافعة لا مجرّد لعبة.",
    needsAgeBand: "حدّد فئتك العمرية في «تمرين اليوم» لتظهر لك الدروس المناسبة.",
    answer: "أجب",
    correct: (points: number) => `أحسنت! +${points} نقطة`,
    incorrect: "لا بأس، تعلّمت شيئاً جديداً.",
    rightAnswer: "الصحيحة",
    yourChoice: "اخترت",
    chooseAnswer: "اختر إجابة.",
    done: "أنجزت هذا الدرس",
    allDone: "أنجزت كل دروس الوعي الرقمي لفئتك. أحسنت!",
    outcome: "المخرج",
  },

  values: {
    title: "القيم والهوية",
    subtitle: "دروس في الأخلاق والقيم واللغة العربية والهوية العُمانية.",
    allDone: "أنجزت كل دروس القيم والهوية لفئتك. أحسنت!",
  },

  errors: {
    title: "تعذّر عرض الصفحة",
    body: "حدث خطأ من جهتنا. حاول مرة أخرى بعد قليل.",
    notFoundTitle: "الصفحة غير موجودة",
    notFoundAction: "العودة للرئيسية",
  },
} as const;
