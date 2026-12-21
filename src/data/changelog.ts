/**
 * Corrections made by hand after reading sources.
 * Newest first. Never delete a line: add a new one that replaces it.
 */
export interface ChangeEntry {
  date: string;
  slug: string | null;
  kind: "correction" | "confirmed" | "downgraded" | "left_out" | "added";
  change: string;
  why: string;
  sourceUrl: string | null;
}

export const CHANGELOG: ChangeEntry[] = [
  {
    date: "2026-12-21", slug: null, kind: "added",
    change: "Four olympiads added and verified on their official pages: Euclid, Pascal/Cayley/Fermat (both CEMC, Canada) and the UK Chemistry Olympiad. The World Robot Olympiad is added too, but how students in each country enter is not yet checked.",
    why: "These are open to students outside their home country through a school, which suits students who have no national team route yet.",
    sourceUrl: null,
  },
  {
    date: "2026-12-21", slug: null, kind: "confirmed",
    change: "Second verification pass: 21 records moved from needs review or outline to verified, among them EGMO, BMO, JBMO, RMM, Tournament of Towns, AMC, IPhO, ISPhO, OPhO, IYPT, EGOI, IIOT, Innopolis Open, USACO, EOES, APLO, openGeo, IOFS, the John Locke essay, Wharton and IEOx.",
    why: "Each now has its age or school rule and its entry route read on an official page on 21 December 2026, with the claims listed in the record.",
    sourceUrl: null,
  },
  {
    date: "2026-12-21", slug: "ipho", kind: "correction",
    change: "IPhO 2027 dates removed. Saudi Arabia is named as the 2027 host in a claim instead.",
    why: "The earlier dates came from a directory and matched IPhO 2026, not 2027. The IPhO site has no 2027 dates yet.",
    sourceUrl: "https://www.ipho-new.org/",
  },
  {
    date: "2026-12-21", slug: "rmm", kind: "correction",
    change: "RMM age limit removed. The rule is that students must not have started university.",
    why: "The RMM 2027 regulation gives no age limit.",
    sourceUrl: "https://rmms.lbi.ro/rmm2027/index.php?id=regulation",
  },
  {
    date: "2026-12-21", slug: "opho", kind: "correction",
    change: "OPhO now allows undergraduates and teams of up to three; the website moved to physoly.org.",
    why: "Read on the official site.",
    sourceUrl: "https://opho.physoly.org/",
  },
  {
    date: "2026-12-21", slug: "ieo", kind: "correction",
    change: "IEO website changed to ieo-official.org.",
    why: "ecolymp.org now redirects there.",
    sourceUrl: "https://ieo-official.org/",
  },
  {
    date: "2026-12-21", slug: "iofs", kind: "correction",
    change: "IOFS grade band changed to grades 8 to 10.",
    why: "The official site lists grades 8 to 10 for the first round.",
    sourceUrl: "https://en.rosfinolymp.ru/",
  },
  {
    date: "2026-12-21", slug: null, kind: "added",
    change: "Real logos added for 51 olympiads, copied from the organisers' own websites. The rest keep the drawn emblem.",
    why: "Logos help students recognise an olympiad at a glance. Where no clear logo was found, the emblem stays.",
    sourceUrl: null,
  },
  {
    date: "2026-12-21", slug: null, kind: "added",
    change: "21 olympiads added, among them KhIMIO, BMO, JBMO, RMM, Sharygin, EGOI, IIOT, Physics Cup, ISPhO, OWAO, IAIO, IOFS and the Wharton investment competition.",
    why: "Each has a source page in its record. Those read only in news or directories are marked needs review.",
    sourceUrl: null,
  },
  {
    date: "2026-12-21", slug: "ioi", kind: "correction",
    change: "IOI 2027 dates added as reported: 12 to 19 September 2027 in Potsdam.",
    why: "The host university announced the dates. The IOI site still names only the host country, so the dates are not shown as official.",
    sourceUrl: "https://www.uni-potsdam.de/en/headlines-and-featured-stories/detail/2026-09-15-die-internationale-informatik-olympiade-kommt-nach-potsdam-hpi-richtet-ioi-2027-aus",
  },
  {
    date: "2026-12-21", slug: "icho", kind: "confirmed",
    change: "IChO 2027 confirmed for Chinese Taipei, 19 to 28 July 2027.",
    why: "Read on the IChO Steering Committee site, which also names Messina for 2028.",
    sourceUrl: "https://www.ichosc.org/",
  },
  {
    date: "2026-12-21", slug: "ejoi", kind: "confirmed",
    change: "EJOI moved to verified: under 16 for the whole year, up to four contestants, guests outside the ranking.",
    why: "All three rules are stated on the official site.",
    sourceUrl: "https://ejoi.org/",
  },
  {
    date: "2026-12-21", slug: "biruni-chemistry", kind: "correction",
    change: "Biruni chemistry olympiad: November 2026 edition in Nukus recorded; the season is no longer shown as fixed.",
    why: "The 2025 edition was in late May and the 2026 one in November, so the month changes.",
    sourceUrl: "https://gov.uz/en/ima/news/view/245211",
  },
  {
    date: "2026-12-21", slug: null, kind: "added",
    change: "All olympiad texts translated into Russian and Uzbek.",
    why: "Sources, checked claims and this changelog stay in English, exactly as they were read.",
    sourceUrl: null,
  },
  {
    date: "2026-12-21", slug: "ioai", kind: "correction",
    change: "IOAI 2027 set to Singapore, 4 to 10 July 2027.",
    why: "Some pages still name Abu Dhabi, which was announced for 2026 before that edition moved to Astana. The official home page gives Singapore for 2027.",
    sourceUrl: "https://ioai-official.org/",
  },
  {
    date: "2026-12-21", slug: "ipho", kind: "downgraded",
    change: "IPhO kept at needs review. Its 2027 dates are shown as reported, not confirmed.",
    why: "The age rule came from a copy of the statutes, and the 2027 dates came from a programme directory. Neither is the organiser's current page.",
    sourceUrl: "https://rsef.es/?p=3587",
  },
  {
    date: "2026-12-21", slug: "ioaa", kind: "downgraded",
    change: "IOAA kept at needs review.",
    why: "The statutes page opened but did not show the age rule or team size. Only the 2026 dates and the July to December season are confirmed.",
    sourceUrl: "https://www.ioaastrophysics.org/?p=75",
  },
  {
    date: "2026-12-21", slug: "ieso", kind: "downgraded",
    change: "IESO kept at needs review.",
    why: "The only statutes found date from 2013. Their age rule is stricter than the other flagships and may have changed.",
    sourceUrl: "https://www.ucm.es/data/cont/docs/877-2014-05-05-STATUTES%20OF%20IESO%2017-10-2013.pdf",
  },
  {
    date: "2026-12-21", slug: "ijso", kind: "left_out",
    change: "Uzbekistan as 2027 host is recorded as a secondary claim only.",
    why: "It appears on Wikipedia. No official page was found, so it is listed under open questions.",
    sourceUrl: "https://en.wikipedia.org/wiki/International_Junior_Science_Olympiad",
  },
  {
    date: "2026-12-21", slug: "ipo", kind: "correction",
    change: "IPO age rule set to 20 at the end of the calendar year.",
    why: "The regulations measure age at the end of the year, not on the day of the contest as other pages say.",
    sourceUrl: "https://www.fisp.org/olympiad",
  },
  {
    date: "2026-12-21", slug: "icho", kind: "confirmed",
    change: "IChO record completed with the passport rule and the two-week training limit.",
    why: "Both are in the regulations and both change how a student should plan.",
    sourceUrl: "https://www.icho2026.uz/regulations.pdf",
  },
  {
    date: "2026-12-21", slug: "igeo", kind: "confirmed",
    change: "iGeo age band set to 16 to 19 on 1 August.",
    why: "Read in the statutes as amended in August 2024. The minimum age means younger students see it as a later goal.",
    sourceUrl: "https://geoolympiad.org/wp-content/uploads/2025/04/STATUES.pdf",
  },
  {
    date: "2026-12-21", slug: null, kind: "confirmed",
    change: "Uzbekistan's national route added, with stages and the registration platform.",
    why: "Government decision No. 562 sets the stages and months. The grades 5 to 8 olympiad is described with care because its current status was not confirmed.",
    sourceUrl: "https://lex.uz/docs/-5621189?ONDATE=28.08.2024",
  },
];
