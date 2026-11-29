/* "Новости": olympiads, hackathons, contests, education fairs and summer schools for school students (checked
   November 2026). Each item: type, title, dates (from/to "YYYY-MM-DD", or month "YYYY-MM" when only the month is known),
   an optional deadline, where, who, a short text and the organiser's link.
   approx: true — the date is expected from past years or comes from a third-party listing; shown with "≈".
   Past items disappear by themselves. To add news: copy an item, change the fields, rebuild and deploy. */
import { isoOf, today } from '../lib/dates.js';

const g = (ru, kz, en) => ({ru, kz, en});

/* "2027-01" → the last day of that month, so a month-only item stays visible until the month is over. */
const endOfMonth = ym => { const [y, m] = ym.split('-').map(Number); return isoOf(new Date(y, m, 0)); };
export const dayOf = s => s.length === 7 ? endOfMonth(s) : s;
const newsEnd = n => n.to || n.from || (n.month ? endOfMonth(n.month) : '');
/* Sort key: the deadline while it is ahead, otherwise the start. */
const sortKey = (n, now) => n.deadline && dayOf(n.deadline) >= now ? dayOf(n.deadline) : n.from || (n.month ? n.month + '-01' : '');
/* Items that have not ended yet, the nearest first. */
export const upcomingNews = () => {
  const now = isoOf(today);
  return NEWS.filter(n => newsEnd(n) >= now).sort((a, b) => sortKey(a, now).localeCompare(sortKey(b, now)));
};

export const NEWS_TYPES = ['olymp', 'hack', 'contest', 'fair', 'school'];

export const NEWS = [
  {id:'yygs', type:'school', title:g('Yale Young Global Scholars — летняя школа Йеля','Yale Young Global Scholars — Йельдің жазғы мектебі','Yale Young Global Scholars — Yale summer programme'),
    month:'2027-06', approx:true, deadline:'2027-01-06', deadlineApprox:true,
    where:g('Йельский университет, США','Йель университеті, АҚШ','Yale University, USA'), who:g('Ученики 10–11 класса','10–11 сынып оқушылары','Grade 10–11 students'),
    text:g('Двухнедельные сессии летом: наука, политика, технологии. Есть финпомощь, в том числе полная.','Жазда екі апталық сессиялар: ғылым, саясат, технология. Қаржылай көмек бар, соның ішінде толық.','Two-week summer sessions in science, politics and technology. Financial aid, including full aid.'),
    url:'https://globalscholars.yale.edu/how-apply/application-deadlines'},
  {id:'ssp', type:'school', title:g('Summer Science Program — летняя научная программа','Summer Science Program — жазғы ғылыми бағдарлама','Summer Science Program'),
    month:'2027-07', approx:true, deadline:'2027-01', deadlineApprox:true,
    where:g('Университеты США','АҚШ университеттері','US universities'), who:g('Ученики 10–11 класса, сильные в математике и физике','Математика мен физикадан мықты 10–11 сынып оқушылары','Grade 10–11 students strong in maths and physics'),
    text:g('Шесть недель исследований по астрофизике, биохимии или генетике. Приём заявок откроется 4 января 2027; для иностранцев срок раньше — в январе.','Астрофизика, биохимия немесе генетика бойынша алты апталық зерттеу. Өтінімдер 2027 жылғы 4 қаңтарда ашылады; шетелдіктерге мерзім ертерек — қаңтарда.','Six weeks of research in astrophysics, biochemistry or genomics. Applications open on 4 January 2027; the international deadline is earlier, in January.'),
    url:'https://ssp.org/application/'},
  {id:'izho', type:'olymp', title:g('Международная Жаутыковская олимпиада','Халықаралық Жаутықов олимпиадасы','International Zhautykov Olympiad'),
    month:'2027-01', approx:true,
    where:g('Казахстан','Қазақстан','Kazakhstan'), who:g('Школьники, математика, физика, информатика','Оқушылар: математика, физика, информатика','School students: maths, physics, computer science'),
    text:g('Одна из главных олимпиад региона: в 2026 году прошла 10–15 января в Алматы. Отбор — через школу и областные этапы.','Аймақтағы басты олимпиадалардың бірі: 2026 жылы 10–15 қаңтарда Алматыда өтті. Іріктеу — мектеп пен облыстық кезеңдер арқылы.','One of the region’s main olympiads; in 2026 it took place on 10–15 January in Almaty. Selection goes through schools and regional rounds.'),
    url:'https://izho.kz/'},
  {id:'hack-school', type:'hack', title:g('Республиканский хакатон для школьников','Оқушыларға арналған республикалық хакатон','National hackathon for school students'),
    month:'2027-01', approx:true,
    where:g('Астана, Astana Hub','Астана, Astana Hub','Astana, Astana Hub'), who:g('Команды школьников','Оқушылар командалары','School teams'),
    text:g('Astana Hub и Astana IT University. В 2026 году отбор прошёл 10 января — больше 1000 участников. Следи за анонсом на странице события.','Astana Hub пен Astana IT University. 2026 жылы іріктеу 10 қаңтарда өтті — 1000-нан астам қатысушы. Анонсты іс-шара бетінен қадағала.','By Astana Hub and Astana IT University. In 2026 the qualifier was on 10 January with over 1,000 participants. Watch the event page for the announcement.'),
    url:'https://astanahub.com/ru/event/respublikanskii-khakaton-dlia-shkolnikov1770973516/'},
  {id:'technovation', type:'hack', title:g('Technovation Girls — приложение с AI для своего города','Technovation Girls — өз қалаңа AI қосымшасы','Technovation Girls — an AI app for your community'),
    from:'2026-10-11', to:'2027-05-05', deadline:'2027-03-11',
    where:g('Онлайн, весь мир','Онлайн, бүкіл әлем','Online, worldwide'), who:g('Девушки 8–18 лет, команды до 5 человек','8–18 жастағы қыздар, 5 адамға дейінгі командалар','Girls aged 8–18, teams of up to 5'),
    text:g('Регистрация команд — до 11 марта 2027, сдача проекта — до 5 мая. Победители едут на финал в США.','Командаларды тіркеу — 2027 жылғы 11 наурызға дейін, жобаны тапсыру — 5 мамырға дейін. Жеңімпаздар АҚШ-тағы финалға барады.','Team registration until 11 March 2027, project submission until 5 May. Winners travel to the final in the USA.'),
    url:'https://technovationchallenge.org/program-timeline'},
  {id:'fair-spring', type:'fair', title:g('Выставка зарубежного образования (весна)','Шетелде білім алу көрмесі (көктем)','Study abroad fair (spring)'),
    month:'2027-03', approx:true,
    where:g('Алматы и Астана','Алматы және Астана','Almaty and Astana'), who:g('Школьники и родители, вход свободный','Оқушылар мен ата-аналар, кіру тегін','Students and parents, free entry'),
    text:g('Представители вузов разных стран, консультации EducationUSA. В 2026 году весенняя выставка прошла 14 марта в Астане.','Әр елдің ЖОО өкілдері, EducationUSA кеңестері. 2026 жылы көктемгі көрме 14 наурызда Астанада өтті.','University representatives from many countries and EducationUSA advice. In 2026 the spring fair was on 14 March in Astana.'),
    url:'https://begingroup.com/country/kazakhstan'},
  {id:'resp-olymp', type:'olymp', title:g('Республиканская олимпиада по предметам — заключительный этап','Пәндік республикалық олимпиада — қорытынды кезең','National subject olympiad — final round'),
    month:'2027-04', approx:true,
    where:g('Казахстан, несколько областей','Қазақстан, бірнеше облыс','Kazakhstan, several regions'), who:g('Ученики 9–11 класса, прошедшие областной этап','Облыстық кезеңнен өткен 9–11 сынып оқушылары','Grade 9–11 students who passed the regional round'),
    text:g('Призёры получают преимущество при поступлении и путь в сборную на международные олимпиады.','Жүлдегерлер түсу кезінде артықшылық алады және халықаралық олимпиадаларға құрамаға жол ашылады.','Prize winners get an admission advantage and a path to the national team for international olympiads.'),
    url:'https://egov.kz/cms/ru/articles/2Frepublic_olimp'},
  {id:'skillset', type:'hack', title:g('Skillset AI Hackathon — школьный хакатон по ИИ','Skillset AI Hackathon — оқушыларға ЖИ хакатоны','Skillset AI Hackathon for school students'),
    month:'2027-05', approx:true,
    where:g('Казахстан','Қазақстан','Kazakhstan'), who:g('12–18 лет, команды до 3 человек','12–18 жас, 3 адамға дейінгі командалар','Ages 12–18, teams of up to 3'),
    text:g('В прошлый раз регистрация шла до конца апреля, сам хакатон — 17–18 мая. Регистрирует команду капитан.','Өткен жолы тіркеу сәуірдің соңына дейін жүрді, хакатон — 17–18 мамыр. Команданы капитан тіркейді.','Last time registration ran until the end of April and the hackathon was on 17–18 May. The team captain registers the team.'),
    url:'https://astanahub.com/ru/event/skillset-ai-hackathon-2025-respublikanskii-ai-khakaton-po-primeneniiu-tekhnologii-iskusstvennogo-intellekta-ii'},
  {id:'isef', type:'contest', title:g('Regeneron ISEF — мировая ярмарка научных проектов','Regeneron ISEF — ғылыми жобалардың әлемдік жәрмеңкесі','Regeneron ISEF — international science and engineering fair'),
    from:'2027-05-08', to:'2027-05-14',
    where:g('Лос-Анджелес, США','Лос-Анджелес, АҚШ','Los Angeles, USA'), who:g('8–11 класс, через национальный конкурс научных проектов','8–11 сынып, ұлттық ғылыми жобалар байқауы арқылы','Grades 8–11, via the national science projects competition'),
    text:g('Крупнейший конкурс школьных исследований: призы до $75 000. Попасть можно, победив в аффилированном национальном конкурсе.','Мектеп зерттеулерінің ең ірі байқауы: жүлделер $75 000-ға дейін. Аффилиирленген ұлттық байқауда жеңіп қатысуға болады.','The largest pre-college research competition, with prizes up to $75,000. You qualify by winning an affiliated national fair.'),
    url:'https://www.societyforscience.org/isef/'},
  {id:'gitex', type:'fair', title:g('GITEX AI Kazakhstan — выставка технологий','GITEX AI Kazakhstan — технологиялар көрмесі','GITEX AI Kazakhstan — technology exhibition'),
    from:'2027-06-08', to:'2027-06-09', approx:true,
    where:g('Алматы, «Атакент»','Алматы, «Атакент»','Almaty, Atakent'), who:g('Всем, кто интересуется IT и ИИ','IT мен ЖИ-ге қызығатындардың бәріне','Anyone interested in IT and AI'),
    text:g('Большая выставка ИИ и стартапов: компании, инвесторы, выступления. Даты — по анонсу, проверь перед поездкой.','ЖИ мен стартаптардың үлкен көрмесі: компаниялар, инвесторлар, баяндамалар. Күндері — анонс бойынша, бармас бұрын тексер.','A large AI and start-up exhibition with companies, investors and talks. Dates are from the announcement; check before you go.'),
    url:'https://www.nur.kz/technologies/internet/2458418-gitex-ai-kazakhstan-2027-uskorit-masshtabnoe-vnedrenie-ii-na-fone-mnogomilliardnyh-investiciy-v-tehnologii-regiona/'},
  {id:'ioai', type:'olymp', title:g('Международная олимпиада по искусственному интеллекту (IOAI)','Жасанды интеллект бойынша халықаралық олимпиада (IOAI)','International Olympiad in Artificial Intelligence (IOAI)'),
    from:'2027-07-04', to:'2027-07-10',
    where:g('Сингапур','Сингапур','Singapore'), who:g('Школьники, отбор через национальную олимпиаду','Оқушылар, ұлттық олимпиада арқылы іріктеу','School students, selected via the national olympiad'),
    text:g('Четвёртая IOAI. Казахстан проводил её в 2026 году и участвует в отборе.','Төртінші IOAI. Қазақстан оны 2026 жылы өткізді және іріктеуге қатысады.','The 4th IOAI. Kazakhstan hosted it in 2026 and takes part in the selection.'),
    url:'https://ioai-official.org/singapore-2027/'},
  {id:'imo', type:'olymp', title:g('Международная математическая олимпиада (IMO)','Халықаралық математикалық олимпиада (IMO)','International Mathematical Olympiad (IMO)'),
    from:'2027-07-16', to:'2027-07-26',
    where:g('Будапешт, Венгрия','Будапешт, Венгрия','Budapest, Hungary'), who:g('Сборная Казахстана, отбор через республиканскую олимпиаду','Қазақстан құрамасы, республикалық олимпиада арқылы іріктеу','Kazakhstan team, selected via the national olympiad'),
    text:g('Главная олимпиада по математике. Медаль IMO высоко ценят лучшие вузы мира.','Математикадан басты олимпиада. IMO медалін әлемнің үздік ЖОО-лары жоғары бағалайды.','The main maths olympiad; an IMO medal is highly valued by top universities.'),
    url:'https://www.imo-official.org/'},
  {id:'ibo', type:'olymp', title:g('Международная биологическая олимпиада (IBO)','Халықаралық биология олимпиадасы (IBO)','International Biology Olympiad (IBO)'),
    from:'2027-07-18', to:'2027-07-25', approx:true,
    where:g('Варшава, Польша','Варшава, Польша','Warsaw, Poland'), who:g('Сборная Казахстана','Қазақстан құрамасы','Kazakhstan team'),
    text:g('Отбор — через республиканскую олимпиаду и сборы. Даты по сторонним источникам.','Іріктеу — республикалық олимпиада мен жиындар арқылы. Күндері басқа дереккөздерден.','Selection via the national olympiad and training camps. Dates from third-party sources.'),
    url:'https://www.ibo-info.org/'},
  {id:'icho', type:'olymp', title:g('Международная химическая олимпиада (IChO)','Халықаралық химия олимпиадасы (IChO)','International Chemistry Olympiad (IChO)'),
    from:'2027-07-19', to:'2027-07-28', approx:true,
    where:g('Тайбэй','Тайбэй','Taipei'), who:g('Сборная Казахстана','Қазақстан құрамасы','Kazakhstan team'),
    text:g('59-я IChO. Отбор — через республиканскую олимпиаду и сборы.','59-шы IChO. Іріктеу — республикалық олимпиада мен жиындар арқылы.','The 59th IChO. Selection via the national olympiad and training camps.'),
    url:'https://en.wikipedia.org/wiki/International_Chemistry_Olympiad'},
  {id:'ipho', type:'olymp', title:g('Международная физическая олимпиада (IPhO)','Халықаралық физика олимпиадасы (IPhO)','International Physics Olympiad (IPhO)'),
    month:'2027-07', approx:true,
    where:g('Саудовская Аравия','Сауд Арабиясы','Saudi Arabia'), who:g('Сборная Казахстана','Қазақстан құрамасы','Kazakhstan team'),
    text:g('57-я IPhO. Точные даты организаторы ещё не объявили.','57-ші IPhO. Нақты күндерін ұйымдастырушылар әлі жарияламады.','The 57th IPhO. Exact dates are not announced yet.'),
    url:'https://www.ipho-new.org/'},
  {id:'ioi', type:'olymp', title:g('Международная олимпиада по информатике (IOI)','Информатикадан халықаралық олимпиада (IOI)','International Olympiad in Informatics (IOI)'),
    month:'2027-08', approx:true,
    where:g('Потсдам, Германия','Потсдам, Германия','Potsdam, Germany'), who:g('Сборная Казахстана','Қазақстан құрамасы','Kazakhstan team'),
    text:g('Проводит Институт Хассо Платтнера. Обычно проходит в августе; точные даты — на сайте IOI 2027.','Хассо Платтнер институты өткізеді. Әдетте тамызда өтеді; нақты күндері — IOI 2027 сайтында.','Hosted by the Hasso Plattner Institute; usually in August — exact dates on the IOI 2027 site.'),
    url:'https://ioi2027.de/'},
  {id:'breakthrough', type:'contest', title:g('Breakthrough Junior Challenge — видео о науке','Breakthrough Junior Challenge — ғылым туралы видео','Breakthrough Junior Challenge — a science video'),
    month:'2027-09', approx:true, deadline:'2027-09-15', deadlineApprox:true,
    where:g('Онлайн','Онлайн','Online'), who:g('13–18 лет','13–18 жас','Ages 13–18'),
    text:g('Снимаешь видео до 2 минут, объясняющее идею из науки или математики. Главный приз — $250 000 на учёбу.','Ғылым немесе математикадағы идеяны түсіндіретін 2 минутқа дейінгі видео түсіресің. Бас жүлде — оқуға $250 000.','Make a video of up to 2 minutes explaining an idea in science or maths. Top prize: a $250,000 scholarship.'),
    url:'https://breakthroughjuniorchallenge.org/'},
  {id:'spaceapps', type:'hack', title:g('NASA Space Apps Challenge','NASA Space Apps Challenge','NASA Space Apps Challenge'),
    month:'2027-10', approx:true,
    where:g('Весь мир, в том числе Алматы и Астана','Бүкіл әлем, соның ішінде Алматы мен Астана','Worldwide, including Almaty and Astana'), who:g('Все желающие, школьникам — с командой и наставником','Қалағандардың бәрі, оқушыларға — командамен және тәлімгермен','Everyone; school students with a team and a mentor'),
    text:g('Двухдневный хакатон по задачам NASA. Обычно в начале октября.','NASA есептері бойынша екі күндік хакатон. Әдетте қазанның басында.','A two-day hackathon on NASA challenges, usually in early October.'),
    url:'https://www.spaceappschallenge.org/'},
  {id:'conrad', type:'contest', title:g('Conrad Challenge — конкурс инновационных проектов','Conrad Challenge — инновациялық жобалар байқауы','Conrad Challenge — innovation competition'),
    month:'2027-10', approx:true, deadline:'2027-10-29', deadlineApprox:true,
    where:g('Онлайн, финал в Хьюстоне','Онлайн, финал Хьюстонда','Online, final in Houston'), who:g('13–18 лет, команды 2–5 человек','13–18 жас, 2–5 адамдық командалар','Ages 13–18, teams of 2–5'),
    text:g('Регистрация на сезон 2026–27 уже закрыта; следующая — примерно с конца августа до конца октября 2027.','2026–27 маусымына тіркеу жабылды; келесісі — шамамен тамыздың соңынан 2027 жылғы қазанның соңына дейін.','Registration for 2026–27 is closed; the next one runs roughly from late August to late October 2027.'),
    url:'https://conrad.spacecenter.org/'},
  {id:'fair-autumn', type:'fair', title:g('Выставка зарубежного образования (осень)','Шетелде білім алу көрмесі (күз)','Study abroad fair (autumn)'),
    month:'2027-10', approx:true,
    where:g('Алматы и Астана','Алматы және Астана','Almaty and Astana'), who:g('Школьники и родители, вход свободный','Оқушылар мен ата-аналар, кіру тегін','Students and parents, free entry'),
    text:g('Осенняя выставка вузов: удобно перед подачей документов. В 2026 году прошла 10–11 октября.','Күзгі ЖОО көрмесі: құжат тапсырар алдында ыңғайлы. 2026 жылы 10–11 қазанда өтті.','The autumn university fair — handy before applications. In 2026 it was on 10–11 October.'),
    url:'https://begingroup.com/country/kazakhstan'}
];
