/* Programmes added after their official pages were read, on 30 November 2026 (see programs.js for the shape and the rule).
   Every value below was found in the text of the page in its `src`; what the pages do not state is in `unknown`.
   Unread drafts live in drafts/programs2027-unread.js and are not imported by the site. */
const g = (ru, kz, en) => ({ru, kz, en});
const CHECKED = '2026-11-30';
const UNK = {
  living:g('расходы на жизнь', 'тұрмыс шығындары', 'living costs'),
  kz:g('как оценивают аттестат Казахстана', 'Қазақстан аттестатын қалай бағалайтыны', 'how a Kazakhstan certificate is assessed'),
  year:g('учебный год, к которому относится плата', 'ақы қай оқу жылына жататыны', 'the academic year the fee applies to')
};
const P = o => ({level:'bachelor', intake:2027, start:null, duration:null, funding:[], unknown:[], checked:CHECKED, ...o,
  req:{exams:[], other:[], english:null, ...o.req}, costs:{tuition:null, living:null, ...o.costs}});
const dl = (key, label, date, src, extra = {}) => ({key, label, date, confirmed:true, src, ...extra});

const VSE = 'https://ibb.vse.cz/admission-process/entrance-exam/';
const PD = 'https://apply.unipd.it/courses/course/27-psychological-science';
const CU = 'https://constructor.university/admission-aid/application-information-undergraduate', CUF = 'https://constructor.university/admission-aid/financing-undergraduate';
const DCS = 'https://edu.unideb.hu/p/computer-science-bsc', DMD = 'https://edu.unideb.hu/page.php?id=51', DAP = 'https://edu.unideb.hu/p/application-and-admission';
const COR = 'https://www.uni-corvinus.hu/post/landing-page/application/application-information/?lang=en', CORF = 'https://www.uni-corvinus.hu/post/landing-page/application/fees-and-costs/?lang=en', CORP = 'https://www.uni-corvinus.hu/post/landing-page/bachelors/bsc-in-international-business/?lang=en';
const XJ = 'https://www.xjtlu.edu.cn/en/admissions/ug/global/entry-requirements', XJF = 'https://www.xjtlu.edu.cn/en/admissions/global/fees-and-scholarships';
const KOZ = 'https://www.kozminski.edu.pl/en/programs/undergraduate-programs-bachelor/bachelor-management';
const B2_DEB = g('Сертификат B2, полученный на экзамене с наблюдением. Освобождают, если школа была на английском.', 'Бақылаумен тапсырылған B2 сертификаты. Мектеп ағылшынша болса, босатады.', 'A B2 certificate from a proctored exam. Exempt if your school was taught in English.');

export const PROGRAMS_2027 = [
  P({id:'vse-ibb', uni:'Prague University of Economics and Business', alt:'ВШЭ Прага VŠE Чехия', country:'cz', region:'eu', city:'Praha',
    name:'International Business (IBB)', field:['biz'], lang:['en'], start:'2027-09-01',
    req:{school:{},
      language:{text:g('Сертификат английского не нужен: уровень проверяют на собеседовании, рекомендуют B2.', 'Ағылшын сертификаты керек емес: деңгейді сұхбатта тексереді, B2 ұсынылады.', 'No English certificate is needed: it is checked at the interview; B2 is recommended.')},
      exams:[{name:g('Онлайн-собеседование', 'Онлайн-сұхбат', 'Online interview'), date:null, src:VSE,
        text:g('В начале марта, в MS Teams, пять тем опубликованы заранее. До 100 баллов; нужно не меньше 50% в каждой части и минимум, который установит декан.', 'Наурыздың басында, MS Teams-те, бес тақырып алдын ала жарияланған. 100 балға дейін; әр бөлімнен кемінде 50% және декан белгілейтін ең төменгі балл керек.', 'Early March, on MS Teams, with five topics published in advance. Up to 100 points; at least 50% in each part and the Dean’s minimum.')}]},
    costs:{tuition:{amount:6000, currency:'EUR', per:'year', year:'2027/28', src:'https://ibb.vse.cz/admission-process/tuition-fee/'}},
    deadlines:[dl('apply', g('Подача заявки', 'Өтініш беру', 'Application'), '2027-02-28', VSE)],
    afterMissed:g('Если места останутся, объявят второй этап.', 'Орын қалса, екінші кезең жарияланады.', 'If places remain, a second round is announced.'),
    links:{program:'https://ibb.vse.cz/admission-process/', admission:VSE}, unknown:[UNK.living, UNK.kz]}),

  P({id:'unipd-psy', uni:'University of Padua', alt:'Падуя Padova Италия', country:'it', region:'eu', city:'Padova',
    name:'Psychological Science', field:['psy'], lang:['en'], start:'2027-10-01', duration:g('3 года (180 ECTS)', '3 жыл (180 ECTS)', '3 years (180 ECTS)'),
    req:{school:{any:{status:'check', src:PD, text:g('Требования к аттестату зависят от страны — смотри список по странам на сайте вуза.', 'Аттестатқа талап елге байланысты — ЖОО сайтындағы елдер тізімін қара.', 'Certificate requirements depend on the country — see the university’s country list.')}},
      language:{text:g('Английский B2 или равный; баллы и освобождения — в списке вуза.', 'Ағылшын B2 немесе тең деңгей; балдар мен босату — ЖОО тізімінде.', 'English B2 or equivalent; scores and exemptions are on the university’s list.')},
      exams:[{name:g('Онлайн-тест на английском', 'Ағылшынша онлайн-тест', 'Online entry test in English'), date:null, text:g('Места ограничены, отбор по рейтингу.', 'Орын шектеулі, іріктеу рейтинг бойынша.', 'Limited places, selection by ranking.'), src:PD}],
      other:[g('45 мест для граждан не из ЕС, живущих за пределами Италии', 'Италиядан тыс тұратын ЕО-дан тыс азаматтарға 45 орын', '45 places for non-EU applicants living outside Italy')]},
    costs:{tuition:{amount:2950, currency:'EUR', per:'year', year:null, src:PD}},
    deadlines:[dl('apply', g('Подача для граждан не из ЕС (с 7 января)', 'ЕО-дан тыс азаматтардың өтініші (7 қаңтардан)', 'Non-EU call (from 7 January)'), '2027-03-07', PD)],
    links:{program:PD, admission:PD}, unknown:[UNK.living, g('дата и формат теста', 'тесттің күні мен форматы', 'test date and format'), g('стипендии', 'стипендиялар', 'scholarships')]}),

  P({id:'constructor-cs', uni:'Constructor University', alt:'Конструктор Бремен Jacobs Германия', country:'de', region:'eu', city:'Bremen',
    name:'Computer Science', field:['it'], lang:['en'],
    req:{school:{any:{status:'check', src:CU, text:g('Нужны оценки за 9–11 классы. Если аттестат не даёт права сразу поступить в вуз Германии, для зачисления могут попросить SAT/ACT.', '9–11 сынып бағалары керек. Аттестат Германия ЖОО-на бірден түсу құқығын бермесе, SAT/ACT сұралуы мүмкін.', 'Grades 9–11 are needed. If your certificate does not give direct admission in Germany, SAT/ACT may be required to enrol.')}},
      english:{ielts:6.5, sub:null, src:CU, alt:g('Или TOEFL iBT 90 (4.5 по новой шкале). Не нужен, если не меньше 6 лет учился(ась) только на английском.', 'Немесе TOEFL iBT 90 (жаңа шкалада 4.5). Кемінде 6 жыл тек ағылшынша оқысаң, керек емес.', 'Or TOEFL iBT 90 (4.5 on the new scale). Waived after at least 6 years taught only in English.')},
      other:[g('Разовый взнос €940 для граждан не из ЕС; ещё до €350 университетских сборов', 'ЕО-дан тыс азаматтарға бір реттік жарна €940; тағы €350-ге дейін университет алымы', 'One-time fee of €940 for non-EU students; plus university fees of up to €350')]},
    costs:{tuition:{amount:11925, currency:'EUR', per:'semester', year:'2027/28', src:CUF}},
    funding:[{id:'cu-merit', name:g('Стипендия за успеваемость', 'Үлгерім стипендиясы', 'Academic achievement scholarship'), tuition:false, living:false, competitive:true, src:CUF,
      text:g('По среднему баллу школы, рассматривают всех. Страницы вуза расходятся: «до €10 000» и «до €7 000». Часть платы можно отложить (Tuition Deferral).', 'Мектептің орташа балы бойынша, барлығы қаралады. ЖОО беттері әр түрлі: «€10 000 дейін» және «€7 000 дейін». Ақының бір бөлігін кейінге қалдыруға болады (Tuition Deferral).', 'By school GPA; everyone is considered. The university’s pages differ: “up to €10,000” and “up to €7,000”. Part of tuition can be deferred (Tuition Deferral).')}],
    deadlines:[dl('early', g('Early Action', 'Early Action', 'Early Action'), '2027-02-01', CU, {group:'round'}), dl('rolling', g('Конец приёма', 'Қабылдаудың соңы', 'Rolling admission ends'), '2027-07-31', CU, {group:'round'})],
    links:{program:'https://constructor.university/programs/undergraduate-education/computer-science', admission:CU, funding:CUF}, unknown:[UNK.living, UNK.kz]}),

  P({id:'unideb-cs', uni:'University of Debrecen', alt:'Дебрецен Венгрия', country:'hu', region:'eu', city:'Debrecen',
    name:'Computer Science, BSc', field:['it'], lang:['en'], start:'2027-09-01', duration:g('3 года (6 семестров)', '3 жыл (6 семестр)', '3 years (6 semesters)'),
    req:{school:{}, english:{ielts:5.5, sub:null, alt:B2_DEB, src:DCS},
      exams:[{name:g('Онлайн-экзамен по математике, письменный и устный', 'Математикадан онлайн-емтихан, жазбаша және ауызша', 'Online maths exam, written and oral'), date:null, text:null, src:DCS}],
      other:[g('Сборы: $150 за заявку и $350 за вступительную процедуру', 'Алымдар: өтінішке $150 және қабылдау рәсіміне $350', 'Fees: $150 application and $350 entrance procedure')]},
    costs:{tuition:{amount:7000, currency:'USD', per:'year', year:null, src:DCS}},
    fundingNote:g('Вуз пишет о стипендиях и скидках за успехи — размеры и сроки смотри на его странице стипендий.', 'ЖОО үлгерім үшін стипендия мен жеңілдіктер туралы жазады — мөлшері мен мерзімін стипендия бетінен қара.', 'The university mentions scholarships and merit discounts — see its scholarship page for amounts and dates.'),
    deadlines:[{key:'apply', label:g('Подача заявки', 'Өтініш беру', 'Application'), date:'2027-05-15', confirmed:false, src:DAP,
      note:g('Страницы вуза расходятся: 15 мая 2027 для всех программ и 15 июня (без года) для этой. Указан более ранний срок.', 'ЖОО беттері әр түрлі: барлық бағдарламаға 2027 жылғы 15 мамыр және осы бағдарламаға 15 маусым (жылсыз). Ертерегі көрсетілген.', 'The university’s pages differ: 15 May 2027 for all programmes and 15 June (no year) for this one. The earlier date is shown.')}],
    links:{program:DCS, admission:DAP}, unknown:[UNK.living, UNK.year, UNK.kz]}),

  P({id:'unideb-md', uni:'University of Debrecen', alt:'Дебрецен медицина врач Венгрия', country:'hu', region:'eu', city:'Debrecen',
    name:'Medicine, MD', field:['med'], lang:['en'], start:'2027-09-01', duration:g('6 лет (12 семестров)', '6 жыл (12 семестр)', '6 years (12 semesters)'),
    req:{school:{}, english:{ielts:5.5, sub:null, alt:B2_DEB, src:DMD},
      exams:[{name:g('Экзамен: биология и физика или химия', 'Емтихан: биология және физика немесе химия', 'Exam: biology and physics or chemistry'), date:null, src:DMD,
        text:g('Письменно и устно. Вместо него — пройти Basic Medicine Course в Дебрецене.', 'Жазбаша және ауызша. Оның орнына — Дебреценде Basic Medicine Course өту.', 'Written and oral. Or complete the Basic Medicine Course in Debrecen.')}],
      other:[g('Сборы: $150 за заявку и $350 за вступительную процедуру', 'Алымдар: өтінішке $150 және қабылдау рәсіміне $350', 'Fees: $150 application and $350 entrance procedure'), g('С третьего курса нужен базовый венгерский для общения с пациентами', 'Үшінші курстан пациенттермен сөйлесу үшін негізгі венгр тілі керек', 'Basic Hungarian is needed from year three to talk to patients')]},
    costs:{tuition:{amount:19500, currency:'USD', per:'year', year:null, src:DMD}},
    deadlines:[dl('apply', g('Набор на сентябрь 2027', '2027 жылғы қыркүйек қабылдауы', 'September 2027 intake'), '2027-05-15', DAP)],
    links:{program:DMD, admission:DAP}, unknown:[UNK.living, UNK.year, UNK.kz]}),

  P({id:'corvinus-ib', uni:'Corvinus University of Budapest', alt:'Корвинус Будапешт Венгрия', country:'hu', region:'eu', city:'Budapest',
    name:'International Business, BSc', field:['biz'], lang:['en'], start:'2027-09-01', duration:g('4 года (8 семестров, 240 ECTS)', '4 жыл (8 семестр, 240 ECTS)', '4 years (8 semesters, 240 ECTS)'),
    req:{school:{}, other:[g('Вступительные экзамены или освобождение от них; сбор за заявку €100', 'Қабылдау емтихандары немесе олардан босату; өтініш алымы €100', 'Entrance exams or an exemption; €100 application fee'), g('€500 из платы — невозвратный регистрационный взнос', 'Ақының €500-і — қайтарылмайтын тіркеу жарнасы', '€500 of the fee is a non-refundable registration fee')]},
    costs:{tuition:{amount:7000, currency:'EUR', per:'year', year:null, src:CORF}},
    deadlines:[dl('early', g('Ранняя подача', 'Ерте өтініш', 'Early bird'), '2027-01-20', COR, {group:'round'}), dl('final', g('Последний срок для тех, кому нужна виза', 'Виза керек болғандарға соңғы мерзім', 'Final deadline if you need a visa'), '2027-05-24', COR, {group:'round'})],
    links:{program:CORP, admission:COR, funding:CORF}, unknown:[UNK.living, UNK.kz, g('балл английского', 'ағылшын балы', 'the English score')]}),

  P({id:'xjtlu-cs', uni:"Xi'an Jiaotong-Liverpool University", alt:'XJTLU Сучжоу Китай', country:'cn', region:'asia', city:'Suzhou',
    name:'Computer Science and Technology', field:['it'], lang:['en'],
    req:{school:{any:{status:'check', src:XJ, text:g('На первый курс — в среднем не ниже «B» по всем и по профильным предметам; нужна математика.', 'Бірінші курсқа — барлық және бейіндік пәндерден орташа «B»-дан төмен емес; математика керек.', 'Year one: at least a B average in all and in relevant subjects; mathematics is required.')}},
      english:{ielts:5.0, sub:{l:4.5, r:4.5, s:4.5, w:4.5}, src:XJ, alt:g('Или TOEFL iBT 62. Сразу на второй курс — IELTS 6.5 (секции от 5.5).', 'Немесе TOEFL iBT 62. Бірден екінші курсқа — IELTS 6.5 (бөлімдер 5.5-тен).', 'Or TOEFL iBT 62. For year-two entry: IELTS 6.5 (5.5 in each section).')}},
    costs:{tuition:{amount:99000, currency:'CNY', per:'year', year:null, src:XJF}},
    funding:[{id:'xjtlu-ent', name:g('Входная стипендия XJTLU', 'XJTLU кіру стипендиясы', 'XJTLU entry scholarship'), tuition:false, living:false, competitive:true, src:XJF,
      deadline:{date:'2027-04-30', confirmed:true},
      text:g('До 50% платы в год за выдающуюся учёбу; нужно отметить интерес в заявке. Пять этапов: последний — 30 апреля 2027. Ещё 10% скидки, если до 31 марта 2027 подать все документы и получить предложение.', 'Үздік оқу үшін жылына ақының 50%-на дейін; өтініште қызығушылықты белгілеу керек. Бес кезең: соңғысы — 2027 жылғы 30 сәуір. 2027 жылғы 31 наурызға дейін барлық құжатты беріп, ұсыныс алсаң, тағы 10% жеңілдік.', 'Up to 50% of tuition a year for outstanding results; mark your interest in the application. Five rounds, the last on 30 April 2027. Another 10% off if you submit everything and receive an offer by 31 March 2027.')}],
    deadlines:[], links:{program:'https://www.xjtlu.edu.cn/en/study/undergraduate/computer-science-and-technology', admission:XJ, funding:XJF},
    unknown:[UNK.living, UNK.kz, g('общий срок подачи на 2027 год', '2027 жылға жалпы өтініш мерзімі', 'the general 2027 application deadline')]}),

  P({id:'kozminski-mgmt', uni:'Kozminski University', alt:'Козьминский Варшава Польша', country:'pl', region:'eu', city:'Warszawa',
    name:'Management', field:['biz'], lang:['en'], duration:g('3 года (6 семестров)', '3 жыл (6 семестр)', '3 years (6 semesters)'),
    req:{school:{any:{status:'check', src:KOZ, text:g('Считают оценки по трём предметам аттестата: нужно не меньше 350 баллов. Аттестат — с переводом и подтверждением NAWA или нострификацией.', 'Аттестаттың үш пәнінің бағасы есептеледі: кемінде 350 балл керек. Аттестат — аудармамен және NAWA растауымен немесе нострификациямен.', 'Grades in three subjects are counted: at least 350 points. The certificate needs a translation and NAWA confirmation or nostrification.')}},
      english:{ielts:6.0, sub:null, src:KOZ, alt:g('Или TOEFL iBT 87, PTE Academic 59, Cambridge B2 First и другие из списка.', 'Немесе TOEFL iBT 87, PTE Academic 59, Cambridge B2 First және тізімдегі басқалар.', 'Or TOEFL iBT 87, PTE Academic 59, Cambridge B2 First and others on the list.')},
      other:[g('Если нужна виза, до её оформления оплачивают целый год; при отказе в визе плату возвращают', 'Виза керек болса, оны рәсімдегенге дейін бір жылды толық төлейді; виза берілмесе, ақы қайтарылады', 'If you need a visa, a full year is paid first; it is returned if the visa is refused'), g('Сбор за заявку 85 PLN', 'Өтініш алымы 85 PLN', '85 PLN admission fee')]},
    costs:{tuition:{amount:19400, currency:'PLN', per:'semester', year:null, src:KOZ}},
    fundingNote:g('19 400 PLN за семестр — на первом курсе; дальше 21 400 и 23 400.', 'Семестріне 19 400 PLN — бірінші курста; әрі қарай 21 400 және 23 400.', '19,400 PLN a semester is for year one; then 21,400 and 23,400.'),
    deadlines:[], links:{program:KOZ, admission:KOZ}, unknown:[UNK.living, UNK.year, g('срок подачи на 2027 год', '2027 жылға өтініш мерзімі', 'the 2027 application deadline')]})
];
