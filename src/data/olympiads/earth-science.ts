import type { Olympiad } from "@/lib/types";
import { CALC, L, claim, ed, inCountries, review, round, split, team, who, win, worldwide } from "./build";

export const earthScience: Olympiad[] = [
  {
    slug: "ieso", shortName: "IESO",
    name: L("International Earth Science Olympiad", "Международная олимпиада по наукам о Земле", "Xalqaro Yer haqidagi fanlar olimpiadasi"),
    primarySubject: "earth-science", subjects: ["earth-science", "geography"], category: "global_flagship", mode: "in_person",
    summary: L("Geology, weather, oceans and astronomy, with written tests, fieldwork and mixed-country teams.", "Геология, погода, океаны и астрономия: письменные тесты, полевые работы и смешанные команды.", "Geologiya, ob-havo, okeanlar va astronomiya: yozma testlar, dala ishlari va aralash jamoalar."),
    entryFormat: "national_selection_only",
    eligibility: who({ max: 18 }),
    access: worldwide(),
    levels: { entry: "olympiad_novice", ideal: "national_contender" },
    team: team("mixed", "country", { max: 4, note: L("Team tasks mix students from different countries.", "В командных заданиях смешиваются ученики разных стран.", "Jamoaviy topshiriqlarda turli davlat o‘quvchilari aralashadi.") }),
    registersWith: "national_body", registerNote: null,
    steps: [L("Ask whether your country is a member and who runs selection.", "Узнайте, является ли страна членом и кто проводит отбор.", "Davlatingiz a’zomi va tanlovni kim o‘tkazishini bilib oling."), L("Learn to identify 30 common rocks and minerals.", "Научитесь определять 30 частых горных пород и минералов.", "30 ta keng tarqalgan tog‘ jinsi va mineralni aniqlashni o‘rganing.")],
    funnel: "national",
    calendar: { windows: [win("qualifier", "national_rounds", 1, 5), win("final", "final", 8, 9)], editions: [ed("2027-08-22", "2027-08-28", L("Japan", "Япония", "Yaponiya"), "reported", "https://orieladmissions.com/useso/")] },
    exam: { rounds: [round("written", 3, L("Theory across the Earth sciences.", "Теория по всем наукам о Земле.", "Yer haqidagi barcha fanlar bo‘yicha nazariya.")), round("practical", 3, L("Rocks, maps and instruments.", "Породы, карты и приборы.", "Jinslar, xaritalar va asboblar.")), round("fieldwork", L("A day", "Один день", "Bir kun"), L("Field investigation in mixed teams.", "Полевое исследование в смешанных командах.", "Aralash jamoalarda dala tadqiqoti."))], weighting: split({ theory: 50, practical: 30, field: 20 }), estimate: true, tools: CALC },
    outcomes: {
      awards: L("Gold about 10%, silver 20%, bronze 30% under the old statutes.", "По старому уставу: золото ~10%, серебро 20%, бронза 30%.", "Eski nizomga ko‘ra: oltin ~10%, kumush 20%, bronza 30%."),
      value: L("Rare and memorable for geoscience degrees.", "Редкий и запоминающийся результат для наук о Земле.", "Yer fanlari uchun noyob va esda qoladigan natija."),
      people: L("Mixed-country teams make friends fast.", "Смешанные команды быстро сближают.", "Aralash jamoalar tez do‘stlashtiradi."),
    },
    prep: { resources: ["tarbuck", "ieso-syllabus", "stellarium"], intensity: "steady", hours: [4, 8] },
    counterparts: ["useso-open", "igeo"],
    website: "https://www.ieso-info.org/",
    verification: review("https://www.ucm.es/data/cont/docs/877-2014-05-05-STATUTES%20OF%20IESO%2017-10-2013.pdf", "not_opened", "Rules come from a copy of the 2013 statutes. They may have changed since.", [
      claim("At most four students per country; secondary students; gold about 10%, silver 20%, bronze 30% (2013 statutes).", "https://www.ucm.es/data/cont/docs/877-2014-05-05-STATUTES%20OF%20IESO%2017-10-2013.pdf", "official_copy"),
    ], ["age_rule", "host", "dates", "weights"]),
  },
  {
    slug: "useso-open", shortName: "USESO Open",
    name: L("USA Earth Science Olympiad: open exam", "Олимпиада США по наукам о Земле: открытый тур", "AQSh Yer fanlari olimpiadasi: ochiq tur"),
    primarySubject: "earth-science", subjects: ["earth-science"], category: "feeder", mode: "online",
    summary: L("The first step towards the US Earth science team. Its past papers are some of the best practice available.", "Первый шаг в сборную США. Прошлые задания — одна из лучших практик.", "AQSh jamoasiga birinchi qadam. O‘tgan topshiriqlari eng yaxshi mashqlardan."),
    entryFormat: "individual_open",
    eligibility: who({ grades: [null, 12] }),
    access: inCountries(["US"], { note: L("Past papers are free for everyone.", "Прошлые задания бесплатны для всех.", "O‘tgan topshiriqlar hamma uchun bepul.") }),
    levels: { entry: "olympiad_novice", ideal: "national_contender" },
    team: team("individual", "none"),
    registersWith: "school", registerNote: null,
    steps: [L("Use the past open exams as timed practice.", "Решайте прошлые открытые туры на время.", "O‘tgan ochiq turlarni vaqt bilan yeching.")],
    funnel: "online",
    calendar: { windows: [win("qualifier", "online_rounds", 1, 2), win("camp", "camp", 6)], editions: [ed("2027-02-25", "2027-02-25", L("National Open Exam", "Национальный открытый экзамен", "Milliy ochiq imtihon"), "official", "https://www.useso.org/"), ed("2027-06-12", "2027-06-20", L("Training camp", "Сборы", "O‘quv yig‘ini"), "official", "https://www.useso.org/")] },
    exam: { rounds: [round("mcq", 1.5, L("Multiple choice across Earth science.", "Тест по наукам о Земле.", "Yer fanlari bo‘yicha test."))], weighting: split({ mcq: 100 }), estimate: false, tools: CALC },
    outcomes: {
      awards: L("Places at the US camp.", "Места в лагере США.", "AQSh lageridagi o‘rinlar."),
      value: L("For US students.", "Для школьников США.", "AQSh o‘quvchilari uchun."),
      people: L("Practice only for others.", "Для остальных — практика.", "Boshqalar uchun mashq."),
    },
    prep: { resources: ["tarbuck", "ieso-syllabus"], intensity: "steady", hours: [3, 5] },
    counterparts: ["ieso"],
    website: "https://www.useso.org/",
    verification: review("https://www.useso.org/", "opened", "The official site gives the 2027 dates. Who may enter and whether students outside the US can sit the exam are not stated.", [
      claim("National Open Exam on 25 February 2027, registration 1 January to 15 February 2027. Training camp 12 to 20 June 2027.", "https://www.useso.org/"),
    ], ["entry_route", "fees"]),
  },
];
