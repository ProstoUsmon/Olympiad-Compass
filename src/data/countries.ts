import type { Region } from "@/lib/types";
import { L, LANG_INFO, type Lang, type T } from "@/i18n/core";

export interface Country {
  code: string;
  name: string;
  region: Region;
}

const list = (region: Region, rows: string): Country[] =>
  rows.split(",").map((row) => {
    const [code = "", name = ""] = row.trim().split(":");
    return { code, name, region };
  });

export const COUNTRIES: Country[] = [
  ...list("central_asia", "UZ:Uzbekistan,KZ:Kazakhstan,KG:Kyrgyzstan,TJ:Tajikistan,TM:Turkmenistan,MN:Mongolia,AF:Afghanistan"),
  ...list("asia_pacific", "AU:Australia,BN:Brunei,KH:Cambodia,CN:China,TW:Chinese Taipei,HK:Hong Kong,ID:Indonesia,JP:Japan,LA:Laos,MO:Macau,MY:Malaysia,MM:Myanmar,NZ:New Zealand,PH:Philippines,SG:Singapore,KR:South Korea,TH:Thailand,VN:Vietnam"),
  ...list("south_asia", "BD:Bangladesh,BT:Bhutan,IN:India,MV:Maldives,NP:Nepal,PK:Pakistan,LK:Sri Lanka"),
  ...list("middle_east", "BH:Bahrain,IR:Iran,IQ:Iraq,IL:Israel,JO:Jordan,KW:Kuwait,LB:Lebanon,OM:Oman,PS:Palestine,QA:Qatar,SA:Saudi Arabia,SY:Syria,AE:United Arab Emirates,YE:Yemen"),
  ...list("eastern_europe", "AM:Armenia,AZ:Azerbaijan,BY:Belarus,GE:Georgia,MD:Moldova,RU:Russia,TR:Türkiye,UA:Ukraine"),
  ...list("europe", "AL:Albania,AT:Austria,BE:Belgium,BA:Bosnia and Herzegovina,BG:Bulgaria,HR:Croatia,CY:Cyprus,CZ:Czechia,DK:Denmark,EE:Estonia,FI:Finland,FR:France,DE:Germany,GR:Greece,HU:Hungary,IS:Iceland,IE:Ireland,IT:Italy,XK:Kosovo,LV:Latvia,LT:Lithuania,LU:Luxembourg,MT:Malta,ME:Montenegro,NL:Netherlands,MK:North Macedonia,NO:Norway,PL:Poland,PT:Portugal,RO:Romania,RS:Serbia,SK:Slovakia,SI:Slovenia,ES:Spain,SE:Sweden,CH:Switzerland,GB:United Kingdom"),
  ...list("africa", "DZ:Algeria,BW:Botswana,CM:Cameroon,CI:Côte d'Ivoire,EG:Egypt,ET:Ethiopia,GH:Ghana,KE:Kenya,MA:Morocco,MZ:Mozambique,NA:Namibia,NG:Nigeria,RW:Rwanda,SN:Senegal,ZA:South Africa,TZ:Tanzania,TN:Tunisia,UG:Uganda,ZM:Zambia,ZW:Zimbabwe"),
  ...list("north_america", "CA:Canada,US:United States"),
  ...list("latin_america", "AR:Argentina,BO:Bolivia,BR:Brazil,CL:Chile,CO:Colombia,CR:Costa Rica,CU:Cuba,DO:Dominican Republic,EC:Ecuador,SV:El Salvador,GT:Guatemala,HN:Honduras,MX:Mexico,NI:Nicaragua,PA:Panama,PY:Paraguay,PE:Peru,PR:Puerto Rico,TT:Trinidad and Tobago,UY:Uruguay,VE:Venezuela"),
].sort((a, b) => a.name.localeCompare(b.name));

const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
export const getCountry = (code: string) => byCode.get(code);

const displayNames = new Map<Lang, Intl.DisplayNames | null>();
/** Country name in the interface language, using the browser's own list. Falls back to English. */
export function countryName(code: string, lang: Lang): string {
  if (!displayNames.has(lang)) {
    try {
      displayNames.set(lang, new Intl.DisplayNames([LANG_INFO[lang].locale, lang], { type: "region" }));
    } catch {
      displayNames.set(lang, null);
    }
  }
  const english = byCode.get(code)?.name ?? code;
  if (lang === "en") return english;
  try {
    const name = displayNames.get(lang)?.of(code === "XK" ? "XK" : code);
    return name && name !== code ? name : english;
  } catch {
    return english;
  }
}

/** How a country's own olympiad system works. Add one when you can cite it. */
export interface NationalRoute {
  country: string;
  title: T;
  summary: T;
  stages: { stage: T; when: T; detail: T }[];
  mainGrades: [number, number];
  youngerNote: T;
  registration: T;
  platformUrl: string;
  sources: { label: string; url: string }[];
  checkedOn: string;
}

export const NATIONAL_ROUTES: Record<string, NationalRoute> = {
  UZ: {
    country: "UZ",
    title: L("Uzbekistan: subject olympiads", "Узбекистан: предметные олимпиады", "O‘zbekiston: fan olimpiadalari"),
    summary: L(
      "The main olympiad runs in four stages for grades 9 to 11. National teams for the big olympiads are drawn from its best results and later selection tests.",
      "Основная олимпиада идёт в четыре этапа для 9–11 классов. Сборные на крупные олимпиады набирают из её лучших участников и дальнейших отборов.",
      "Asosiy olimpiada 9–11-sinflar uchun to‘rt bosqichda o‘tadi. Katta olimpiadalar uchun terma jamoalar uning eng yaxshi natijalari va keyingi saralashlardan tuziladi.",
    ),
    stages: [
      { stage: L("School", "Школьный", "Maktab"), when: L("September", "Сентябрь", "Sentyabr"), detail: L("School winners are entered on the national platform and approved by the school.", "Победителей школа вносит на национальную платформу и подтверждает.", "G‘oliblarni maktab milliy platformaga kiritadi va tasdiqlaydi.") },
      { stage: L("District or city", "Районный или городской", "Tuman yoki shahar"), when: L("October", "Октябрь", "Oktabr"), detail: L("Students who are not registered in time cannot take part.", "Кто не зарегистрирован вовремя, участвовать не может.", "O‘z vaqtida ro‘yxatdan o‘tmaganlar qatnasha olmaydi.") },
      { stage: L("Region", "Областной", "Viloyat"), when: L("November", "Ноябрь", "Noyabr"), detail: L("Also Karakalpakstan and Tashkent city.", "Также Каракалпакстан и город Ташкент.", "Qoraqalpog‘iston va Toshkent shahri ham.") },
      { stage: L("Republic", "Республиканский", "Respublika"), when: L("April to May", "Апрель–май", "Aprel–may"), detail: L("Final stage in all subjects.", "Заключительный этап по всем предметам.", "Barcha fanlar bo‘yicha yakuniy bosqich.") },
    ],
    mainGrades: [9, 11],
    youngerNote: L(
      "Grades 5 to 8 have had a separate olympiad in some subjects in March and April. Ask your school whether it runs this year.",
      "Для 5–8 классов по некоторым предметам бывает отдельная олимпиада в марте–апреле. Спросите в школе, будет ли она в этом году.",
      "5–8-sinflar uchun ba’zi fanlardan mart–aprelda alohida olimpiada bo‘lgan. Bu yil bo‘lishini maktabdan so‘rang.",
    ),
    registration: L(
      "Your school registers you on the national platform. You cannot do it alone.",
      "Регистрирует школа на национальной платформе. Самостоятельно нельзя.",
      "Sizni maktab milliy platformada ro‘yxatdan o‘tkazadi. Mustaqil o‘tib bo‘lmaydi.",
    ),
    platformUrl: "https://olimpiada.uzedu.uz/",
    sources: [
      { label: "Cabinet of Ministers decision No. 562 (lex.uz)", url: "https://lex.uz/docs/-5621189?ONDATE=28.08.2024" },
      { label: "2026 to 2027 school-stage recommendations (muallimlar.uz)", url: "https://muallimlar.uz/maqola/2252-2026-2027-oquv-yili-uchun-umumtalim-fanlari-boyicha-asosiy" },
      { label: "District-stage registration deadline, October 2026 (talimxabarlari.uz)", url: "https://talimxabarlari.uz/80631/" },
      { label: "Grades 5 to 8 informatics olympiad (xalqtaliminfo.uz)", url: "https://xalqtaliminfo.uz/post/553" },
    ],
    checkedOn: "2026-12-21",
  },
};
