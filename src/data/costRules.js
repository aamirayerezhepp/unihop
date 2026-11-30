/* Yearly costs that follow from official rules. Every amount was read on the page in `src` on 30 November 2026.
   A country or university that is not here has no confirmed amount: the site says "not found". Do not add a number
   from a search summary, a blog or memory.
   Not added on purpose: Finland (its immigration site blocks automated reading), Estonia (the official page contradicts
   itself: €300–500 in total, but about €300 for food and €150–350 for a dormitory alone), Quebec (its own amounts).
   Kazakhstan has no living costs: no official student amount was found, and the legal subsistence minimum would understate them. */
const g = (ru, kz, en) => ({ru, kz, en});
export const READ = '2026-11-30';

/* Living costs of one student for a year, without tuition. */
export const LIVING = {
  de:{min:900 * 12, max:1200 * 12, cur:'EUR', src:'https://www.daad.de/en/studying-in-germany/living-in-germany/finances/', what:g('DAAD: €900–1 200 в месяц','DAAD: айына €900–1 200','DAAD: €900–1,200 a month')},
  uk:{min:1203 * 9, max:1203 * 9, cur:'GBP', src:'https://www.gov.uk/student-visa/money', what:g('требование визы: £1 203 в месяц, 9 месяцев','виза талабы: айына £1 203, 9 ай','visa requirement: £1,203 a month for 9 months')},
  ca:{min:23448, max:23448, cur:'CAD', src:'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html', what:g('требование визы, без дороги','виза талабы, жол шығынынсыз','study permit requirement, without travel')},
  nl:{min:Math.round(1130.77 * 12), max:Math.round(1130.77 * 12), cur:'EUR', src:'https://ind.nl/en/required-amounts-income-requirements', what:g('требование визы: €1 130,77 в месяц (до конца 2026)','виза талабы: айына €1 130,77 (2026 соңына дейін)','permit requirement: €1,130.77 a month (until end of 2026)')},
  at:{min:Math.round(722.58 * 12), max:Math.round(722.58 * 12), cur:'EUR', src:'https://oead.at/en/to-austria/entry-and-residence/residence-permit-student-no-mobility-programme', what:g('требование визы до 24 лет: €722,58 в месяц','24 жасқа дейінгі виза талабы: айына €722,58','permit requirement under 24: €722.58 a month')},
  se:{min:10656 * 12, max:10656 * 12, cur:'SEK', src:'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education.html', what:g('требование визы 2026: 10 656 крон в месяц','2026 виза талабы: айына 10 656 крона','2026 permit requirement: SEK 10,656 a month')},
  dk:{min:89112, max:89112, cur:'DKK', src:'https://www.nyidanmark.dk/en-GB/You-want-to-apply/Study/Higher-education', what:g('требование визы 2026','2026 виза талабы','2026 permit requirement')},
  ie:{min:10000, max:10000, cur:'EUR', src:'https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/a-fee-paying-private-primary-or-secondary-school/information-on-student-finances/', what:g('оценка миграционной службы на учебный год','көші-қон қызметінің оқу жылына бағасы','immigration service estimate for an academic year')},
  lv:{min:700 * 12, max:800 * 12, cur:'EUR', src:'https://www.studyinlatvia.eu/survival-guide/cost-of-living-in-latvia', what:g('Study in Latvia: €700–800 в месяц с жильём','Study in Latvia: тұрғын үймен айына €700–800','Study in Latvia: €700–800 a month with housing')},
  lt:{min:500 * 12, max:800 * 12, cur:'EUR', src:'https://old.studyin.lt/faq/', what:g('Study in Lithuania: €500–800 в месяц с жильём','Study in Lithuania: тұрғын үймен айына €500–800','Study in Lithuania: €500–800 a month with housing')},
  jp:{min:105000 * 12, max:105000 * 12, cur:'JPY', src:'https://www.studyinjapan.go.jp/en/life/cost-of-living/', what:g('среднее по стране, 2023; в Токио дороже','ел бойынша орташа, 2023; Токиода қымбатырақ','national average, 2023; Tokyo is more expensive')},
  kr:{min:750000 * 12, max:1000000 * 12, cur:'KRW', src:'https://www.studyinkorea.go.kr/ko/life/livingExpense.do', what:g('Study in Korea: 750 000–1 000 000 вон в месяц','Study in Korea: айына 750 000–1 000 000 вон','Study in Korea: KRW 750,000–1,000,000 a month')}
};
/* London has its own amount; Quebec is not confirmed. */
const LONDON = {min:1570 * 9, max:1570 * 9, cur:'GBP', src:LIVING.uk.src, what:g('требование визы в Лондоне: £1 570 в месяц, 9 месяцев','Лондондағы виза талабы: айына £1 570, 9 ай','visa requirement in London: £1,570 a month for 9 months')};
export const LIVING_UNI = {
  'Imperial College London':LONDON, 'London School of Economics':LONDON, 'University College London':LONDON, "King's College London":LONDON,
  'Queen Mary University of London':LONDON, 'Middlesex University':LONDON, 'University of Greenwich':LONDON, 'University of Westminster':LONDON,
  'Kingston University':LONDON, 'Brunel University of London':LONDON,
  'McGill University':null, 'Université de Montréal':null, 'Concordia University':null
};

/* Tuition of a bachelor's student from outside the EU for a year. */
const DE = {min:0, max:0, cur:'EUR', src:LIVING.de.src, what:g('в государственных вузах обычно бесплатно; есть семестровый взнос','мемлекеттік ЖОО-да әдетте тегін; семестрлік жарна бар','usually free at state universities; there is a semester contribution')};
const BW = {min:3000, max:3000, cur:'EUR', src:LIVING.de.src, what:g('Баден-Вюртемберг: €1 500 за семестр для граждан не из ЕС','Баден-Вюртемберг: ЕО-дан тыс азаматтарға семестріне €1 500','Baden-Württemberg: €1,500 a semester for non-EU citizens')};
const FR = {min:2902, max:2902, cur:'EUR', src:'https://www.campusfrance.org/en/tuition-fees-France', what:g('госвузы, 2026/27','мемлекеттік ЖОО, 2026/27','public universities, 2026/27')};
export const TUITION = {de:DE, fr:FR};
/* null = the country rule does not apply: Bavarian universities set their own fees; PSL and Sciences Po have other rules. */
export const TUITION_UNI = {
  /* Kazakhstan: paid study of a citizen, per year. KIMEP is left out: its price list has two prices of a credit without saying whose. */
  'Satbayev University':{min:1000000, max:1300000, cur:'KZT', src:'https://official.satbayev.university/ru/dlya-studentov/stoimost-obucheniya', what:g('приём 2026/27, для физических лиц','2026/27 қабылдау, жеке тұлғаларға','2026/27 intake, individuals')},
  'Baitursynov University':{min:549000, max:549000, cur:'KZT', src:'https://ksu.edu.kz/ru/about/prejskurant-kru/', what:g('приём 2026, первый курс','2026 қабылдау, бірінші курс','2026 intake, year one')},
  'KBTU':{min:2100000, max:3000000, cur:'KZT', src:'https://kbtu.edu.kz/ru/priemnaya-komissiya-kbtu', what:g('2026/27: 35 000 или 50 000 ₸ за кредит, посчитано на 60 кредитов; есть льготы','2026/27: кредиті 35 000 немесе 50 000 ₸, 60 кредитке есептелген; жеңілдіктер бар','2026/27: 35,000 or 50,000 ₸ a credit, counted for 60 credits; discounts exist')},
  'Astana IT University':{min:2500000, max:2500000, cur:'KZT', src:'https://astanait.edu.kz/ru/bachelor', what:g('бакалавриат, 2026/27','бакалавриат, 2026/27','bachelor’s, 2026/27')},
  'Kazakh-German University':{min:2500000, max:2500000, cur:'KZT', src:'https://dku.kz/ru/stoimost-obucheniya-i-stipendii', what:g('базовая плата, фиксируется на весь срок; внутренние стипендии 15–50%','базалық ақы, бүкіл мерзімге бекітіледі; ішкі стипендиялар 15–50%','base fee, fixed for the whole programme; internal grants of 15–50%')},
  'Turan University':{min:1265000, max:1814700, cur:'KZT', src:'https://turan.edu.kz/en/tuition-fee', what:g('очно, 4 года, 2026/27; английское отделение дороже','күндізгі, 4 жыл, 2026/27; ағылшын бөлімі қымбатырақ','full-time, 4 years, 2026/27; the English branch costs more')},
  'Nazarbayev University':{min:7290000, max:7290000, cur:'KZT', src:'https://nu.edu.kz/admissions/fees-and-funding/', what:g('$15 000 по внутреннему курсу NU (486 ₸); медицина дороже','NU ішкі бағамы бойынша $15 000 (486 ₸); медицина қымбатырақ','$15,000 at NU’s internal rate (486 ₸); medicine costs more')},
  'International IT University':{min:1128000, max:1479000, cur:'KZT', src:'https://iitu.edu.kz/ru/articles/ac/bachelors-prices/', what:g('очно, 4 года, первый курс; год на странице не указан','күндізгі, 4 жыл, бірінші курс; бетте жылы көрсетілмеген','full-time, 4 years, year one; the page does not state the year')},
  'Shakarim University':{min:630000, max:840000, cur:'KZT', src:'https://shakarim.university/ru/page/preiskurant', what:g('граждане РК, 2026/27','ҚР азаматтары, 2026/27','citizens of Kazakhstan, 2026/27')},
  'Kozybayev University':{min:671550, max:1700000, cur:'KZT', src:'https://ku.edu.kz/ru/page/view?id=1588', what:g('очно, 2026/27; совместные программы — 2,5–5 млн ₸','күндізгі, 2026/27; бірлескен бағдарламалар — 2,5–5 млн ₸','full-time, 2026/27; joint programmes cost 2.5–5M ₸')},
  'Karaganda Medical University':{min:820000, max:1840000, cur:'KZT', src:'https://qmu.edu.kz/ru/postupayushchim/vysshee-obrazovanie/', what:g('по программам; год на странице не указан','бағдарламалар бойынша; бетте жылы көрсетілмеген','by programme; the page does not state the year')},
  'Heidelberg University':BW, 'Karlsruhe Institute of Technology':BW, 'University of Freiburg':BW, 'University of Mannheim':BW, 'University of Stuttgart':BW,
  'TU München':null, 'LMU München':null, 'Sciences Po':null, 'PSL University':null
};
