/* Words of the country pages (scripts/build-seo.mjs). No numbers here: every amount, score and date comes from src/data.
   facts: only statements that are already on the site (src/data/facts.js, reference.js), each with its source. */
const g = (ru, kk, en) => ({ru, kk, en});

export const COUNTRY_PAGES = [
  {slug:'germany', c:'de', name:g('Германия', 'Германия', 'Germany'), in:g('в Германии', 'Германияда', 'in Germany'), to:g('в Германию', 'Германияға', 'to Germany'),
    facts:[{t:g('Со школьным аттестатом СНГ обычно нужен Studienkolleg или 1–2 курса вуза дома.', 'ТМД аттестатымен әдетте Studienkolleg немесе елдегі ЖОО-ның 1–2 курсы керек.', 'With a CIS school certificate you usually need a Studienkolleg or 1–2 years at a university at home.'), src:'https://www.study-in-germany.de/'},
      {t:g('В большинстве госвузов учёба бесплатная, кроме Баварии и Баден-Вюртемберга для иностранцев.', 'Мемлекеттік ЖОО-лардың көбінде оқу тегін, шетелдіктер үшін Бавария мен Баден-Вюртемберг ғана басқаша.', 'Most public universities charge no tuition, except Bavaria and Baden-Württemberg for international students.'), src:'https://www.study-in-germany.de/'}]},
  {slug:'italy', c:'it', name:g('Италия', 'Италия', 'Italy'), in:g('в Италии', 'Италияда', 'in Italy'), to:g('в Италию', 'Италияға', 'to Italy'),
    facts:[{t:g('Региональные стипендии DSU назначают по доходу семьи; подача — через регион и вуз.', 'Өңірлік DSU стипендиялары отбасы табысына қарай беріледі; өтініш өңір мен ЖОО арқылы.', 'Regional DSU grants depend on family income; you apply through the region and the university.'), src:'https://www.universitaly.it/'}]},
  {slug:'hungary', c:'hu', name:g('Венгрия', 'Венгрия', 'Hungary'), in:g('в Венгрии', 'Венгрияда', 'in Hungary'), to:g('в Венгрию', 'Венгрияға', 'to Hungary'), facts:[]},
  {slug:'czechia', c:'cz', name:g('Чехия', 'Чехия', 'Czechia'), in:g('в Чехии', 'Чехияда', 'in Czechia'), to:g('в Чехию', 'Чехияға', 'to Czechia'),
    facts:[{t:g('В государственных вузах обучение на чешском бесплатное, на английском — платное.', 'Мемлекеттік ЖОО-ларда чех тілінде оқу тегін, ағылшын тілінде — ақылы.', 'At public universities study in Czech is free, in English it is paid.'), src:'https://cuni.cz/UKEN-372.html'}]},
  {slug:'poland', c:'pl', name:g('Польша', 'Польша', 'Poland'), in:g('в Польше', 'Польшада', 'in Poland'), to:g('в Польшу', 'Польшаға', 'to Poland'), facts:[]},
  {slug:'south-korea', c:'kr', name:g('Южная Корея', 'Оңтүстік Корея', 'South Korea'), in:g('в Южной Корее', 'Оңтүстік Кореяда', 'in South Korea'), to:g('в Южную Корею', 'Оңтүстік Кореяға', 'to South Korea'), facts:[]},
  {slug:'usa', c:'us', name:g('США', 'АҚШ', 'USA'), in:g('в США', 'АҚШ-та', 'in the USA'), to:g('в США', 'АҚШ-қа', 'to the USA'),
    facts:[{t:g('Во многие вузы подают через одну систему — Common App.', 'Көптеген ЖОО-ларға бір жүйе — Common App арқылы тапсырады.', 'Many universities take applications through one system, the Common App.'), src:'https://www.commonapp.org/'}]},
  {slug:'kazakhstan', c:'kz', name:g('Казахстан', 'Қазақстан', 'Kazakhstan'), in:g('в Казахстане', 'Қазақстанда', 'in Kazakhstan'), to:g('в вузы Казахстана', 'Қазақстан ЖОО-ларына', 'to universities in Kazakhstan'),
    facts:[{t:g('Государственный грант распределяют после ЕНТ, заявления подают летом.', 'Мемлекеттік грант ҰБТ-дан кейін бөлінеді, өтініш жазда беріледі.', 'State grants are awarded after the UNT; applications are in summer.'), src:'https://testcenter.kz/'}]}
];

export const T = {
  ru:{
    html:'ru', og:'ru_RU', home:'UniHop', hub:'Учёба по странам', hubTitle:'Учёба по странам: вузы, стоимость, стипендии',
    hubDesc:'Куда поступить после школы в Казахстане: страницы по странам с проверенными программами, стоимостью, стипендиями и ссылками на официальные источники.',
    hubLead:'Для каждой страны: проверенные программы, стоимость, стипендии и ссылки на источники. Если данных нет, так и написано.',
    title:x => `Учёба ${x.in} после школы: вузы, стоимость, стипендии`, h1:x => `Учёба ${x.in} после школы`,
    desc:x => `Как школьнику из Казахстана поступить ${x.to}: проверенные программы, стоимость в тенге, стипендии и сроки со ссылками на официальные источники.`,
    titleKz:'Поступление в вузы Казахстана: ЕНТ, гранты, стоимость', h1Kz:'Поступление в вузы Казахстана', descKz:'Баллы ЕНТ прошлого года по вузам, минимальные баллы, стоимость платного обучения и гранты для школьников Казахстана — со ссылками на источники.',
    lead:'Программы и суммы прочитаны на официальных сайтах, ссылка рядом. Знак «≈» — по прошлым годам или по неофициальному источнику. Перед подачей сверь всё на сайте вуза.',
    cta:'Узнать, какие вузы подходят мне', ctaSub:'Бесплатно, 10–12 вопросов, без регистрации.', all:'Все вузы мира', facts:'Важно знать', src:'источник',
    progs:'Проверенные программы', progsNote:'Требования и сроки прочитаны на сайтах вузов.', noProgs:'Проверенных программ по этой стране у нас пока нет. Ниже — вузы из предварительного подбора.',
    english:'Английский', school:'Аттестат', dates:'Сроки', tuition:'Учёба', living:'Жизнь', none:'не нашли, проверь на сайте вуза', noDates:'сроки не нашли, проверь на сайте вуза', approx:'по прошлым годам, проверь на сайте', passed:'срок прошёл', page:'Страница программы', checked:d => `Проверено ${d}`,
    per:{year:'в год', semester:'за семестр', month:'в месяц'}, free:'бесплатно', lang:'Язык обучения',
    cost:'Сколько стоит', costNone:'Официальную сумму расходов на жизнь для этой страны мы не нашли. Стоимость учёбы смотри у программ и на сайтах вузов.', costLive:'Жизнь, в год', costTui:'Учёба, в год', kzt:d => `Перевод в тенге по курсу Нацбанка на ${d}.`, rate:'курс', costUs:n => `Учёба: публикуемая цена для жителей других штатов, ${n} вузов из подбора. Иностранцам бывает дороже, финпомощь не учтена.`,
    costKz:'Платное обучение, в год', uni:'Вуз', sum:'Сумма',
    unt:'ЕНТ: с каких баллов давали грант', untNote:y => `≈ Итоги общего конкурса ${y} года по всем направлениям вуза. Источник неофициальный, это не прогноз. По специальностям баллы сильно отличаются — посмотри своё направление в тесте.`, untFrom:'Обычно от', untGr:'Грантов', untMin:'Официальные минимальные баллы', untSrc:'Список грантов', noCost:'Вузов, по которым официальная сумма не найдена, в таблице нет.',
    grants:'Стипендии', who:'Кому', when:'Когда', covers:'Что покрывает', noGrants:'Стипендий по этой стране в нашей базе пока нет. Посмотри сайт вуза.', site:'Сайт', grantNote:'Условия меняются каждый год: перед подачей сверь на официальном сайте.',
    unis:n => `Вузы в подборе UniHop: ${n}`, unisNote:'Это предварительный список, а не рейтинг. Подходит ли вуз тебе, покажет тест.', more:n => `и ещё ${n}`,
    next:'Что делать дальше', steps:['Пройди тест: он покажет «Мечту», «Реально» и «Надёжно».', 'Сохрани 2–4 варианта: сроки попадут в личный план.', 'Проверь требования на сайте вуза и начни с документов, которые готовятся дольше всего.'],
    other:'Другие страны', foot:d => `Данные на ${d}. UniHop — бесплатная платформа для школьников. Шансы — оценка, а не обещание.`, langs:'Язык', stories:'Истории поступивших'
  },
  kk:{
    html:'kk', og:'kk_KZ', home:'UniHop', hub:'Елдер бойынша оқу', hubTitle:'Елдер бойынша оқу: ЖОО-лар, құны, стипендиялар',
    hubDesc:'Қазақстандағы мектептен кейін қайда түсуге болады: елдер бойынша тексерілген бағдарламалар, құны, стипендиялар және ресми дереккөздер.',
    hubLead:'Әр ел бойынша: тексерілген бағдарламалар, құны, стипендиялар және дереккөздер. Дерек болмаса, солай жазылған.',
    title:x => `Мектептен кейін ${x.in} оқу: ЖОО-лар, құны, стипендиялар`, h1:x => `Мектептен кейін ${x.in} оқу`,
    desc:x => `Қазақстандық оқушы ${x.to} қалай түседі: тексерілген бағдарламалар, теңгемен құны, стипендиялар мен мерзімдер, ресми дереккөздерімен.`,
    titleKz:'Қазақстан ЖОО-ларына түсу: ҰБТ, гранттар, құны', h1Kz:'Қазақстан ЖОО-ларына түсу', descKz:'ЖОО-лар бойынша өткен жылғы ҰБТ балдары, ең төменгі балдар, ақылы оқу құны және гранттар — дереккөздерімен.',
    lead:'Бағдарламалар мен сомалар ресми сайттардан оқылған, сілтемесі қасында. «≈» белгісі — өткен жылдар немесе бейресми дереккөз бойынша. Тапсырар алдында бәрін ЖОО сайтынан тексер.',
    cta:'Маған қай ЖОО-лар сай келетінін білу', ctaSub:'Тегін, 10–12 сұрақ, тіркелусіз.', all:'Әлемнің барлық ЖОО-лары', facts:'Білген жөн', src:'дереккөз',
    progs:'Тексерілген бағдарламалар', progsNote:'Талаптар мен мерзімдер ЖОО сайттарынан оқылған.', noProgs:'Бұл ел бойынша тексерілген бағдарлама әзірге жоқ. Төменде — алдын ала іріктеудегі ЖОО-лар.',
    english:'Ағылшын тілі', school:'Аттестат', dates:'Мерзімдер', tuition:'Оқу', living:'Тұрмыс', none:'таппадық, ЖОО сайтынан тексер', noDates:'мерзімді таппадық, ЖОО сайтынан тексер', approx:'өткен жылдар бойынша, сайттан тексер', passed:'мерзімі өтті', page:'Бағдарлама беті', checked:d => `Тексерілген күні: ${d}`,
    per:{year:'жылына', semester:'семестріне', month:'айына'}, free:'тегін', lang:'Оқу тілі',
    cost:'Қанша тұрады', costNone:'Бұл ел бойынша тұрмыс шығындарының ресми сомасын таппадық. Оқу құнын бағдарламалардан және ЖОО сайттарынан қара.', costLive:'Тұрмыс, жылына', costTui:'Оқу, жылына', kzt:d => `Теңгеге Ұлттық банктің ${d} бағамы бойынша аударылды.`, rate:'бағам', costUs:n => `Оқу: басқа штат тұрғындарына жарияланған баға, іріктеудегі ${n} ЖОО. Шетелдіктерге қымбатырақ болуы мүмкін, қаржылай көмек есептелмеген.`,
    costKz:'Ақылы оқу, жылына', uni:'ЖОО', sum:'Сома',
    unt:'ҰБТ: грант қай балдан берілді', untNote:y => `≈ ${y} жылғы жалпы конкурс нәтижесі, ЖОО-ның барлық бағыттары бойынша. Дереккөз бейресми, болжам емес. Мамандықтар бойынша балдар қатты өзгереді — өз бағытыңды тесттен қара.`, untFrom:'Әдетте', untGr:'Гранттар', untMin:'Ресми ең төменгі балдар', untSrc:'Гранттар тізімі', noCost:'Ресми сомасы табылмаған ЖОО-лар кестеде жоқ.',
    grants:'Стипендиялар', who:'Кімге', when:'Қашан', covers:'Нені жабады', noGrants:'Бұл ел бойынша базамызда стипендия әзірге жоқ. ЖОО сайтын қара.', site:'Сайты', grantNote:'Шарттар жыл сайын өзгереді: тапсырар алдында ресми сайттан тексер.',
    unis:n => `UniHop іріктеуіндегі ЖОО-лар: ${n}`, unisNote:'Бұл алдын ала тізім, рейтинг емес. ЖОО саған сай ма — тест көрсетеді.', more:n => `және тағы ${n}`,
    next:'Әрі қарай не істеу керек', steps:['Тест тапсыр: ол «Арман», «Нақты» және «Сенімді» нұсқаларды көрсетеді.', '2–4 нұсқаны сақта: мерзімдері жеке жоспарға түседі.', 'Талаптарды ЖОО сайтынан тексеріп, ең ұзақ дайындалатын құжаттардан баста.'],
    other:'Басқа елдер', foot:d => `Деректер ${d} күнгі. UniHop — оқушыларға арналған тегін платформа. Мүмкіндік — баға, уәде емес.`, langs:'Тіл', stories:'Түскендердің оқиғалары'
  },
  en:{
    html:'en', og:'en_US', home:'UniHop', hub:'Study by country', hubTitle:'Study by country: universities, costs, scholarships',
    hubDesc:'Where to study after school in Kazakhstan: country pages with verified programmes, costs, scholarships and links to official sources.',
    hubLead:'For each country: verified programmes, costs, scholarships and links to sources. When there is no data, the page says so.',
    title:x => `Study ${x.in} after school: universities, costs, scholarships`, h1:x => `Study ${x.in} after school`,
    desc:x => `How a student from Kazakhstan can apply ${x.to}: verified programmes, costs in tenge, scholarships and dates with links to official sources.`,
    titleKz:'Universities in Kazakhstan: UNT, grants, costs', h1Kz:'Getting into a university in Kazakhstan', descKz:'Last year’s UNT grant scores by university, minimum scores, tuition fees and grants for school students in Kazakhstan, with sources.',
    lead:'Programmes and amounts were read on official websites, with a link next to them. “≈” means past years or an unofficial source. Check everything on the university website before applying.',
    cta:'Find which universities suit me', ctaSub:'Free, 10–12 questions, no registration.', all:'All universities of the world', facts:'Good to know', src:'source',
    progs:'Verified programmes', progsNote:'Requirements and dates were read on the university websites.', noProgs:'We have no verified programmes for this country yet. Below are universities from the preliminary list.',
    english:'English', school:'School certificate', dates:'Dates', tuition:'Tuition', living:'Living', none:'not found, check the university website', noDates:'dates not found, check the university website', approx:'from past years, check the website', passed:'date passed', page:'Programme page', checked:d => `Checked ${d}`,
    per:{year:'a year', semester:'a semester', month:'a month'}, free:'free', lang:'Language',
    cost:'What it costs', costNone:'We found no official amount of living costs for this country. See tuition in the programmes and on university websites.', costLive:'Living, a year', costTui:'Tuition, a year', kzt:d => `Converted to tenge at the National Bank rate of ${d}.`, rate:'rate', costUs:n => `Tuition: the published price for residents of other states, ${n} universities from our list. It may be higher for international students; financial aid is not included.`,
    costKz:'Paid study, a year', uni:'University', sum:'Amount',
    unt:'UNT: scores that received a grant', untNote:y => `≈ Results of the ${y} general competition over all programmes of a university. The source is unofficial; not a forecast. Scores differ a lot between programmes, so check your field in the test.`, untFrom:'Usually from', untGr:'Grants', untMin:'Official minimum scores', untSrc:'List of grants', noCost:'Universities without an official amount are not in the table.',
    grants:'Scholarships', who:'For whom', when:'When', covers:'Covers', noGrants:'There are no scholarships for this country in our database yet. See the university website.', site:'Website', grantNote:'Conditions change every year: check the official website before applying.',
    unis:n => `Universities in UniHop: ${n}`, unisNote:'A preliminary list, not a ranking. The test shows whether a university suits you.', more:n => `and ${n} more`,
    next:'What to do next', steps:['Take the test: it shows Reach, Target and Safety options.', 'Save 2–4 options: their dates go to your personal plan.', 'Check the requirements on the university website and start with the documents that take longest.'],
    other:'Other countries', foot:d => `Data as of ${d}. UniHop is a free platform for school students. Chances are an estimate, not a promise.`, langs:'Language', stories:'Admission stories'
  }
};
