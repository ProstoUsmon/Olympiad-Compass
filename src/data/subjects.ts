import type { SubjectId } from "@/lib/types";
import { L, type T } from "@/i18n/core";

export interface Topic {
  id: string;
  title: T;
  /** 1 = foundations, 2 = olympiad core, 3 = contest depth. */
  stage: 1 | 2 | 3;
}

export interface Subject {
  id: SubjectId;
  name: T;
  short: T;
  oneLine: T;
  /** Hue used for the subject's emblem and chips. */
  hue: number;
  topics: Topic[];
}

type Row = [string, string, string];
const topics = (prefix: string, stages: [Row[], Row[], Row[]]): Topic[] =>
  stages.flatMap((rows, i) => rows.map(([en, ru, uz], n) => ({ id: `${prefix}-${i + 1}-${n + 1}`, title: L(en, ru, uz), stage: (i + 1) as Topic["stage"] })));

/** In the order they sit around the compass. */
export const SUBJECTS: Subject[] = [
  {
    id: "mathematics", hue: 330,
    name: L("Mathematics", "Математика", "Matematika"), short: L("Maths", "Математика", "Matematika"),
    oneLine: L("Proofs in algebra, combinatorics, geometry and number theory.", "Доказательства в алгебре, комбинаторике, геометрии и теории чисел.", "Algebra, kombinatorika, geometriya va sonlar nazariyasida isbotlar."),
    topics: topics("math", [
      [["Writing a clear proof", "Как писать ясное доказательство", "Aniq isbot yozish"], ["Divisibility, primes and remainders", "Делимость, простые числа и остатки", "Bo‘linish, tub sonlar va qoldiqlar"], ["Triangles, circles and angle chasing", "Треугольники, окружности и счёт углов", "Uchburchaklar, aylanalar va burchak hisobi"], ["Counting without listing", "Подсчёт без перебора", "Sanab chiqmasdan hisoblash"]],
      [["Modular arithmetic", "Арифметика остатков", "Modulli arifmetika"], ["Inequalities: AM-GM and Cauchy-Schwarz", "Неравенства: о средних и Коши–Буняковского", "Tengsizliklar: o‘rta qiymatlar va Koshi–Bunyakovskiy"], ["Invariants and the pigeonhole principle", "Инварианты и принцип Дирихле", "Invariantlar va Dirixle prinsipi"], ["Power of a point and similar triangles", "Степень точки и подобные треугольники", "Nuqta darajasi va o‘xshash uchburchaklar"]],
      [["Functional equations", "Функциональные уравнения", "Funksional tenglamalar"], ["Graphs and extremal arguments", "Графы и принцип крайнего", "Graflar va ekstremal prinsip"], ["Inversion and radical axes", "Инверсия и радикальные оси", "Inversiya va radikal o‘qlar"], ["Orders, primitive roots and Diophantine equations", "Порядки, первообразные корни и диофантовы уравнения", "Tartiblar, boshlang‘ich ildizlar va diofant tenglamalari"]],
    ]),
  },
  {
    id: "physics", hue: 210,
    name: L("Physics", "Физика", "Fizika"), short: L("Physics", "Физика", "Fizika"),
    oneLine: L("Theory problems and real measurements.", "Теоретические задачи и реальные измерения.", "Nazariy masalalar va haqiqiy o‘lchovlar."),
    topics: topics("phys", [
      [["Motion and Newton's laws", "Движение и законы Ньютона", "Harakat va Nyuton qonunlari"], ["Energy and momentum", "Энергия и импульс", "Energiya va impuls"], ["Simple circuits", "Простые цепи", "Oddiy zanjirlar"], ["Units, estimates and error bars", "Единицы, оценки и погрешности", "Birliklar, baholash va xatoliklar"]],
      [["Rotation and oscillations", "Вращение и колебания", "Aylanish va tebranishlar"], ["Electric and magnetic fields", "Электрическое и магнитное поля", "Elektr va magnit maydonlari"], ["Thermodynamics", "Термодинамика", "Termodinamika"], ["Basic calculus for physics", "Матанализ для физики", "Fizika uchun matematik analiz"]],
      [["Waves and optics", "Волны и оптика", "To‘lqinlar va optika"], ["Relativity and quantum ideas", "Относительность и квантовые идеи", "Nisbiylik va kvant g‘oyalari"], ["Small oscillations and perturbation", "Малые колебания и возмущения", "Kichik tebranishlar va g‘alayonlar"], ["Full laboratory report with uncertainty", "Полный лабораторный отчёт с погрешностями", "Xatoliklar bilan to‘liq laboratoriya hisoboti"]],
    ]),
  },
  {
    id: "chemistry", hue: 150,
    name: L("Chemistry", "Химия", "Kimyo"), short: L("Chemistry", "Химия", "Kimyo"),
    oneLine: L("Structure, reactions and careful laboratory work.", "Строение, реакции и аккуратная лабораторная работа.", "Tuzilish, reaksiyalar va puxta laboratoriya ishi."),
    topics: topics("chem", [
      [["Moles and stoichiometry", "Моли и стехиометрия", "Mol va stexiometriya"], ["Atomic structure and bonding", "Строение атома и химическая связь", "Atom tuzilishi va kimyoviy bog‘"], ["Acids, bases and salts", "Кислоты, основания и соли", "Kislotalar, asoslar va tuzlar"], ["Laboratory safety and titration", "Безопасность и титрование", "Xavfsizlik va titrlash"]],
      [["Equilibrium and kinetics", "Равновесие и кинетика", "Muvozanat va kinetika"], ["Electrochemistry", "Электрохимия", "Elektrokimyo"], ["Organic functional groups", "Органические функциональные группы", "Organik funksional guruhlar"], ["Thermochemistry", "Термохимия", "Termokimyo"]],
      [["Reaction mechanisms", "Механизмы реакций", "Reaksiya mexanizmlari"], ["Coordination compounds", "Координационные соединения", "Koordinatsion birikmalar"], ["NMR and IR spectra", "Спектры ЯМР и ИК", "YaMR va IQ spektrlari"], ["Multi-step synthesis", "Многостадийный синтез", "Ko‘p bosqichli sintez"]],
    ]),
  },
  {
    id: "informatics", hue: 265,
    name: L("Informatics", "Информатика", "Informatika"), short: L("Informatics", "Информатика", "Informatika"),
    oneLine: L("Design an algorithm, then code it correctly under time.", "Придумайте алгоритм и правильно запрограммируйте его на время.", "Algoritm o‘ylab toping va uni vaqt ichida to‘g‘ri dasturlang."),
    topics: topics("info", [
      [["C++ input, loops and arrays", "C++: ввод, циклы и массивы", "C++: kiritish, sikllar va massivlar"], ["Sorting and binary search", "Сортировка и бинарный поиск", "Saralash va ikkilik qidiruv"], ["Brute force and simulation", "Перебор и моделирование", "To‘liq tanlash va modellashtirish"], ["Time complexity", "Сложность алгоритмов", "Vaqt murakkabligi"]],
      [["Graphs: BFS and DFS", "Графы: BFS и DFS", "Graflar: BFS va DFS"], ["Dynamic programming basics", "Основы динамического программирования", "Dinamik dasturlash asoslari"], ["Prefix sums and two pointers", "Префиксные суммы и два указателя", "Prefiks yig‘indilar va ikki ko‘rsatkich"], ["Greedy with proof", "Жадные алгоритмы с доказательством", "Isbotli ochko‘z algoritmlar"]],
      [["Segment trees", "Деревья отрезков", "Kesmalar daraxti"], ["Shortest paths and spanning trees", "Кратчайшие пути и остовные деревья", "Eng qisqa yo‘llar va qamrovchi daraxtlar"], ["Tree techniques", "Техники на деревьях", "Daraxtlar bilan ishlash usullari"], ["Partial scoring strategy", "Стратегия частичных баллов", "Qisman ball strategiyasi"]],
    ]),
  },
  {
    id: "biology", hue: 100,
    name: L("Biology", "Биология", "Biologiya"), short: L("Biology", "Биология", "Biologiya"),
    oneLine: L("Read data, reason about experiments, work in the lab.", "Читайте данные, рассуждайте об опытах, работайте в лаборатории.", "Ma’lumotlarni o‘qing, tajribalar haqida fikrlang, laboratoriyada ishlang."),
    topics: topics("bio", [
      [["Cells and membranes", "Клетки и мембраны", "Hujayralar va membranalar"], ["Genetics basics", "Основы генетики", "Genetika asoslari"], ["Plant and animal systems", "Системы растений и животных", "O‘simlik va hayvon tizimlari"], ["Reading graphs and tables", "Чтение графиков и таблиц", "Grafik va jadvallarni o‘qish"]],
      [["Molecular biology", "Молекулярная биология", "Molekulyar biologiya"], ["Evolution and phylogeny", "Эволюция и филогения", "Evolyutsiya va filogeniya"], ["Ecology", "Экология", "Ekologiya"], ["Statistics for experiments", "Статистика для опытов", "Tajribalar uchun statistika"]],
      [["Biochemistry and enzymes", "Биохимия и ферменты", "Biokimyo va fermentlar"], ["Physiology in depth", "Углублённая физиология", "Chuqur fiziologiya"], ["Dissection and microscopy", "Препарирование и микроскопия", "Yorib ko‘rish va mikroskopiya"], ["Designing a controlled experiment", "Планирование контролируемого опыта", "Nazoratli tajribani rejalash"]],
    ]),
  },
  {
    id: "astronomy", hue: 235,
    name: L("Astronomy and Astrophysics", "Астрономия и астрофизика", "Astronomiya va astrofizika"), short: L("Astronomy", "Астрономия", "Astronomiya"),
    oneLine: L("Astrophysics theory, data and the night sky.", "Теория астрофизики, данные и ночное небо.", "Astrofizika nazariyasi, ma’lumotlar va tungi osmon."),
    topics: topics("astro", [
      [["Constellations and bright stars", "Созвездия и яркие звёзды", "Yulduz turkumlari va yorqin yulduzlar"], ["Sky coordinates and time", "Небесные координаты и время", "Osmon koordinatalari va vaqt"], ["Kepler's laws", "Законы Кеплера", "Kepler qonunlari"], ["Magnitudes and distances", "Звёздные величины и расстояния", "Yulduz kattaliklari va masofalar"]],
      [["Telescopes and optics", "Телескопы и оптика", "Teleskoplar va optika"], ["Stellar properties and the HR diagram", "Свойства звёзд и диаграмма Г–Р", "Yulduzlar xossalari va G–R diagrammasi"], ["Spherical trigonometry", "Сферическая тригонометрия", "Sferik trigonometriya"], ["Plotting and reading data", "Построение и чтение данных", "Ma’lumotlarni chizish va o‘qish"]],
      [["Stellar structure", "Строение звёзд", "Yulduzlar tuzilishi"], ["Cosmology basics", "Основы космологии", "Kosmologiya asoslari"], ["Orbits in depth", "Орбиты подробно", "Orbitalar chuqur"], ["Observation under time pressure", "Наблюдения на время", "Vaqt cheklovida kuzatish"]],
    ]),
  },
  {
    id: "junior-science", hue: 30,
    name: L("Junior Science", "Естествознание для юниоров", "Kichiklar uchun tabiiy fanlar"), short: L("Junior Science", "Юниоры", "Kichiklar fani"),
    oneLine: L("Physics, chemistry and biology together, for ages 15 and under.", "Физика, химия и биология вместе для 15 лет и младше.", "15 yosh va undan kichiklar uchun fizika, kimyo va biologiya birga."),
    topics: topics("js", [
      [["Motion, forces and energy", "Движение, силы и энергия", "Harakat, kuchlar va energiya"], ["Atoms, moles and reactions", "Атомы, моли и реакции", "Atomlar, mollar va reaksiyalar"], ["Cells and body systems", "Клетки и системы организма", "Hujayralar va organizm tizimlari"], ["Measuring and recording", "Измерение и запись", "O‘lchash va qayd etish"]],
      [["Electricity and heat", "Электричество и теплота", "Elektr va issiqlik"], ["Acids, bases and solutions", "Кислоты, основания и растворы", "Kislotalar, asoslar va eritmalar"], ["Genetics and ecology", "Генетика и экология", "Genetika va ekologiya"], ["Graphs and uncertainty", "Графики и погрешность", "Grafiklar va xatolik"]],
      [["Optics and waves", "Оптика и волны", "Optika va to‘lqinlar"], ["Chemical equilibrium basics", "Основы химического равновесия", "Kimyoviy muvozanat asoslari"], ["Plant and human physiology", "Физиология растений и человека", "O‘simlik va inson fiziologiyasi"], ["Three-person experiment practice", "Тренировка эксперимента втроём", "Uch kishilik tajriba mashqi"]],
    ]),
  },
  {
    id: "earth-science", hue: 45,
    name: L("Earth Science", "Науки о Земле", "Yer haqidagi fanlar"), short: L("Earth Science", "Науки о Земле", "Yer fanlari"),
    oneLine: L("Rocks, oceans, weather and planets as one system.", "Горные породы, океаны, погода и планеты как одна система.", "Tog‘ jinslari, okeanlar, ob-havo va sayyoralar yagona tizim sifatida."),
    topics: topics("earth", [
      [["Minerals and rocks", "Минералы и горные породы", "Minerallar va tog‘ jinslari"], ["Plate tectonics", "Тектоника плит", "Plitalar tektonikasi"], ["Weather and the atmosphere", "Погода и атмосфера", "Ob-havo va atmosfera"], ["Reading maps", "Чтение карт", "Xaritalarni o‘qish"]],
      [["Earthquakes and volcanoes", "Землетрясения и вулканы", "Zilzilalar va vulqonlar"], ["Ocean circulation", "Океанические течения", "Okean oqimlari"], ["Geological time", "Геологическое время", "Geologik vaqt"], ["Climate system", "Климатическая система", "Iqlim tizimi"]],
      [["Structural geology", "Структурная геология", "Struktur geologiya"], ["Hydrology", "Гидрология", "Gidrologiya"], ["Planetary science", "Планетология", "Sayyorashunoslik"], ["Field investigation and poster", "Полевое исследование и постер", "Dala tadqiqoti va poster"]],
    ]),
  },
  {
    id: "ai", hue: 285,
    name: L("Artificial Intelligence", "Искусственный интеллект", "Sun’iy intellekt"), short: L("AI", "ИИ", "SI"),
    oneLine: L("Train, test and improve models with Python.", "Обучайте, проверяйте и улучшайте модели на Python.", "Python da modellarni o‘qiting, sinang va yaxshilang."),
    topics: topics("ai", [
      [["Python basics", "Основы Python", "Python asoslari"], ["NumPy and pandas", "NumPy и pandas", "NumPy va pandas"], ["Vectors, matrices and averages", "Векторы, матрицы и средние", "Vektorlar, matritsalar va o‘rtachalar"], ["Train and test splits", "Обучающая и тестовая выборки", "O‘quv va test to‘plamlari"]],
      [["Linear and tree models", "Линейные модели и деревья", "Chiziqli modellar va daraxtlar"], ["Choosing a metric", "Выбор метрики", "Metrikani tanlash"], ["Neural networks in PyTorch", "Нейросети в PyTorch", "PyTorch da neyron tarmoqlar"], ["Overfitting and validation", "Переобучение и валидация", "Ortiqcha moslashish va validatsiya"]],
      [["Vision models", "Модели компьютерного зрения", "Kompyuter ko‘rish modellari"], ["Language models and embeddings", "Языковые модели и эмбеддинги", "Til modellari va embeddinglar"], ["Fine-tuning", "Дообучение", "Qo‘shimcha o‘qitish"], ["A full contest in one day", "Полный контест за один день", "Bir kunda to‘liq musobaqa"]],
    ]),
  },
  {
    id: "philosophy", hue: 15,
    name: L("Philosophy", "Философия", "Falsafa"), short: L("Philosophy", "Философия", "Falsafa"),
    oneLine: L("One clear argument, in a foreign language.", "Один ясный аргумент на иностранном языке.", "Chet tilida bitta aniq dalil."),
    topics: topics("phil", [
      [["Premise, conclusion, validity", "Посылка, вывод, корректность", "Asos, xulosa, to‘g‘rilik"], ["Reading a short original text", "Чтение короткого первоисточника", "Qisqa asl matnni o‘qish"], ["Ethics: three main theories", "Этика: три главные теории", "Etika: uchta asosiy nazariya"], ["One-page argument", "Аргумент на одну страницу", "Bir sahifalik dalil"]],
      [["Knowledge and doubt", "Знание и сомнение", "Bilim va shubha"], ["Free will and mind", "Свобода воли и сознание", "Iroda erkinligi va ong"], ["Political philosophy", "Политическая философия", "Siyosiy falsafa"], ["Counter-arguments", "Контраргументы", "Qarshi dalillar"]],
      [["Interpreting a quotation", "Толкование цитаты", "Iqtibosni talqin qilish"], ["Original thesis", "Собственный тезис", "O‘z tezisingiz"], ["Four-hour essay", "Эссе за четыре часа", "To‘rt soatlik esse"], ["Style in English", "Стиль на английском", "Ingliz tilida uslub"]],
    ]),
  },
  {
    id: "geography", hue: 175,
    name: L("Geography", "География", "Geografiya"), short: L("Geography", "География", "Geografiya"),
    oneLine: L("Explain places with maps, data and fieldwork.", "Объясняйте места картами, данными и полевой работой.", "Joylarni xarita, ma’lumot va dala ishi orqali tushuntiring."),
    topics: topics("geo", [
      [["Map skills and scale", "Работа с картой и масштаб", "Xarita bilan ishlash va masshtab"], ["Rivers, coasts and deserts", "Реки, побережья и пустыни", "Daryolar, qirg‘oqlar va cho‘llar"], ["Population", "Население", "Aholi"], ["World place knowledge", "Знание мира", "Dunyo joylarini bilish"]],
      [["Cities and transport", "Города и транспорт", "Shaharlar va transport"], ["Climate and hazards", "Климат и стихийные бедствия", "Iqlim va tabiiy ofatlar"], ["Economic geography", "Экономическая география", "Iqtisodiy geografiya"], ["Drawing a field map", "Составление полевой карты", "Dala xaritasini chizish"]],
      [["Sustainability case studies", "Кейсы устойчивого развития", "Barqaror rivojlanish keyslari"], ["Spatial decision making", "Пространственные решения", "Fazoviy qarorlar"], ["Timed written response", "Письменный ответ на время", "Vaqtli yozma javob"], ["Full fieldwork day", "Полный полевой день", "To‘liq dala kuni"]],
    ]),
  },
  {
    id: "linguistics", hue: 55,
    name: L("Linguistics", "Лингвистика", "Lingvistika"), short: L("Linguistics", "Лингвистика", "Lingvistika"),
    oneLine: L("Decode unknown languages with pure logic.", "Расшифровывайте незнакомые языки чистой логикой.", "Notanish tillarni sof mantiq bilan oching."),
    topics: topics("ling", [
      [["Splitting words into parts", "Разбор слова на части", "So‘zni qismlarga ajratish"], ["Number systems", "Системы счисления", "Sanoq tizimlari"], ["Writing systems", "Системы письма", "Yozuv tizimlari"], ["Explaining a rule clearly", "Ясное объяснение правила", "Qoidani aniq tushuntirish"]],
      [["Sound changes", "Звуковые изменения", "Tovush o‘zgarishlari"], ["Word order and case", "Порядок слов и падежи", "So‘z tartibi va kelishiklar"], ["Verb agreement", "Согласование глагола", "Fe’l moslashuvi"], ["Kinship and semantics", "Родство и семантика", "Qarindoshlik va semantika"]],
      [["Complex phonology", "Сложная фонология", "Murakkab fonologiya"], ["Unusual grammars", "Необычные грамматики", "Noodatiy grammatikalar"], ["Team problem practice", "Командная задача", "Jamoaviy masala mashqi"], ["Six-hour stamina", "Выносливость на шесть часов", "Olti soatlik chidamlilik"]],
    ]),
  },
  {
    id: "economics", hue: 120,
    name: L("Economics", "Экономика", "Iqtisodiyot"), short: L("Economics", "Экономика", "Iqtisodiyot"),
    oneLine: L("Models, money and a business case.", "Модели, деньги и бизнес-кейс.", "Modellar, pul va biznes-keys."),
    topics: topics("econ", [
      [["Supply, demand and elasticity", "Спрос, предложение и эластичность", "Talab, taklif va elastiklik"], ["Costs and profit", "Издержки и прибыль", "Xarajatlar va foyda"], ["Inflation and GDP", "Инфляция и ВВП", "Inflyatsiya va YaIM"], ["Saving and interest", "Сбережения и проценты", "Jamg‘arma va foizlar"]],
      [["Market structures", "Рыночные структуры", "Bozor tuzilmalari"], ["Trade and exchange rates", "Торговля и валютные курсы", "Savdo va valyuta kurslari"], ["Fiscal and monetary policy", "Фискальная и денежная политика", "Fiskal va pul-kredit siyosati"], ["Game theory basics", "Основы теории игр", "O‘yinlar nazariyasi asoslari"]],
      [["Optimisation with calculus", "Оптимизация с производными", "Hosilalar bilan optimallashtirish"], ["Behavioural economics", "Поведенческая экономика", "Xulq-atvor iqtisodiyoti"], ["Portfolio choice", "Выбор портфеля", "Portfel tanlash"], ["24-hour business case", "Бизнес-кейс за 24 часа", "24 soatlik biznes-keys"]],
    ]),
  },
];

const byId = new Map(SUBJECTS.map((s) => [s.id, s]));
export const getSubject = (id: SubjectId): Subject => byId.get(id)!;
