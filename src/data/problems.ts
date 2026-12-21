/**
 * Problem of the week: short original problems with one numeric answer,
 * written for this app in three languages. One comes up each week, in turn.
 */
import { L, type T } from "@/i18n/core";
import { daysBetween } from "@/lib/dates";
import type { SubjectId } from "@/lib/types";

export interface Problem {
  id: string;
  subject: SubjectId;
  title: T;
  body: T;
  hint: T;
  answer: number;
  solution: T;
}

export const PROBLEMS: Problem[] = [
  {
    id: "p01-sevens", subject: "mathematics",
    title: L("Sevens without elevens", "Семёрки без одиннадцати", "O‘n birsiz yettilar"),
    body: L("How many positive whole numbers below 1000 are divisible by 7 but not by 11?", "Сколько натуральных чисел меньше 1000 делятся на 7, но не делятся на 11?", "1000 dan kichik nechta natural son 7 ga bo‘linadi, lekin 11 ga bo‘linmaydi?"),
    hint: L("Count the multiples of 7, then remove those that are also multiples of 77.", "Посчитайте кратные 7 и уберите те, что кратны 77.", "7 ga karralilarni sanang, keyin 77 ga karralilarni olib tashlang."),
    answer: 130,
    solution: L("There are 142 multiples of 7 below 1000, because 7 × 142 = 994. Numbers divisible by both 7 and 11 are multiples of 77, and there are 12 of them (77 × 12 = 924). So 142 − 12 = 130.", "Кратных 7 меньше 1000 ровно 142, так как 7 × 142 = 994. Делящиеся и на 7, и на 11 — это кратные 77, их 12 (77 × 12 = 924). Ответ: 142 − 12 = 130.", "1000 dan kichik 7 ga karrali sonlar 142 ta, chunki 7 × 142 = 994. Ham 7 ga, ham 11 ga bo‘linadiganlar 77 ga karrali, ular 12 ta (77 × 12 = 924). Javob: 142 − 12 = 130."),
  },
  {
    id: "p02-stairs", subject: "informatics",
    title: L("Ten steps", "Десять ступенек", "O‘nta zinapoya"),
    body: L("A staircase has 10 steps. You climb 1 or 2 steps at a time. In how many different ways can you reach the top?", "На лестнице 10 ступенек. За раз можно подняться на 1 или 2 ступеньки. Сколькими способами можно подняться наверх?", "Zinapoyada 10 ta pog‘ona bor. Bir martada 1 yoki 2 pog‘ona ko‘tarilish mumkin. Tepaga necha xil usulda chiqish mumkin?"),
    hint: L("The last move is either 1 step or 2 steps. So ways(n) = ways(n − 1) + ways(n − 2).", "Последний шаг — на 1 или на 2 ступеньки. Значит, способы(n) = способы(n − 1) + способы(n − 2).", "Oxirgi qadam 1 yoki 2 pog‘ona. Demak, usullar(n) = usullar(n − 1) + usullar(n − 2)."),
    answer: 89,
    solution: L("ways(1) = 1 and ways(2) = 2. Each next value is the sum of the two before: 3, 5, 8, 13, 21, 34, 55, 89. This is dynamic programming, and it is the Fibonacci sequence.", "способы(1) = 1, способы(2) = 2. Каждое следующее — сумма двух предыдущих: 3, 5, 8, 13, 21, 34, 55, 89. Это динамическое программирование и числа Фибоначчи.", "usullar(1) = 1, usullar(2) = 2. Har keyingisi oldingi ikkitasining yig‘indisi: 3, 5, 8, 13, 21, 34, 55, 89. Bu dinamik dasturlash va Fibonachchi sonlari."),
  },
  {
    id: "p03-drop", subject: "physics",
    title: L("Twenty metres down", "Двадцать метров вниз", "Yigirma metr pastga"),
    body: L("A ball is dropped from rest from a height of 20 m. Ignore air resistance and take g = 10 m/s². After how many seconds does it hit the ground?", "Мяч отпускают без начальной скорости с высоты 20 м. Сопротивлением воздуха пренебречь, g = 10 м/с². Через сколько секунд он упадёт на землю?", "To‘p 20 m balandlikdan boshlang‘ich tezliksiz tashlanadi. Havo qarshiligini hisobga olmang, g = 10 m/s². Necha sekunddan keyin yerga tushadi?"),
    hint: L("Use h = g·t²/2.", "Используйте h = g·t²/2.", "h = g·t²/2 formulasidan foydalaning."),
    answer: 2,
    solution: L("20 = 10 · t² / 2, so t² = 4 and t = 2 s.", "20 = 10 · t² / 2, откуда t² = 4 и t = 2 с.", "20 = 10 · t² / 2, bundan t² = 4 va t = 2 s."),
  },
  {
    id: "p04-water", subject: "chemistry",
    title: L("Water from hydrogen", "Вода из водорода", "Vodoroddan suv"),
    body: L("How many grams of water form when 4 g of hydrogen gas burns completely in oxygen? Use H = 1 and O = 16.", "Сколько граммов воды образуется при полном сгорании 4 г водорода в кислороде? H = 1, O = 16.", "4 g vodorod kislorodda to‘liq yonganda necha gramm suv hosil bo‘ladi? H = 1, O = 16."),
    hint: L("Write the equation 2H₂ + O₂ → 2H₂O and count moles.", "Запишите уравнение 2H₂ + O₂ → 2H₂O и посчитайте моли.", "2H₂ + O₂ → 2H₂O tenglamasini yozing va mollarni sanang."),
    answer: 36,
    solution: L("4 g of H₂ is 2 mol. The equation gives 1 mol of water per mol of H₂, so 2 mol of water, which is 2 × 18 = 36 g.", "4 г H₂ — это 2 моль. По уравнению на 1 моль H₂ получается 1 моль воды, то есть 2 моль воды = 2 × 18 = 36 г.", "4 g H₂ bu 2 mol. Tenglamaga ko‘ra 1 mol H₂ dan 1 mol suv hosil bo‘ladi, ya’ni 2 mol suv = 2 × 18 = 36 g."),
  },
  {
    id: "p05-precision", subject: "ai",
    title: L("How precise is the filter?", "Насколько точен фильтр?", "Filtr qanchalik aniq?"),
    body: L("A spam filter checks 100 emails, 20 of which are spam. It flags 25 emails as spam, and 15 of those really are spam. What is its precision, as a percentage?", "Спам-фильтр проверяет 100 писем, из них 20 — спам. Он помечает как спам 25 писем, и 15 из них действительно спам. Какова его точность (precision) в процентах?", "Spam filtri 100 ta xatni tekshiradi, ulardan 20 tasi spam. U 25 ta xatni spam deb belgilaydi, ulardan 15 tasi haqiqatan spam. Uning aniqligi (precision) necha foiz?"),
    hint: L("Precision asks: of everything flagged, how much was right?", "Точность отвечает на вопрос: из всего помеченного сколько верно?", "Aniqlik savoli: belgilanganlarning qanchasi to‘g‘ri?"),
    answer: 60,
    solution: L("Precision = true positives / everything flagged = 15 / 25 = 0.6, so 60%. (Its recall is 15 / 20 = 75%.)", "Точность = верно помеченные / все помеченные = 15 / 25 = 0,6, то есть 60%. (Полнота: 15 / 20 = 75%.)", "Aniqlik = to‘g‘ri belgilanganlar / barcha belgilanganlar = 15 / 25 = 0,6, ya’ni 60%. (Qamrov: 15 / 20 = 75%.)"),
  },
  {
    id: "p06-sun", subject: "astronomy",
    title: L("Eight minutes of light", "Восемь минут света", "Sakkiz daqiqalik yorug‘lik"),
    body: L("Sunlight takes about 500 seconds to reach Earth. Taking the speed of light as 300 000 km/s, about how many million kilometres away is the Sun?", "Свет от Солнца идёт до Земли около 500 секунд. Считая скорость света 300 000 км/с, найдите, примерно сколько миллионов километров до Солнца.", "Quyosh nuri Yerga taxminan 500 sekundda yetib keladi. Yorug‘lik tezligini 300 000 km/s deb olib, Quyoshgacha taxminan necha million kilometr ekanini toping."),
    hint: L("Distance = speed × time.", "Расстояние = скорость × время.", "Masofa = tezlik × vaqt."),
    answer: 150,
    solution: L("300 000 × 500 = 150 000 000 km, which is 150 million km. That is one astronomical unit.", "300 000 × 500 = 150 000 000 км, то есть 150 млн км. Это одна астрономическая единица.", "300 000 × 500 = 150 000 000 km, ya’ni 150 mln km. Bu bitta astronomik birlik."),
  },
  {
    id: "p07-price", subject: "economics",
    title: L("A dearer cup", "Чашка подорожала", "Qimmatlashgan piyola"),
    body: L("A café sells 200 cups a day at 10 coins each. When the price goes up to 12 coins, it sells 170 cups a day. By how many coins does daily revenue change?", "Кафе продаёт 200 чашек в день по 10 монет. Когда цена выросла до 12 монет, стали продавать 170 чашек. На сколько монет изменилась дневная выручка?", "Kafe kuniga 200 piyolani 10 tangadan sotadi. Narx 12 tangaga ko‘tarilgach, kuniga 170 piyola sotiladi. Kunlik tushum necha tangaga o‘zgardi?"),
    hint: L("Revenue = price × quantity, before and after.", "Выручка = цена × количество, до и после.", "Tushum = narx × miqdor, oldin va keyin."),
    answer: 40,
    solution: L("Before: 200 × 10 = 2000. After: 170 × 12 = 2040. Revenue rises by 40 coins, because demand here is inelastic: sales fell by 15% while the price rose by 20%.", "До: 200 × 10 = 2000. После: 170 × 12 = 2040. Выручка выросла на 40 монет: спрос неэластичен — продажи упали на 15%, а цена выросла на 20%.", "Oldin: 200 × 10 = 2000. Keyin: 170 × 12 = 2040. Tushum 40 tangaga oshdi, chunki talab noelastik: sotuv 15% kamaydi, narx esa 20% oshdi."),
  },
  {
    id: "p08-peas", subject: "biology",
    title: L("Short peas", "Низкие горошины", "Past no‘xatlar"),
    body: L("In pea plants, tall (T) is dominant over short (t). Two Tt plants are crossed and give 400 seeds. About how many of the plants that grow will be short?", "У гороха высокий рост (T) доминирует над низким (t). Скрестили два растения Tt и получили 400 семян. Примерно сколько выросших растений будут низкими?", "No‘xatda baland bo‘y (T) past bo‘y (t) ustidan dominant. Ikkita Tt o‘simlik chatishtirilib, 400 ta urug‘ olindi. O‘sgan o‘simliklardan taxminan nechtasi past bo‘ladi?"),
    hint: L("Draw a Punnett square. Only tt is short.", "Нарисуйте решётку Пеннета. Низкие — только tt.", "Pennet katagini chizing. Faqat tt past bo‘ladi."),
    answer: 100,
    solution: L("Tt × Tt gives TT, Tt, Tt and tt in equal chances, so one quarter are tt. One quarter of 400 is 100.", "Tt × Tt даёт TT, Tt, Tt и tt с равными шансами, значит, четверть — tt. Четверть от 400 — это 100.", "Tt × Tt teng ehtimollik bilan TT, Tt, Tt va tt beradi, demak, choragi tt. 400 ning choragi 100."),
  },
  {
    id: "p09-incircle", subject: "mathematics",
    title: L("The circle inside", "Окружность внутри", "Ichki aylana"),
    body: L("A right triangle has legs 9 and 12. What is the radius of the circle inscribed in it?", "Катеты прямоугольного треугольника равны 9 и 12. Найдите радиус вписанной окружности.", "To‘g‘ri burchakli uchburchakning katetlari 9 va 12. Unga ichki chizilgan aylana radiusini toping."),
    hint: L("In a right triangle, r = (a + b − c) / 2.", "В прямоугольном треугольнике r = (a + b − c) / 2.", "To‘g‘ri burchakli uchburchakda r = (a + b − c) / 2."),
    answer: 3,
    solution: L("The hypotenuse is 15, since 9² + 12² = 225. Then r = (9 + 12 − 15) / 2 = 3. Check with area: 54 = r × 18, so r = 3.", "Гипотенуза равна 15, так как 9² + 12² = 225. Тогда r = (9 + 12 − 15) / 2 = 3. Проверка через площадь: 54 = r × 18, r = 3.", "Gipotenuza 15, chunki 9² + 12² = 225. U holda r = (9 + 12 − 15) / 2 = 3. Yuza orqali tekshiruv: 54 = r × 18, r = 3."),
  },
  {
    id: "p10-scale", subject: "geography",
    title: L("Six centimetres on the map", "Шесть сантиметров на карте", "Xaritadagi olti santimetr"),
    body: L("On a map with a scale of 1 : 50 000, two schools are 6 cm apart. How many kilometres apart are they in reality?", "На карте масштаба 1 : 50 000 расстояние между двумя школами 6 см. Сколько это километров на местности?", "1 : 50 000 masshtabli xaritada ikki maktab orasi 6 sm. Haqiqatda ular orasi necha kilometr?"),
    hint: L("1 cm on the map is 50 000 cm on the ground.", "1 см на карте — это 50 000 см на местности.", "Xaritadagi 1 sm joyda 50 000 sm ga teng."),
    answer: 3,
    solution: L("6 × 50 000 = 300 000 cm = 3 000 m = 3 km.", "6 × 50 000 = 300 000 см = 3000 м = 3 км.", "6 × 50 000 = 300 000 sm = 3000 m = 3 km."),
  },
];

const FIRST_MONDAY = "2026-01-05";

/** This week's problem and the ones before it, newest first. */
export function weeklyProblems(now: string, count = 4): Problem[] {
  const week = Math.max(0, Math.floor(daysBetween(FIRST_MONDAY, now) / 7));
  return Array.from({ length: Math.min(count, PROBLEMS.length) }, (_, i) => PROBLEMS[(((week - i) % PROBLEMS.length) + PROBLEMS.length) % PROBLEMS.length]!);
}

/** Accepts "130", " 130 ", "130.0", "1 30" and "60%". Commas count as decimal points. */
export function checkAnswer(problem: Problem, input: string): boolean {
  const cleaned = input.replace(/[\s%]/g, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return false;
  return Math.abs(Number(cleaned) - problem.answer) < 1e-9;
}
