/** Words used everywhere: navigation, buttons, states. */
const en = {
  app: {
    name: "Olympiad Compass",
    tagline: "Find the olympiads you can really enter, and a plan to get there.",
    disclaimer: "Rules and dates change every year. Confirm them on the official site before you register, travel or pay.",
    skip: "Skip to content",
    loading: "Loading…",
    saveFailed: "Your browser is not saving. Changes last until you close this tab. Download a backup to keep them.",
    evidenceEnglish: "Sources and checked claims are kept in English, exactly as they were read.",
  },
  nav: {
    home: "Home", explore: "Explore", plan: "My plan", compare: "Compare", community: "Community", profile: "Profile", audit: "Sources", onboarding: "Set up",
    menu: "Menu", closeMenu: "Close menu", collapse: "Collapse sidebar", expand: "Expand sidebar", main: "Main",
    language: "Language", theme: "Theme", light: "Light", dark: "Dark", system: "Auto",
    signedOut: "No profile yet", setUp: "Build my profile", complete: (n: number) => `Profile ${n}% complete`,
  },
  common: {
    save: "Save", saved: "Saved", cancel: "Cancel", delete: "Delete", edit: "Edit", add: "Add", remove: "Remove", back: "Back", next: "Next", done: "Done",
    open: "Open", close: "Close", search: "Search", clear: "Clear", copy: "Copy", copied: "Copied", optional: "optional", more: "Show more", less: "Show less",
    details: "Details", officialSite: "Official website", noOfficialSite: "No confirmed official site",
    addTarget: "Add to my plan", removeTarget: "Remove from plan", inPlan: "In my plan",
    addCompare: "Compare", inCompare: "In comparison", compareFull: "You can compare up to 3",
    unknown: "Not confirmed", none: "None", any: "Any", all: "All", sample: "Sample",
    checkedOn: (date: string) => `checked ${date}`, source: "Source", sources: "Sources",
    year: "year", years: "years", grade: "grade", age: "age", ageN: (n: number) => `age ${n}`, gradeN: (n: number) => `grade ${n}`,
    perWeek: "per week", hoursRange: (a: number, b: number) => `${a} to ${b} h a week`,
    tryAgain: "Try again", reset: "Reset", download: "Download", print: "Print", upload: "Upload",
    learnMore: "Learn more", seeAll: "See all", new: "New",
  },
  toast: {
    added: (name: string) => `${name} added to your plan`,
    removed: (name: string) => `${name} removed from your plan`,
    compareAdded: (name: string) => `${name} added to comparison`,
    saved: "Saved",
    downloaded: (file: string) => `Downloaded ${file}`,
    failed: "That did not work. Try again.",
  },
  notFound: { title: "This page is not on the map", body: "The link may be old, or the olympiad was renamed.", home: "See all olympiads" },
};
export type CoreDict = typeof en;

const ru: CoreDict = {
  app: {
    name: "Olympiad Compass",
    tagline: "Найдите олимпиады, в которые вы действительно можете попасть, и план, как туда дойти.",
    disclaimer: "Правила и даты меняются каждый год. Проверяйте их на официальном сайте, прежде чем регистрироваться, ехать или платить.",
    skip: "Перейти к содержимому",
    loading: "Загрузка…",
    saveFailed: "Браузер не сохраняет данные. Изменения пропадут, когда вы закроете вкладку. Скачайте резервную копию.",
    evidenceEnglish: "Источники и проверенные утверждения хранятся на английском — в том виде, в каком их прочитали.",
  },
  nav: {
    home: "Главная", explore: "Олимпиады", plan: "Мой план", compare: "Сравнение", community: "Сообщество", profile: "Профиль", audit: "Источники", onboarding: "Настройка",
    menu: "Меню", closeMenu: "Закрыть меню", collapse: "Свернуть панель", expand: "Развернуть панель", main: "Основное",
    language: "Язык", theme: "Тема", light: "Светлая", dark: "Тёмная", system: "Авто",
    signedOut: "Профиля пока нет", setUp: "Создать профиль", complete: (n: number) => `Профиль заполнен на ${n}%`,
  },
  common: {
    save: "Сохранить", saved: "Сохранено", cancel: "Отмена", delete: "Удалить", edit: "Изменить", add: "Добавить", remove: "Убрать", back: "Назад", next: "Далее", done: "Готово",
    open: "Открыть", close: "Закрыть", search: "Поиск", clear: "Очистить", copy: "Копировать", copied: "Скопировано", optional: "необязательно", more: "Показать ещё", less: "Свернуть",
    details: "Подробнее", officialSite: "Официальный сайт", noOfficialSite: "Официальный сайт не подтверждён",
    addTarget: "Добавить в план", removeTarget: "Убрать из плана", inPlan: "В моём плане",
    addCompare: "Сравнить", inCompare: "В сравнении", compareFull: "Можно сравнить до трёх",
    unknown: "Не подтверждено", none: "Нет", any: "Любой", all: "Все", sample: "Пример",
    checkedOn: (date: string) => `проверено ${date}`, source: "Источник", sources: "Источники",
    year: "год", years: "лет", grade: "класс", age: "возраст", ageN: (n: number) => `${n} лет`, gradeN: (n: number) => `${n} класс`,
    perWeek: "в неделю", hoursRange: (a: number, b: number) => `${a}–${b} ч в неделю`,
    tryAgain: "Попробовать снова", reset: "Сбросить", download: "Скачать", print: "Печать", upload: "Загрузить",
    learnMore: "Подробнее", seeAll: "Смотреть все", new: "Новое",
  },
  toast: {
    added: (name: string) => `${name} добавлена в план`,
    removed: (name: string) => `${name} убрана из плана`,
    compareAdded: (name: string) => `${name} добавлена в сравнение`,
    saved: "Сохранено",
    downloaded: (file: string) => `Скачан файл ${file}`,
    failed: "Не получилось. Попробуйте ещё раз.",
  },
  notFound: { title: "Этой страницы нет на карте", body: "Ссылка могла устареть, или олимпиаду переименовали.", home: "Все олимпиады" },
};

const uz: CoreDict = {
  app: {
    name: "Olympiad Compass",
    tagline: "Haqiqatan qatnasha oladigan olimpiadalaringizni va u yerga yetish rejasini toping.",
    disclaimer: "Qoidalar va sanalar har yili o‘zgaradi. Ro‘yxatdan o‘tish, safar yoki to‘lovdan oldin rasmiy saytda tekshiring.",
    skip: "Asosiy qismga o‘tish",
    loading: "Yuklanmoqda…",
    saveFailed: "Brauzer ma’lumotlarni saqlamayapti. O‘zgarishlar oyna yopilguncha saqlanadi. Zaxira nusxasini yuklab oling.",
    evidenceEnglish: "Manbalar va tekshirilgan da’volar qanday o‘qilgan bo‘lsa, ingliz tilida saqlanadi.",
  },
  nav: {
    home: "Bosh sahifa", explore: "Olimpiadalar", plan: "Mening rejam", compare: "Taqqoslash", community: "Hamjamiyat", profile: "Profil", audit: "Manbalar", onboarding: "Sozlash",
    menu: "Menyu", closeMenu: "Menyuni yopish", collapse: "Panelni yig‘ish", expand: "Panelni ochish", main: "Asosiy",
    language: "Til", theme: "Mavzu", light: "Yorug‘", dark: "Qorong‘i", system: "Avto",
    signedOut: "Hali profil yo‘q", setUp: "Profil yaratish", complete: (n: number) => `Profil ${n}% to‘ldirilgan`,
  },
  common: {
    save: "Saqlash", saved: "Saqlandi", cancel: "Bekor qilish", delete: "O‘chirish", edit: "Tahrirlash", add: "Qo‘shish", remove: "Olib tashlash", back: "Orqaga", next: "Keyingi", done: "Tayyor",
    open: "Ochish", close: "Yopish", search: "Qidiruv", clear: "Tozalash", copy: "Nusxalash", copied: "Nusxalandi", optional: "ixtiyoriy", more: "Ko‘proq", less: "Kamroq",
    details: "Batafsil", officialSite: "Rasmiy sayt", noOfficialSite: "Rasmiy sayt tasdiqlanmagan",
    addTarget: "Rejaga qo‘shish", removeTarget: "Rejadan olib tashlash", inPlan: "Rejamda",
    addCompare: "Taqqoslash", inCompare: "Taqqoslashda", compareFull: "Uchtagacha taqqoslash mumkin",
    unknown: "Tasdiqlanmagan", none: "Yo‘q", any: "Istalgan", all: "Hammasi", sample: "Namuna",
    checkedOn: (date: string) => `${date} da tekshirilgan`, source: "Manba", sources: "Manbalar",
    year: "yil", years: "yil", grade: "sinf", age: "yosh", ageN: (n: number) => `${n} yosh`, gradeN: (n: number) => `${n}-sinf`,
    perWeek: "haftasiga", hoursRange: (a: number, b: number) => `haftasiga ${a}–${b} soat`,
    tryAgain: "Qayta urinish", reset: "Tiklash", download: "Yuklab olish", print: "Chop etish", upload: "Yuklash",
    learnMore: "Batafsil", seeAll: "Hammasini ko‘rish", new: "Yangi",
  },
  toast: {
    added: (name: string) => `${name} rejaga qo‘shildi`,
    removed: (name: string) => `${name} rejadan olib tashlandi`,
    compareAdded: (name: string) => `${name} taqqoslashga qo‘shildi`,
    saved: "Saqlandi",
    downloaded: (file: string) => `${file} yuklab olindi`,
    failed: "Bo‘lmadi. Qayta urinib ko‘ring.",
  },
  notFound: { title: "Bu sahifa xaritada yo‘q", body: "Havola eskirgan yoki olimpiada nomi o‘zgargan bo‘lishi mumkin.", home: "Barcha olimpiadalar" },
};

export default { en, ru, uz };
