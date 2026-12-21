/** Names for every fixed choice in the data and the profile. */
const en = {
  levels: {
    foundation: { label: "Foundation", hint: "School material is mostly comfortable. Olympiad problems are new." },
    olympiad_novice: { label: "Olympiad novice", hint: "You solve the first one or two problems of a district paper." },
    national_contender: { label: "National contender", hint: "You place in regional rounds or reach the national final." },
    international_track: { label: "International track", hint: "You attend team camps or selection tests." },
  },
  schoolTypes: { specialized_stem: "Specialised STEM school", public_general: "Public school", private_school: "Private school", lyceum_gymnasium: "Lyceum or gymnasium", homeschool: "Homeschool" },
  support: {
    active_team: { label: "Active team", hint: "A coach and regular training" },
    teacher_only: { label: "One teacher", hint: "Someone helps, no regular club" },
    self_study: { label: "Self-study", hint: "You prepare alone" },
  },
  horizons: { "6_months": "6 months", "1_year": "1 year", multi_year: "2 years or more" },
  formats: {
    individual_open: { label: "Open to individuals", short: "Open entry" },
    school_team_nominated: { label: "Nominated by your school", short: "School nominates" },
    national_selection_only: { label: "National selection only", short: "National selection" },
    hybrid_qualifier: { label: "Open first round, then selection", short: "Open, then selection" },
  },
  categories: {
    global_flagship: { label: "Global flagship", short: "Flagship", hint: "The world final of a subject." },
    regional_major: { label: "Regional major", short: "Regional", hint: "A strong olympiad for one part of the world." },
    prestigious_invitational: { label: "Prestigious invitational", short: "Invitational", hint: "Small, hard and respected. Often by invitation." },
    feeder: { label: "Feeder", short: "Feeder", hint: "Open or low-cost contests that build the skills." },
  },
  intensity: { light: "Light", steady: "Steady", heavy: "Heavy", extreme: "Very heavy" },
  status: {
    verified: { label: "Verified", hint: "Age and team rules were read in an official source." },
    needs_review: { label: "Needs review", hint: "Some facts still have to be checked on the official site." },
    unverified_template: { label: "Unverified outline", hint: "Written from general knowledge. Check everything before you rely on it." },
  },
  buckets: {
    eligible_now: { title: "Eligible now", hint: "You fit the age, region and level, and there is a realistic way in.", empty: "Nothing fits fully yet. Start with a feeder below and raise your level." },
    feeders: { title: "Feeders and bridges", hint: "Open or low-cost contests that build the skills the big ones test.", empty: "No feeder is open to you in these subjects. Use past papers as mocks instead." },
    stretch: { title: "Stretch, next 1 to 2 years", hint: "Within reach after more age, level or school support.", empty: "Nothing is waiting here." },
    flagship: { title: "Flagship peak", hint: "The world finals for your subjects.", empty: "No flagship is recorded for these subjects." },
    closed: { title: "Closed to you, and why", hint: "Shown so you know they exist. Their past papers are still good practice.", empty: "Nothing is closed to you." },
  },
  streams: {
    theory: { label: "Theory and concepts", short: "Theory" },
    drills: { label: "Problem solving", short: "Problems" },
    mocks: { label: "Timed mocks and review", short: "Mocks" },
    admin: { label: "School and registration", short: "Registration" },
  },
  errorReasons: {
    concept_gap: { label: "Concept gap", fix: "Go back to theory. Read that section again and solve two easy problems on it." },
    misread: { label: "Misread the question", fix: "Underline what is asked, and restate it in your own words before you start." },
    slip: { label: "Slip or off-by-one", fix: "Test with small numbers. Check the first and last case every time." },
    time_pressure: { label: "Time pressure", fix: "Set a limit per problem in mocks, and decide the order before you begin." },
  },
  days: {
    mon: { label: "Monday", short: "Mon" }, tue: { label: "Tuesday", short: "Tue" }, wed: { label: "Wednesday", short: "Wed" }, thu: { label: "Thursday", short: "Thu" },
    fri: { label: "Friday", short: "Fri" }, sat: { label: "Saturday", short: "Sat" }, sun: { label: "Sunday", short: "Sun" },
  },
  dayLoads: { free: "Free", light: "Light", blocked: "Blocked" },
  modes: { in_person: "In person", online: "Online", hybrid: "Online and in person" },
  scopes: { global: "Worldwide", regional: "Regional", country: "One country" },
  regions: {
    central_asia: "Central Asia", asia_pacific: "Asia-Pacific", south_asia: "South Asia", middle_east: "Middle East", eastern_europe: "Eastern Europe",
    europe: "Europe", africa: "Africa", north_america: "North America", latin_america: "Latin America",
  },
  teamKinds: { individual: "Individual", team: "Team", mixed: "Individual and team" },
  registers: { student: "You register yourself", school: "Your school registers you", national_body: "A national body selects you" },
  windows: {
    registration: "Registration", school_round: "School round", national_rounds: "National rounds", selection: "Team selection", camp: "Training camp",
    final: "Final", invitations: "Invitations", online_rounds: "Online rounds", open_round: "Open round", qualifier: "Qualifier", results: "Results",
  },
  rounds: {
    day1: "Day 1", day2: "Day 2", theory: "Theory", practical: "Practical", experiment: "Experiment", paper: "Paper", contest: "Contest", individual: "Individual round",
    team: "Team round", essay: "Essay", written: "Written test", fieldwork: "Fieldwork", multimedia: "Multimedia test", online: "Online round", observation: "Observation",
    data: "Data analysis", mcq: "Multiple choice", oral: "Oral round",
  },
  parts: {
    proof: "Proofs", theory: "Theory", lab: "Laboratory", coding: "Programming", essay: "Essay", mcq: "Multiple choice", data: "Data analysis", observation: "Observation",
    field: "Fieldwork", research: "Research", debate: "Discussion", team: "Team task", case: "Business case", finance: "Finance", knowledge: "Knowledge",
    practical: "Practical", written: "Written", multimedia: "Multimedia", economics: "Economics", model: "Model building", short: "Short answers",
  },
  openQuestions: {
    dates: "Next dates", host: "Next host city", age_rule: "Exact age rule", team_size: "Team size", weights: "Exam weights", fees: "Fees", countries: "Which countries take part",
    uz_route: "How Uzbekistan selects its team", official_site: "Official website", entry_route: "How to enter from abroad", deadline: "Deadline", running: "Whether it still runs",
    format: "Exam format", guests: "Guest rules",
  },
  funnels: {
    national: [["School round", "Your school's own olympiad or test."], ["Regional and national rounds", "The best go on stage by stage."], ["Team selection", "Camps and selection tests pick the team."], ["International final", "The team represents the country."]],
    open: [["Register", "You or your school sign up."], ["First round", "Usually sat locally or online."], ["Final", "The best are invited on."]],
    online: [["Create an account", "Sign up on the official site."], ["Online rounds", "Solve at home within the time limit."], ["Results", "Rankings, and sometimes a final."]],
    invitation: [["National olympiad", "Do well at home first."], ["Invitation", "Your country receives places or an invitation."], ["Contest", "The selected students take part."]],
    school: [["Ask at school", "A teacher or coordinator takes it on."], ["School registers", "Your school enters you or a team."], ["Contest", "You sit the rounds."]],
  } as Record<string, [string, string][]>,
  spoken: {
    uz: "Uzbek", ru: "Russian", en: "English", kk: "Kazakh", ky: "Kyrgyz", tg: "Tajik", tr: "Turkish", de: "German", fr: "French", es: "Spanish", zh: "Chinese", ko: "Korean", ar: "Arabic", other: "Other",
  },
  linkKinds: { telegram: "Telegram", github: "GitHub", codeforces: "Codeforces", website: "Website", other: "Other" },
};
export type LabelsDict = typeof en;

const ru: LabelsDict = {
  levels: {
    foundation: { label: "База", hint: "Школьная программа даётся легко. Олимпиадные задачи — в новинку." },
    olympiad_novice: { label: "Начинающий олимпиадник", hint: "Решаете одну-две первые задачи районного этапа." },
    national_contender: { label: "Призёр страны", hint: "Занимаете места на областном этапе или выходите на заключительный." },
    international_track: { label: "Международный уровень", hint: "Ездите на сборы или отборы в сборную." },
  },
  schoolTypes: { specialized_stem: "Специализированная физмат-школа", public_general: "Обычная школа", private_school: "Частная школа", lyceum_gymnasium: "Лицей или гимназия", homeschool: "Домашнее обучение" },
  support: {
    active_team: { label: "Есть команда", hint: "Тренер и регулярные занятия" },
    teacher_only: { label: "Один учитель", hint: "Помогают, но кружка нет" },
    self_study: { label: "Сам", hint: "Готовитесь один" },
  },
  horizons: { "6_months": "6 месяцев", "1_year": "1 год", multi_year: "2 года и больше" },
  formats: {
    individual_open: { label: "Открыта для всех", short: "Свободный вход" },
    school_team_nominated: { label: "Выдвигает школа", short: "Через школу" },
    national_selection_only: { label: "Только через национальный отбор", short: "Национальный отбор" },
    hybrid_qualifier: { label: "Открытый первый тур, затем отбор", short: "Открыто, затем отбор" },
  },
  categories: {
    global_flagship: { label: "Главная мировая", short: "Главная", hint: "Мировой финал по предмету." },
    regional_major: { label: "Крупная региональная", short: "Региональная", hint: "Сильная олимпиада для части мира." },
    prestigious_invitational: { label: "Престижная по приглашению", short: "По приглашению", hint: "Небольшая, трудная, уважаемая. Часто по приглашению." },
    feeder: { label: "Ступенька", short: "Ступенька", hint: "Открытые или недорогие конкурсы, которые развивают навыки." },
  },
  intensity: { light: "Лёгкая", steady: "Умеренная", heavy: "Серьёзная", extreme: "Очень серьёзная" },
  status: {
    verified: { label: "Проверено", hint: "Правила возраста и команды прочитаны в официальном источнике." },
    needs_review: { label: "Требует проверки", hint: "Часть фактов ещё нужно проверить на официальном сайте." },
    unverified_template: { label: "Черновик", hint: "Написано по общим сведениям. Проверьте всё, прежде чем опираться." },
  },
  buckets: {
    eligible_now: { title: "Можно участвовать сейчас", hint: "Подходят возраст, регион и уровень, и есть реальный путь.", empty: "Пока ничего не подходит полностью. Начните со ступеньки ниже." },
    feeders: { title: "Ступеньки и мосты", hint: "Открытые или недорогие конкурсы, которые развивают нужные навыки.", empty: "Открытых ступенек по этим предметам нет. Решайте прошлые варианты." },
    stretch: { title: "Цели на 1–2 года", hint: "Станут доступны с возрастом, уровнем или поддержкой школы.", empty: "Здесь пока пусто." },
    flagship: { title: "Вершины", hint: "Мировые финалы по вашим предметам.", empty: "Для этих предметов вершин нет." },
    closed: { title: "Закрыто для вас и почему", hint: "Показаны, чтобы вы о них знали. Прошлые задания — хорошая тренировка.", empty: "Закрытых нет." },
  },
  streams: {
    theory: { label: "Теория и понятия", short: "Теория" },
    drills: { label: "Решение задач", short: "Задачи" },
    mocks: { label: "Пробные туры и разбор", short: "Пробники" },
    admin: { label: "Школа и регистрация", short: "Регистрация" },
  },
  errorReasons: {
    concept_gap: { label: "Пробел в теории", fix: "Вернитесь к теории: перечитайте раздел и решите две лёгкие задачи." },
    misread: { label: "Неверно прочитал условие", fix: "Подчеркните, что спрашивают, и перескажите своими словами перед решением." },
    slip: { label: "Описка или ошибка на единицу", fix: "Проверяйте на маленьких числах. Всегда смотрите первый и последний случай." },
    time_pressure: { label: "Не хватило времени", fix: "Ставьте лимит на задачу в пробниках и заранее решайте порядок." },
  },
  days: {
    mon: { label: "Понедельник", short: "Пн" }, tue: { label: "Вторник", short: "Вт" }, wed: { label: "Среда", short: "Ср" }, thu: { label: "Четверг", short: "Чт" },
    fri: { label: "Пятница", short: "Пт" }, sat: { label: "Суббота", short: "Сб" }, sun: { label: "Воскресенье", short: "Вс" },
  },
  dayLoads: { free: "Свободен", light: "Немного", blocked: "Занят" },
  modes: { in_person: "Очно", online: "Онлайн", hybrid: "Онлайн и очно" },
  scopes: { global: "Весь мир", regional: "Регион", country: "Одна страна" },
  regions: {
    central_asia: "Центральная Азия", asia_pacific: "Азиатско-Тихоокеанский регион", south_asia: "Южная Азия", middle_east: "Ближний Восток", eastern_europe: "Восточная Европа",
    europe: "Европа", africa: "Африка", north_america: "Северная Америка", latin_america: "Латинская Америка",
  },
  teamKinds: { individual: "Личная", team: "Командная", mixed: "Личная и командная" },
  registers: { student: "Регистрируетесь сами", school: "Регистрирует школа", national_body: "Отбирает национальный орган" },
  windows: {
    registration: "Регистрация", school_round: "Школьный этап", national_rounds: "Национальные этапы", selection: "Отбор в команду", camp: "Сборы",
    final: "Финал", invitations: "Приглашения", online_rounds: "Онлайн-туры", open_round: "Открытый тур", qualifier: "Отборочный тур", results: "Итоги",
  },
  rounds: {
    day1: "День 1", day2: "День 2", theory: "Теория", practical: "Практика", experiment: "Эксперимент", paper: "Письменный тур", contest: "Тур", individual: "Личный тур",
    team: "Командный тур", essay: "Эссе", written: "Письменный тест", fieldwork: "Полевой тур", multimedia: "Мультимедийный тест", online: "Онлайн-тур", observation: "Наблюдения",
    data: "Анализ данных", mcq: "Тест", oral: "Устный тур",
  },
  parts: {
    proof: "Доказательства", theory: "Теория", lab: "Лаборатория", coding: "Программирование", essay: "Эссе", mcq: "Тест", data: "Анализ данных", observation: "Наблюдения",
    field: "Полевая работа", research: "Исследование", debate: "Обсуждение", team: "Командное задание", case: "Бизнес-кейс", finance: "Финансы", knowledge: "Знания",
    practical: "Практика", written: "Письменная часть", multimedia: "Мультимедиа", economics: "Экономика", model: "Построение моделей", short: "Короткие ответы",
  },
  openQuestions: {
    dates: "Ближайшие даты", host: "Следующий город", age_rule: "Точное правило возраста", team_size: "Размер команды", weights: "Веса туров", fees: "Взносы", countries: "Какие страны участвуют",
    uz_route: "Как Узбекистан отбирает команду", official_site: "Официальный сайт", entry_route: "Как участвовать из-за рубежа", deadline: "Срок подачи", running: "Проводится ли ещё",
    format: "Формат туров", guests: "Правила для гостей",
  },
  funnels: {
    national: [["Школьный этап", "Олимпиада или тест в вашей школе."], ["Областной и республиканский этапы", "Лучшие проходят дальше по ступеням."], ["Отбор в команду", "Сборы и отборочные тесты."], ["Международный финал", "Команда представляет страну."]],
    open: [["Регистрация", "Записываетесь вы или школа."], ["Первый тур", "Обычно на месте или онлайн."], ["Финал", "Лучших приглашают дальше."]],
    online: [["Аккаунт", "Регистрация на официальном сайте."], ["Онлайн-туры", "Решаете дома в отведённое время."], ["Итоги", "Рейтинг, иногда финал."]],
    invitation: [["Национальная олимпиада", "Сначала покажите результат дома."], ["Приглашение", "Страна получает места или приглашение."], ["Олимпиада", "Участвуют отобранные ученики."]],
    school: [["Спросите в школе", "Учитель или координатор берётся за это."], ["Школа регистрирует", "Школа записывает вас или команду."], ["Олимпиада", "Вы пишете туры."]],
  },
  spoken: {
    uz: "Узбекский", ru: "Русский", en: "Английский", kk: "Казахский", ky: "Киргизский", tg: "Таджикский", tr: "Турецкий", de: "Немецкий", fr: "Французский", es: "Испанский", zh: "Китайский", ko: "Корейский", ar: "Арабский", other: "Другой",
  },
  linkKinds: { telegram: "Telegram", github: "GitHub", codeforces: "Codeforces", website: "Сайт", other: "Другое" },
};

const uz: LabelsDict = {
  levels: {
    foundation: { label: "Asos", hint: "Maktab dasturi oson. Olimpiada masalalari yangi." },
    olympiad_novice: { label: "Boshlovchi olimpiadachi", hint: "Tuman bosqichining birinchi bir-ikki masalasini yechasiz." },
    national_contender: { label: "Respublika sovrindori", hint: "Viloyat bosqichida o‘rin olasiz yoki respublika bosqichiga chiqasiz." },
    international_track: { label: "Xalqaro daraja", hint: "Terma jamoa yig‘inlari yoki saralashlarida qatnashasiz." },
  },
  schoolTypes: { specialized_stem: "Ixtisoslashgan aniq fanlar maktabi", public_general: "Oddiy maktab", private_school: "Xususiy maktab", lyceum_gymnasium: "Litsey yoki gimnaziya", homeschool: "Uyda ta’lim" },
  support: {
    active_team: { label: "Jamoa bor", hint: "Murabbiy va muntazam mashg‘ulotlar" },
    teacher_only: { label: "Bitta o‘qituvchi", hint: "Yordam beradi, lekin to‘garak yo‘q" },
    self_study: { label: "Mustaqil", hint: "Yolg‘iz tayyorlanasiz" },
  },
  horizons: { "6_months": "6 oy", "1_year": "1 yil", multi_year: "2 yil va undan ko‘p" },
  formats: {
    individual_open: { label: "Hamma uchun ochiq", short: "Ochiq kirish" },
    school_team_nominated: { label: "Maktab tavsiya qiladi", short: "Maktab orqali" },
    national_selection_only: { label: "Faqat milliy saralash orqali", short: "Milliy saralash" },
    hybrid_qualifier: { label: "Ochiq birinchi tur, keyin saralash", short: "Ochiq, keyin saralash" },
  },
  categories: {
    global_flagship: { label: "Asosiy jahon olimpiadasi", short: "Asosiy", hint: "Fan bo‘yicha jahon finali." },
    regional_major: { label: "Yirik mintaqaviy", short: "Mintaqaviy", hint: "Dunyoning bir qismi uchun kuchli olimpiada." },
    prestigious_invitational: { label: "Nufuzli, taklif bilan", short: "Taklif bilan", hint: "Kichik, qiyin va hurmatli. Ko‘pincha taklif bilan." },
    feeder: { label: "Zinapoya", short: "Zinapoya", hint: "Ko‘nikmalarni oshiradigan ochiq yoki arzon tanlovlar." },
  },
  intensity: { light: "Yengil", steady: "O‘rtacha", heavy: "Jiddiy", extreme: "Juda jiddiy" },
  status: {
    verified: { label: "Tekshirilgan", hint: "Yosh va jamoa qoidalari rasmiy manbada o‘qilgan." },
    needs_review: { label: "Tekshirish kerak", hint: "Ba’zi faktlarni rasmiy saytda tekshirish kerak." },
    unverified_template: { label: "Qoralama", hint: "Umumiy ma’lumotlardan yozilgan. Tayanishdan oldin hammasini tekshiring." },
  },
  buckets: {
    eligible_now: { title: "Hozir qatnasha olasiz", hint: "Yosh, mintaqa va daraja mos, haqiqiy yo‘l bor.", empty: "Hozircha to‘liq mos keladigani yo‘q. Pastdagi zinapoyadan boshlang." },
    feeders: { title: "Zinapoyalar va ko‘priklar", hint: "Kerakli ko‘nikmalarni oshiradigan ochiq yoki arzon tanlovlar.", empty: "Bu fanlarda ochiq zinapoya yo‘q. O‘tgan variantlarni yeching." },
    stretch: { title: "1–2 yillik maqsadlar", hint: "Yosh, daraja yoki maktab yordami bilan erishiladi.", empty: "Bu yer hozircha bo‘sh." },
    flagship: { title: "Cho‘qqilar", hint: "Fanlaringiz bo‘yicha jahon finallari.", empty: "Bu fanlar uchun cho‘qqi yo‘q." },
    closed: { title: "Siz uchun yopiq va nega", hint: "Bilib qo‘yishingiz uchun ko‘rsatilgan. O‘tgan topshiriqlari yaxshi mashq.", empty: "Yopiqlari yo‘q." },
  },
  streams: {
    theory: { label: "Nazariya va tushunchalar", short: "Nazariya" },
    drills: { label: "Masala yechish", short: "Masalalar" },
    mocks: { label: "Sinov turlari va tahlil", short: "Sinovlar" },
    admin: { label: "Maktab va ro‘yxat", short: "Ro‘yxat" },
  },
  errorReasons: {
    concept_gap: { label: "Nazariyada bo‘shliq", fix: "Nazariyaga qayting: bo‘limni qayta o‘qing va ikkita oson masala yeching." },
    misread: { label: "Shartni noto‘g‘ri o‘qidim", fix: "Nima so‘ralganini chizib qo‘ying va boshlashdan oldin o‘z so‘zlaringiz bilan ayting." },
    slip: { label: "Xato yoki bittaga adashish", fix: "Kichik sonlarda tekshiring. Har doim birinchi va oxirgi holatni ko‘ring." },
    time_pressure: { label: "Vaqt yetmadi", fix: "Sinovlarda har masalaga chegara qo‘ying va tartibni oldindan belgilang." },
  },
  days: {
    mon: { label: "Dushanba", short: "Du" }, tue: { label: "Seshanba", short: "Se" }, wed: { label: "Chorshanba", short: "Ch" }, thu: { label: "Payshanba", short: "Pa" },
    fri: { label: "Juma", short: "Ju" }, sat: { label: "Shanba", short: "Sh" }, sun: { label: "Yakshanba", short: "Ya" },
  },
  dayLoads: { free: "Bo‘sh", light: "Oz vaqt", blocked: "Band" },
  modes: { in_person: "Yuzma-yuz", online: "Onlayn", hybrid: "Onlayn va yuzma-yuz" },
  scopes: { global: "Butun dunyo", regional: "Mintaqa", country: "Bitta davlat" },
  regions: {
    central_asia: "Markaziy Osiyo", asia_pacific: "Osiyo-Tinch okeani", south_asia: "Janubiy Osiyo", middle_east: "Yaqin Sharq", eastern_europe: "Sharqiy Yevropa",
    europe: "Yevropa", africa: "Afrika", north_america: "Shimoliy Amerika", latin_america: "Lotin Amerikasi",
  },
  teamKinds: { individual: "Shaxsiy", team: "Jamoaviy", mixed: "Shaxsiy va jamoaviy" },
  registers: { student: "O‘zingiz ro‘yxatdan o‘tasiz", school: "Maktab ro‘yxatga oladi", national_body: "Milliy tashkilot tanlaydi" },
  windows: {
    registration: "Ro‘yxatdan o‘tish", school_round: "Maktab bosqichi", national_rounds: "Milliy bosqichlar", selection: "Jamoaga saralash", camp: "O‘quv yig‘ini",
    final: "Final", invitations: "Takliflar", online_rounds: "Onlayn turlar", open_round: "Ochiq tur", qualifier: "Saralash turi", results: "Natijalar",
  },
  rounds: {
    day1: "1-kun", day2: "2-kun", theory: "Nazariya", practical: "Amaliyot", experiment: "Tajriba", paper: "Yozma tur", contest: "Tur", individual: "Shaxsiy tur",
    team: "Jamoaviy tur", essay: "Esse", written: "Yozma test", fieldwork: "Dala turi", multimedia: "Multimedia testi", online: "Onlayn tur", observation: "Kuzatish",
    data: "Ma’lumot tahlili", mcq: "Test", oral: "Og‘zaki tur",
  },
  parts: {
    proof: "Isbotlar", theory: "Nazariya", lab: "Laboratoriya", coding: "Dasturlash", essay: "Esse", mcq: "Test", data: "Ma’lumot tahlili", observation: "Kuzatish",
    field: "Dala ishi", research: "Tadqiqot", debate: "Muhokama", team: "Jamoaviy topshiriq", case: "Biznes-keys", finance: "Moliya", knowledge: "Bilim",
    practical: "Amaliyot", written: "Yozma qism", multimedia: "Multimedia", economics: "Iqtisodiyot", model: "Model qurish", short: "Qisqa javoblar",
  },
  openQuestions: {
    dates: "Keyingi sanalar", host: "Keyingi mezbon shahar", age_rule: "Aniq yosh qoidasi", team_size: "Jamoa hajmi", weights: "Turlar ulushi", fees: "To‘lovlar", countries: "Qaysi davlatlar qatnashadi",
    uz_route: "O‘zbekiston jamoani qanday tanlaydi", official_site: "Rasmiy sayt", entry_route: "Chet eldan qanday qatnashish", deadline: "Muddat", running: "Hali o‘tkaziladimi",
    format: "Turlar formati", guests: "Mehmonlar qoidasi",
  },
  funnels: {
    national: [["Maktab bosqichi", "Maktabingizdagi olimpiada yoki test."], ["Viloyat va respublika bosqichlari", "Eng yaxshilar bosqichma-bosqich o‘tadi."], ["Jamoaga saralash", "Yig‘inlar va saralash testlari."], ["Xalqaro final", "Jamoa davlatni vakillik qiladi."]],
    open: [["Ro‘yxatdan o‘tish", "Siz yoki maktab yoziladi."], ["Birinchi tur", "Odatda joyida yoki onlayn."], ["Final", "Eng yaxshilar taklif qilinadi."]],
    online: [["Akkaunt", "Rasmiy saytda ro‘yxatdan o‘ting."], ["Onlayn turlar", "Uyda belgilangan vaqtda yechasiz."], ["Natijalar", "Reyting, ba’zan final."]],
    invitation: [["Milliy olimpiada", "Avval uyda natija ko‘rsating."], ["Taklif", "Davlat o‘rin yoki taklif oladi."], ["Olimpiada", "Tanlangan o‘quvchilar qatnashadi."]],
    school: [["Maktabda so‘rang", "O‘qituvchi yoki koordinator bu ishni oladi."], ["Maktab ro‘yxatga oladi", "Maktab sizni yoki jamoani yozadi."], ["Olimpiada", "Turlarni yozasiz."]],
  },
  spoken: {
    uz: "O‘zbek", ru: "Rus", en: "Ingliz", kk: "Qozoq", ky: "Qirg‘iz", tg: "Tojik", tr: "Turk", de: "Nemis", fr: "Fransuz", es: "Ispan", zh: "Xitoy", ko: "Koreys", ar: "Arab", other: "Boshqa",
  },
  linkKinds: { telegram: "Telegram", github: "GitHub", codeforces: "Codeforces", website: "Sayt", other: "Boshqa" },
};

export default { en, ru, uz };
