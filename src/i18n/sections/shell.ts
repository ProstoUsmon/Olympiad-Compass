const en = {
  demoBanner: (name: string, age: number) => `You are looking at a sample profile: ${name}, age ${age}.`,
  backToMine: "Back to my profile",
  closeSample: "Close the sample",
  footer: "Olympiad Compass is independent and is not linked to any olympiad. Your profile stays in this browser unless you choose to share it in the community.",
  checked: "See what has been checked",
  more: "More",
  sidebar: "Sidebar",
  logos: "Logos were copied from each organiser's own website and belong to their owners. Where there was no clear logo, a drawn emblem is shown.",
};
export type ShellDict = typeof en;
const ru: ShellDict = {
  demoBanner: (name: string, age: number) => `Вы смотрите пример профиля: ${name}, ${age} лет.`,
  backToMine: "Вернуться к своему профилю",
  closeSample: "Закрыть пример",
  footer: "Olympiad Compass — независимый проект, не связанный с олимпиадами. Профиль хранится в этом браузере, пока вы сами не поделитесь им в сообществе.",
  checked: "Что проверено",
  more: "Ещё",
  sidebar: "Боковая панель",
  logos: "Логотипы взяты с сайтов самих организаторов и принадлежат им. Где понятного логотипа нет, показана нарисованная эмблема.",
};
const uz: ShellDict = {
  demoBanner: (name: string, age: number) => `Siz namunaviy profilni ko‘ryapsiz: ${name}, ${age} yosh.`,
  backToMine: "O‘z profilimga qaytish",
  closeSample: "Namunani yopish",
  footer: "Olympiad Compass mustaqil loyiha va hech qaysi olimpiadaga bog‘liq emas. Profilingiz hamjamiyatda o‘zingiz ulashmaguningizcha shu brauzerda qoladi.",
  checked: "Nima tekshirilgan",
  more: "Yana",
  sidebar: "Yon panel",
  logos: "Logotiplar tashkilotchilarning o‘z saytlaridan olingan va ularga tegishli. Aniq logotip bo‘lmagan joyda chizilgan emblema ko‘rsatiladi.",
};
export default { en, ru, uz };
