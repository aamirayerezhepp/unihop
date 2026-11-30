/* DRAFTS — NOT VERIFIED, NOT USED BY THE SITE. Written on 29 November 2026 from search-engine summaries of the
   universities' sites, not by reading the pages; some lines come from general knowledge and have no source.
   Nothing here may be shown to students. A programme moves to ../programs2027.js only after its official pages
   are read and every value is checked against them; then delete it here. */
const g = (ru, kz, en) => ({ru, kz, en});
export const CHECKED_2027 = '2026-11-29';

const LAST = g('Срок прошлого набора — на 2027 год ещё не опубликован.', 'Өткен қабылдаудың мерзімі — 2027 жылға әлі жарияланбаған.', 'Last cycle’s date — not yet published for 2027.');
const ANY = src => ({any:{status:'check', src, text:g('Нужен аттестат о полном среднем образовании. Как вуз оценит аттестат Казахстана — уточни в приёмной комиссии.',
  'Жалпы орта білім туралы аттестат керек. ЖОО Қазақстан аттестатын қалай бағалайтынын қабылдау комиссиясынан нақтыла.',
  'You need a complete secondary school certificate. Ask admissions how they assess a Kazakhstan certificate.')}});
const U = {
  fee:g('стоимость обучения на 2027 год', '2027 жылғы оқу ақысы', 'tuition for 2027'),
  living:g('расходы на жизнь', 'тұрмыс шығындары', 'living costs'),
  deadline:g('срок подачи на 2027 год', '2027 жылға өтініш мерзімі', 'the 2027 application deadline'),
  ielts:g('точный балл IELTS', 'нақты IELTS балы', 'the exact IELTS score'),
  kz:g('как оценивают аттестат Казахстана', 'Қазақстан аттестатын қалай бағалайтыны', 'how a Kazakhstan certificate is assessed')
};
const eng = (ielts, sub, alt, src) => ({ielts, sub, alt, src});
const dl = (key, label, date, confirmed, src, extra = {}) => ({key, label, date, confirmed, src, ...(confirmed ? {} : {note:LAST}), ...extra});
const APPLY = g('Подача заявки', 'Өтініш беру', 'Application');
const P = o => ({level:'bachelor', intake:2027, start:null, duration:null, funding:[], unknown:[], checked:CHECKED_2027, ...o,
  req:{exams:[], other:[], ...o.req}, costs:{tuition:null, living:null, ...o.costs}});
const DSU = g('В Италии есть региональная стипендия по доходу семьи (DSU) — условия и сроки на сайте региона и вуза; для этой программы мы их не проверяли.',
  'Италияда отбасы табысына қарай аймақтық стипендия бар (DSU) — шарттары мен мерзімі аймақ пен ЖОО сайтында; бұл бағдарлама үшін тексермедік.',
  'Italy has a regional income-based grant (DSU) — terms and dates are on the region’s and university’s sites; we have not checked them for this programme.');
const SH = g('Можно попробовать Stipendium Hungaricum (учёба + общежитие + стипендия) — участвует ли эта программа, проверь в списке стипендии.',
  'Stipendium Hungaricum-ға тапсырып көруге болады (оқу + жатақхана + стипендия) — бұл бағдарлама қатыса ма, стипендия тізімінен тексер.',
  'You can try Stipendium Hungaricum (tuition + dorm + stipend) — check whether this programme is on the scholarship list.');
const KZ_GRANT = src => ({id:'kz-grant', name:g('Госгрант по ЕНТ', 'ҰБТ бойынша мемлекеттік грант', 'State grant by UNT'), tuition:true, living:null, competitive:true, countries:['kz'], src,
  text:g('Гранты распределяют по баллам ЕНТ в общем конкурсе; размер стипендии здесь не проверяли.', 'Гранттар ҰБТ балы бойынша жалпы конкурста бөлінеді; стипендия мөлшерін мұнда тексермедік.', 'Grants are awarded by UNT score in a national competition; we did not check the stipend amount.')});

export const PROGRAMS_2027 = [
  /* ---------- Italy ---------- */
  P({id:'unibo-bbe', uni:'University of Bologna', alt:'Болонья Bologna Италия', country:'it', region:'eu', city:'Bologna',
    name:'Business and Economics (BSc)', field:['biz', 'econ'], lang:['en'],
    req:{school:ANY('https://corsi.unibo.it/1cycle/CLaBE/how-to-enrol'),
      english:null, language:{text:g('Английский — минимум B1, конкретный уровень задаётся в ежегодном конкурсе.', 'Ағылшын тілі — кемінде B1, нақты деңгей жыл сайынғы конкурста белгіленеді.', 'English at least B1; the exact level is set in each year’s call.')},
      other:[g('Ограниченный приём: 32 места для граждан не из ЕС, живущих за рубежом.', 'Шектеулі қабылдау: шетелде тұратын ЕО-дан тыс азаматтарға 32 орын.', 'Restricted entry: 32 places for non-EU citizens living abroad.')]},
    fundingNote:g('Для иностранцев без итальянской справки ISEE минимум ≈ €700 в год, максимум зависит от дохода семьи. ' + DSU.ru, 'ISEE анықтамасы жоқ шетелдіктерге жылына кемінде ≈ €700, ең көбі отбасы табысына байланысты. ' + DSU.kz, 'Non-EU students without an Italian ISEE pay at least ≈ €700 a year; the maximum depends on family income. ' + DSU.en),
    links:{program:'https://www.unibo.it/en/study/first-and-single-cycle-degree/programme/2025/8965', admission:'https://corsi.unibo.it/1cycle/CLaBE/how-to-enrol', funding:'https://www.unibo.it/en/study/enrolment-fees-and-other-procedures/degree-programmes/tuition-fees-and-exemptions'},
    deadlines:[], unknown:[U.deadline, U.fee, U.ielts, U.living]}),

  P({id:'polimi-cse', uni:'Politecnico di Milano', alt:'Политехнический Милан Polimi Италия', country:'it', region:'eu', city:'Milano',
    name:'Computer Science and Engineering (BSc)', field:['it', 'eng'], lang:['en'],
    req:{school:ANY('https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/students-with-a-foreign-degree'),
      english:null, language:{text:g('Английский проверяют в разделе вступительного теста: меньше 24 правильных ответов — дополнительные обязательства по английскому.', 'Ағылшын тілін кіру тестінің бөлімі тексереді: 24-тен аз дұрыс жауап — ағылшын бойынша қосымша міндет.', 'English is checked in the admission test section: fewer than 24 correct answers means an extra English obligation.')},
      exams:[{name:g('Вступительный тест TOL (или TOLC-I, CEnT-S, SAT)', 'TOL кіру тесті (немесе TOLC-I, CEnT-S, SAT)', 'Admission test TOL (or TOLC-I, CEnT-S, SAT)'), date:null,
        text:g('Приём на английские программы идёт по отдельному рейтингу; запись на 2027/28 начинается в мае 2027, в четыре этапа.', 'Ағылшын бағдарламаларына қабылдау бөлек рейтингпен; 2027/28 жазылу 2027 жылғы мамырда төрт кезеңмен басталады.', 'English-taught programmes have their own ranking; enrolment for 2027/28 starts in May 2027 in four phases.'),
        src:'https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/engineering'}]},
    fundingNote:DSU,
    links:{program:'https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/engineering', admission:'https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/students-with-a-foreign-degree'},
    deadlines:[dl('docs', g('Загрузить аттестат', 'Аттестатты жүктеу', 'Upload the school diploma'), '2027-09-09', true, 'https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/students-with-a-foreign-degree')],
    unknown:[U.fee, U.living, g('даты этапов теста на 2027', '2027 тест кезеңдерінің күндері', 'the 2027 test round dates')]}),

  P({id:'sapienza-acsai', uni:'Sapienza University of Rome', alt:'Сапиенца Рим Италия', country:'it', region:'eu', city:'Roma',
    name:'Applied Computer Science and Artificial Intelligence (BSc)', field:['it'], lang:['en'],
    req:{school:ANY('https://www.uniroma1.it/en/pagina/international-student-office'),
      english:null, language:{text:g('Нужно «достаточное знание английского» — конкретный балл не указан.', '«Ағылшын тілін жеткілікті білу» керек — нақты балл көрсетілмеген.', '“Adequate knowledge of English” is required — no exact score is stated.')},
      exams:[{name:g('Отбор для иностранцев', 'Шетелдіктерге іріктеу', 'Selection for non-EU applicants'), date:null,
        text:g('В 2026/27: SAT выше 960 из 1600 (сдан после 1 января 2024) или CEnT-S; предварительный отбор на портале MoveIn, сбор €10.', '2026/27: SAT 1600-ден 960-тан жоғары (2024 жылғы 1 қаңтардан кейін) немесе CEnT-S; MoveIn порталында алдын ала іріктеу, алым €10.', 'In 2026/27: SAT above 960/1600 (taken after 1 January 2024) or CEnT-S; pre-selection on MoveIn, €10 fee.'),
        src:'https://www.uniroma1.it/sites/default/files/field_file_allegati/academic_requirements_movein_2026-2027_web.pdf'}]},
    fundingNote:DSU,
    links:{program:'https://corsidilaurea.uniroma1.it/en/course/33502', admission:'https://www.uniroma1.it/en/en/admissions'},
    deadlines:[dl('apply', APPLY, '2027-05-15', false, 'https://www.uniroma1.it/en/en/admissions')],
    unknown:[U.fee, U.living, U.ielts]}),

  P({id:'unime-da', uni:'University of Messina', alt:'Мессина Сицилия Италия', country:'it', region:'eu', city:'Messina',
    name:'Data Analysis (BSc)', field:['it', 'math'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://international.unime.it/study-us/application-and-admission', text:g('Нужен аттестат после 12 лет учёбы; минимальный средний балл зависит от страны — смотри таблицу вуза.', '12 жыл оқудан кейінгі аттестат керек; ең төменгі орташа балл елге байланысты — ЖОО кестесін қара.', 'You need a diploma after 12 years of school; the minimum grade depends on the country — see the university’s table.')}},
      english:null, language:{text:g('Нужен действующий сертификат знания языка; уровень для бакалавриата уточни.', 'Жарамды тіл сертификаты керек; бакалавриатқа деңгейін нақтыла.', 'A valid language certificate is required; check the level for the bachelor’s.')},
      other:[g('Сбор €40 за подачу (до двух заявок); подавать одновременно на портале UniME и Universitaly.', 'Өтініш алымы €40 (екі өтінішке дейін); UniME және Universitaly порталдарында бір уақытта беру.', '€40 fee (up to two applications); apply on the UniME portal and on Universitaly at the same time.')]},
    fundingNote:DSU,
    links:{program:'https://international.unime.it/study-us/application-and-admission', admission:'https://international.unime.it/study-us/how-enrol'},
    deadlines:[dl('apply', g('Окно для граждан не из ЕС (1–22 июля)', 'ЕО-дан тыс азаматтарға терезе (1–22 шілде)', 'Non-EU window (1–22 July)'), '2027-07-22', true, 'https://international.unime.it/study-us/application-and-admission')],
    unknown:[U.fee, U.living, U.ielts]}),

  /* ---------- Germany ---------- */
  P({id:'hsrw-iba', uni:'Rhine-Waal University of Applied Sciences', alt:'Hochschule Rhein-Waal Клеве Германия', country:'de', region:'eu', city:'Kleve',
    name:'International Business Administration (BA)', field:['biz'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://www.hochschule-rhein-waal.de/en/study/before-starting-university/application-process/guide-for-international-applicants', text:g('С иностранным аттестатом подают через uni-assist, не через портал вуза; признают ли аттестат РК без Studienkolleg — уточни в uni-assist.', 'Шетелдік аттестатпен uni-assist арқылы береді; ҚР аттестаты Studienkolleg-сіз мойындала ма — uni-assist-тен нақтыла.', 'With a foreign certificate you apply via uni-assist; check with uni-assist whether a Kazakhstan certificate is accepted without Studienkolleg.')}},
      english:null, language:{text:g('Английский на уровне B2 — список принимаемых сертификатов на сайте вуза.', 'Ағылшын B2 деңгейінде — қабылданатын сертификаттар тізімі ЖОО сайтында.', 'English at B2 level — accepted certificates are listed on the university site.')}},
    fundingNote:g('Государственный вуз Германии; плату и семестровый взнос для этой программы мы не подтвердили.', 'Германияның мемлекеттік ЖОО; бұл бағдарламаның ақысы мен семестрлік жарнасын растамадық.', 'A German public university; we have not confirmed the fees for this programme.'),
    links:{program:'https://www.hochschule-rhein-waal.de/en/faculties/communication-and-environment/degree-programmes/bachelor-degree-programmes/international', admission:'https://www.hochschule-rhein-waal.de/en/study/before-starting-university/application-process/guide-for-international-applicants'},
    deadlines:[dl('apply', g('Зимний семестр через uni-assist', 'Қысқы семестр, uni-assist', 'Winter semester via uni-assist'), '2027-07-15', false, 'https://www.hochschule-rhein-waal.de/en/academics/prospective-students/current-application-period/forms-and-deadlines')],
    unknown:[U.fee, U.living, U.ielts, U.kz]}),

  /* ---------- Hungary ---------- */
  P({id:'bme-cse', uni:'BME', alt:'Будапештский технический университет BME Венгрия', country:'hu', region:'eu', city:'Budapest',
    name:'Computer Science Engineering (BSc)', field:['it', 'eng'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://www.bme.hu/computer-science-engineering-bsc?language=en', text:g('Нужен аттестат со средним баллом от 70%.', 'Орташа балы 70%-дан жоғары аттестат керек.', 'You need a school certificate with an average of at least 70%.')}},
      english:eng(5.0, null, g('Уровень B2: IELTS от 5.0 или Cambridge B2 First.', 'B2 деңгейі: IELTS 5.0-ден немесе Cambridge B2 First.', 'B2 level: IELTS 5.0+ or Cambridge B2 First.'), 'https://www.bme.hu/computer-science-engineering-bsc?language=en'),
      exams:[{name:g('Электронный тест по математике и физике + устное интервью', 'Математика мен физикадан электронды тест + ауызша сұхбат', 'Online maths and physics test + recorded interview'), date:null, text:g('Нужно от 50%.', '50%-дан керек.', 'At least 50% is needed.'), src:'https://www.bme.hu/computer-science-engineering-bsc?language=en'}],
      prep:{needed:null, text:g('Если база по математике, физике или английскому слабая, могут направить на подготовительный год.', 'Математика, физика немесе ағылшын әлсіз болса, дайындық жылына жіберуі мүмкін.', 'With weak maths, physics or English you may be directed to a preparatory year.'), src:'https://www.bme.hu/computer-science-engineering-bsc?language=en'}},
    costs:{tuition:{amount:3200, currency:'EUR', per:'semester', year:null, src:'https://xplore.bme.hu/tuition-fees/'}},
    fundingNote:SH,
    links:{program:'https://www.bme.hu/computer-science-engineering-bsc?language=en', admission:'https://xplore.bme.hu/admission/'},
    deadlines:[dl('apply', g('Подача (1 апреля — 15 мая)', 'Өтініш (1 сәуір — 15 мамыр)', 'Application (1 April – 15 May)'), '2027-05-15', false, 'https://www.bme.hu/en/news/260407/bme-international-application-process-foreign-students')],
    unknown:[U.living]}),

  /* ---------- Czechia, Poland ---------- */
  P({id:'cvut-fit', uni:'Czech Technical University in Prague', alt:'ЧВУТ Чешский технический Прага FIT', country:'cz', region:'eu', city:'Praha',
    name:'Informatics (BSc, FIT)', field:['it'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://fit.cvut.cz/en/applicants/admissions-procedure/bachelor-study-program', text:g('Иностранный аттестат нужно официально признать (нострификация).', 'Шетелдік аттестатты ресми түрде мойындату керек (нострификация).', 'A foreign school certificate must be officially recognised.')}},
      english:null, language:{text:g('Сертификат английского уровня B2 или выше.', 'B2 немесе одан жоғары деңгейдегі ағылшын сертификаты.', 'An English certificate at B2 or above.')}},
    costs:{tuition:{amount:64000, currency:'CZK', per:'semester', year:null, src:'https://fit.cvut.cz/en/studies/study-guide/bachelor-and-master-study-program/tuition-fee-payment'}},
    links:{program:'https://fit.cvut.cz/en/applicants/admissions-procedure/bachelor-study-program', admission:'https://fit.cvut.cz/en/applicants/admissions-procedure/bachelor-study-program'},
    deadlines:[dl('apply', APPLY, '2027-03-31', false, 'https://fit.cvut.cz/en/applicants/admissions-procedure/bachelor-study-program')],
    unknown:[U.living, U.ielts]}),

  /* ---------- Netherlands ---------- */
  P({id:'eur-iba', uni:'Erasmus University Rotterdam', alt:'Эразмус Роттердам RSM Нидерланды', country:'nl', region:'eu', city:'Rotterdam',
    name:'International Business Administration (BSc)', field:['biz'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://www.eur.nl/en/bachelor/bachelor-international-business-administration/admission', text:g('Нужен диплом, равный нидерландскому VWO; есть ли аттестат РК в списке на 2027 — проверь в обзоре дипломов вуза.', 'Нидерландтық VWO-ға тең диплом керек; ҚР аттестаты 2027 тізімінде бар ма — ЖОО диплом шолуынан тексер.', 'You need a diploma equal to the Dutch VWO; check the university’s 2027 diploma overview for Kazakhstan.')}},
      english:eng(6.5, {l:6.0, r:6.0, s:6.0, w:6.0}, null, 'https://www.rsm.nl/fileadmin/Service_departments/Examination_board/BScIBA_-_TER_2024-2025.pdf'),
      other:[g('Ограниченный приём (numerus fixus): отбор — 75% оценки и 25% мотивация.', 'Шектеулі қабылдау (numerus fixus): іріктеу — 75% бағалар және 25% мотивация.', 'Numerus fixus: selection is 75% grades and 25% motivation.')]},
    fundingNote:g('Плата для студентов не из ЕЭЗ раньше была ≈ €15 200 в год; на 2027/28 сумму не подтвердили.', 'ЕЭА-дан тыс студенттерге ақы бұрын жылына ≈ €15 200 болған; 2027/28 сомасын растамадық.', 'The non-EEA fee used to be ≈ €15,200 a year; not confirmed for 2027/28.'),
    links:{program:'https://www.eur.nl/en/bachelor/bachelor-international-business-administration/admission', admission:'https://www.eur.nl/en/education/practical-matters/bachelor-admission-and-application/diploma-overview'},
    deadlines:[dl('apply', g('Подача через Studielink', 'Studielink арқылы өтініш', 'Apply via Studielink'), '2027-01-15', false, 'https://www.eur.nl/en/bachelor/bachelor-international-business-administration/facts-figures')],
    unknown:[U.fee, U.living, U.kz]}),

  /* ---------- Turkey ---------- */
  P({id:'bilkent-cs', uni:'Bilkent University', alt:'Билкент Анкара Турция', country:'tr', region:'tr', city:'Ankara',
    name:'Computer Engineering (BS)', field:['it', 'eng'], lang:['en'],
    req:{school:ANY('https://w3.bilkent.edu.tr/international/how-to-apply/'),
      english:eng(6.5, {l:5.5, r:5.5, s:5.5, w:5.5}, g('Или TOEFL iBT 87; без сертификата — языковая школа при вузе.', 'Немесе TOEFL iBT 87; сертификатсыз — ЖОО жанындағы тіл мектебі.', 'Or TOEFL iBT 87; without it — the university’s English school first.'), 'http://elt.bilkent.edu.tr/prospective/steps/'),
      exams:[{name:g('SAT, A-level, IB или медаль олимпиады', 'SAT, A-level, IB немесе олимпиада медалі', 'SAT, A-level, IB or an olympiad medal'), date:null,
        text:g('По странице прошлого набора: SAT от 1000 из 1600 или IB от 28; минимум не гарантирует поступление.', 'Өткен қабылдау беті бойынша: SAT 1600-ден 1000-нан немесе IB 28-ден; ең төменгі балл түсуге кепілдік бермейді.', 'From the last cycle’s page: SAT 1000/1600+ or IB 28+; minimums do not guarantee admission.'), src:'https://w3.bilkent.edu.tr/international/how-to-apply/'}],
      other:[g('Сбор за заявку $30.', 'Өтініш алымы $30.', '$30 application fee.')]},
    fundingNote:g('Плату и стипендии для иностранцев мы не нашли на страницах вуза — уточни в приёмной комиссии; есть Türkiye Bursları.', 'Шетелдіктерге ақы мен стипендияларды ЖОО беттерінен таппадық — қабылдау комиссиясынан нақтыла; Türkiye Bursları бар.', 'We found no fees or scholarships for internationals on the university pages — ask admissions; Türkiye Bursları exists.'),
    links:{program:'https://catalog.bilkent.edu.tr/dep/d11.html', admission:'https://w3.bilkent.edu.tr/international/how-to-apply/'},
    deadlines:[dl('apply', APPLY, '2027-07-12', false, 'https://w3.bilkent.edu.tr/international/how-to-apply/')],
    unknown:[U.fee, U.living, g('требования SAT на 2027', '2027 SAT талаптары', 'SAT requirements for 2027')]}),

  P({id:'metu-ceng', uni:'ODTÜ (METU)', alt:'ОДТЮ METU Ближневосточный технический Анкара Турция', country:'tr', region:'tr', city:'Ankara',
    name:'Computer Engineering (BS)', field:['it', 'eng'], lang:['en'],
    req:{school:ANY('https://iso.metu.edu.tr/en/required-documents'),
      english:null, language:{text:g('Обучение на английском; при недостаточном уровне — подготовительный год английского.', 'Оқу ағылшынша; деңгей жетпесе — ағылшын тілінің дайындық жылы.', 'Taught in English; a preparatory English year if your level is not enough.')},
      exams:[{name:g('SAT или другие экзамены из списка вуза', 'SAT немесе ЖОО тізіміндегі басқа емтихандар', 'SAT or other exams from the university list'), date:null,
        text:g('По документу прошлых лет: для инженерии SAT от 1200, математика от 700; на 2027 проверь требования.', 'Бұрынғы құжат бойынша: инженерияға SAT 1200-ден, математика 700-ден; 2027 талаптарын тексер.', 'From an older document: SAT 1200+, maths 700+ for engineering; check the 2027 requirements.'), src:'https://iso.metu.edu.tr/en/system/files/odtu_iso_requirements.pdf'}]},
    fundingNote:g('Приём иностранцев — раз в год, на осень. Плату для кампуса в Анкаре мы не нашли; есть Türkiye Bursları.', 'Шетелдіктерді қабылдау — жылына бір рет, күзге. Анкара кампусының ақысын таппадық; Türkiye Bursları бар.', 'International admission is once a year, for the fall. We found no fee for the Ankara campus; Türkiye Bursları exists.'),
    links:{program:'https://iso.metu.edu.tr/', admission:'https://iso.metu.edu.tr/en/required-documents'},
    deadlines:[dl('apply', APPLY, '2027-07-12', false, 'https://oidb.metu.edu.tr/en/metu-ankara-and-erdemli-campuses-2026-2027-academic-year-calendar')],
    unknown:[U.fee, U.living, U.ielts]}),

  /* ---------- United Kingdom ---------- */
  P({id:'man-cs', uni:'University of Manchester', alt:'Манчестер Великобритания', country:'uk', region:'uk', city:'Manchester',
    name:'Computer Science (BSc)', field:['it'], lang:['en'],
    req:{school:{kz:{status:'check', src:'https://www.manchester.ac.uk/study/international/country-specific-information/kazakhstan/entry-requirements/', text:g('С аттестатом РК сначала нужен признанный вузом Foundation (для научно-инженерного Foundation — средний 4.0 из 5 и от 4.0 по математике и физике). Напрямую — с A-level, IB или сертификатом NIS Grade 12.', 'ҚР аттестатымен алдымен ЖОО мойындаған Foundation керек (ғылыми-инженерлік Foundation үшін — 5-тен орташа 4.0, математика мен физикадан 4.0-ден). Тікелей — A-level, IB немесе NIS Grade 12 сертификатымен.', 'With a Kazakhstan Attestat you first need a recognised Foundation (for the science and engineering one: 4.0/5 overall, 4.0+ in maths and physics). Direct entry: A-level, IB or NIS Grade 12.')}},
      english:null, language:{text:g('Обычно выше B2; точный балл IELTS для Computer Science на странице факультета.', 'Әдетте B2-ден жоғары; Computer Science үшін нақты IELTS балы факультет бетінде.', 'Usually above B2; the exact IELTS for Computer Science is on the department page.')},
      prep:{needed:true, text:g('Foundation-год после аттестата РК.', 'ҚР аттестатынан кейін Foundation жылы.', 'A Foundation year after a Kazakhstan Attestat.'), src:'https://www.manchester.ac.uk/study/international/country-specific-information/kazakhstan/entry-requirements/'}},
    fundingNote:g('Плату для иностранцев на 2027 год мы не нашли; стипендий для бакалавров мало.', '2027 жылға шетелдіктердің ақысын таппадық; бакалаврларға стипендия аз.', 'We found no 2027 international fee; few scholarships for undergraduates.'),
    links:{program:'https://www.cs.manchester.ac.uk/study/international-students/country-specific-information/', admission:'https://www.manchester.ac.uk/study/international/country-specific-information/kazakhstan/entry-requirements/'},
    deadlines:[], unknown:[U.fee, U.living, U.ielts, U.deadline]}),

  P({id:'cov-bm', uni:'Coventry University', alt:'Ковентри Великобритания', country:'uk', region:'uk', city:'Coventry',
    name:'Business Management (BA), with Foundation Year', field:['biz'], lang:['en'],
    req:{school:{kz:{status:'check', src:'https://www.coventry.ac.uk/international-students-hub/entry-requirements/', text:g('С аттестатом РК — через Foundation Year (нужен аттестат с проходными оценками).', 'ҚР аттестатымен — Foundation Year арқылы (өту бағалары бар аттестат керек).', 'With a Kazakhstan Attestat — via the Foundation Year (pass grades needed).')}},
      english:eng(6.0, {l:5.5, r:5.5, s:5.5, w:5.5}, null, 'https://www.coventry.ac.uk/course-structure/ug/fbl/business-management-ba-hons/'),
      prep:{needed:true, text:g('Есть вариант программы с Foundation Year.', 'Бағдарламаның Foundation Year нұсқасы бар.', 'There is a version with a Foundation Year.'), src:'https://www.coventry.ac.uk/course-structure/ug/fbl/business-management-ba-hons/'}},
    links:{program:'https://www.coventry.ac.uk/course-structure/ug/fbl/business-management-ba-hons/', admission:'https://www.coventry.ac.uk/international-students-hub/entry-requirements/'},
    deadlines:[], unknown:[U.fee, U.living, U.deadline]}),

  /* ---------- USA, Canada ---------- */
  P({id:'asu-cs', uni:'Arizona State University', alt:'ASU Аризона США', country:'us', region:'us', city:'Tempe',
    name:'Computer Science (BS)', field:['it'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://admission.asu.edu/apply/international/first-year', text:g('Средний балл школы от 3.00 из 4 («B» и выше), законченный аттестат; у некоторых программ требования выше.', 'Мектептің орташа балы 4-тен 3.00-ден («B» және жоғары), аяқталған аттестат; кейбір бағдарламаларда талап жоғары.', 'School GPA 3.00/4 (“B”) or higher and a completed diploma; some programmes require more.')}},
      english:eng(6.0, null, g('Для инженерных школ раньше требовали 6.5 — уточни для Computer Science. Без сертификата возможен условный приём.', 'Инженерлік мектептерге бұрын 6.5 талап етілген — Computer Science үшін нақтыла. Сертификатсыз шартты қабылдау мүмкін.', 'Engineering schools used to require 6.5 — check for Computer Science. Conditional admission is possible without a certificate.'), 'https://admission.asu.edu/apply/international/undergrad/english-proficiency')},
    links:{program:'https://admission.asu.edu/apply/international/first-year', admission:'https://admission.asu.edu/apply/international/first-year'},
    deadlines:[], unknown:[U.fee, U.living, U.deadline]}),

  P({id:'uoft-cs', uni:'University of Toronto', alt:'Торонто Канада UofT', country:'ca', region:'ca', city:'Toronto',
    name:'Computer Science (BSc)', field:['it'], lang:['en'],
    req:{school:{kz:{status:'ok', src:'https://future.utoronto.ca/international-high-school-requirements-country?page=3', text:g('Для Казахстана минимум — аттестат о полном среднем образовании, плюс предметы программы.', 'Қазақстан үшін ең төменгі талап — жалпы орта білім аттестаты, оған қоса бағдарлама пәндері.', 'For Kazakhstan the minimum is the certificate of completed secondary education, plus programme prerequisites.')}},
      english:eng(6.5, {l:6.0, r:6.0, s:6.0, w:6.0}, g('Ниже — путь через International Foundation Program (IELTS 5.0–6.5).', 'Төмен болса — International Foundation Program арқылы (IELTS 5.0–6.5).', 'Lower scores: the International Foundation Program (IELTS 5.0–6.5).'), 'https://future.utoronto.ca/media/1080/download?inline='),
      grades:{min:null, text:g('Нужны математика и физика или химия; ориентир — оценки на уровне «low 90s» по канадской шкале.', 'Математика және физика немесе химия керек; бағдар — канадалық шкала бойынша «low 90s».', 'Maths and physics or chemistry required; the guide is “low 90s” on the Canadian scale.'), src:'https://future.utoronto.ca/media/1080/download?inline='}},
    links:{program:'https://future.utoronto.ca/media/1080/download?inline=', admission:'https://future.utoronto.ca/international-high-school-requirements-country?page=3'},
    deadlines:[dl('apply', APPLY, '2027-01-15', true, 'https://future.utoronto.ca/media/1080/download?inline='),
      dl('supp', g('Дополнительная анкета Computer Science', 'Computer Science қосымша сауалнамасы', 'Computer Science supplementary application'), '2027-02-01', true, 'https://future.utoronto.ca/media/1080/download?inline=')],
    fundingNote:g('Есть стипендия Lester B. Pearson по номинации школы; плату для иностранцев на 2027 не подтвердили.', 'Мектеп ұсынысы бойынша Lester B. Pearson стипендиясы бар; 2027 жылғы шетелдік ақыны растамадық.', 'The Lester B. Pearson scholarship exists by school nomination; the 2027 international fee is not confirmed.'),
    unknown:[U.fee, U.living]}),

  /* ---------- Need-based aid: Minerva, NYU Abu Dhabi ---------- */
  P({id:'minerva', uni:'Minerva University', alt:'Минерва Сан-Франциско США', country:'us', region:'us', city:'San Francisco',
    name:'Undergraduate (BA / BS)', field:['it', 'biz', 'psy', 'eng', 'law'], lang:['en'],
    req:{school:ANY('https://www.minerva.edu/undergraduate/admissions/'), english:null},
    funding:[{id:'minerva-aid', name:g('Финпомощь по нужде', 'Қажеттілікке қарай қаржылай көмек', 'Need-based financial aid'), tuition:null, living:null, competitive:false, separate:true,
      text:g('Доступна всем, независимо от гражданства; размер — по нужде семьи. Нужны CSS Profile и финансовые документы.', 'Азаматтығына қарамастан барлығына; мөлшері отбасы қажеттілігіне қарай. CSS Profile және қаржы құжаттары керек.', 'Open to all citizenships; the amount depends on need. CSS Profile and financial documents are required.'),
      src:'https://www.minerva.edu/undergraduate/financial-aid/'}],
    fundingNote:g('Полная стоимость 2027/28 по оценке вуза — ≈ $59 600 (учёба, проживание, жизнь).', '2027/28 толық құны ЖОО бағасы бойынша — ≈ $59 600 (оқу, тұру, тұрмыс).', 'Full 2027/28 cost per the university — ≈ $59,600 (tuition, housing, living).'),
    links:{program:'https://www.minerva.edu/undergraduate/admissions/', admission:'https://www.minerva.edu/apply/', funding:'https://www.minerva.edu/undergraduate/financial-aid/'},
    deadlines:[dl('ea', g('Early Action', 'Early Action', 'Early Action'), '2026-11-01', true, 'https://www.minerva.edu/apply/', {group:'round'}),
      dl('rd1', g('Regular Decision I', 'Regular Decision I', 'Regular Decision I'), '2027-01-05', true, 'https://www.minerva.edu/apply/', {group:'round'}),
      dl('rd2', g('Regular Decision II', 'Regular Decision II', 'Regular Decision II'), '2027-03-02', true, 'https://www.minerva.edu/apply/', {group:'round'})],
    unknown:[g('требования к английскому', 'ағылшын тіліне талаптар', 'English requirements')]}),

  P({id:'nyuad', uni:'NYU Abu Dhabi', alt:'NYUAD Нью-Йоркский университет Абу-Даби ОАЭ', country:'ae', region:'asia', city:'Abu Dhabi',
    name:'Undergraduate (BA / BS)', field:['it', 'biz', 'eng', 'psy', 'law', 'design', 'med'], lang:['en'],
    req:{school:ANY('https://nyuad.nyu.edu/en/apply/undergraduate/apply.html'),
      english:null, language:{text:g('Большинству, у кого английский не родной, нужен тест английского, даже после школы на английском. SAT/ACT — по желанию (до цикла 2027–28).', 'Ағылшын тілі ана тілі емес көпшілікке ағылшын тесті керек, тіпті ағылшын мектебінен кейін де. SAT/ACT — қалау бойынша (2027–28 циклге дейін).', 'Most non-native speakers should submit an English test, even after English-medium school. SAT/ACT optional through 2027–28.')},
      other:[g('Сбор $85, можно освобождение.', 'Алым $85, босатуға болады.', '$85 fee; waivers available.')]},
    funding:[{id:'nyuad-aid', name:g('Финпомощь по нужде', 'Қажеттілікке қарай қаржылай көмек', 'Need-based financial aid'), tuition:null, living:null, competitive:false, separate:true,
      text:g('Для иностранцев, независимо от гражданства; рассчитывают одинаково для Early и Regular. Нужен CSS Profile (до 10 ноября, 10 января или 1 февраля — по раунду).', 'Шетелдіктерге, азаматтығына қарамастан; Early және Regular үшін бірдей есептеледі. CSS Profile керек (раундқа қарай 10 қараша, 10 қаңтар немесе 1 ақпан).', 'For all citizenships; calculated the same for Early and Regular. CSS Profile due 10 November, 10 January or 1 February by round.'),
      src:'https://nyuad.nyu.edu/en/apply/undergraduate/scholarships-and-financial-aid/apply-for-financial-aid.html'}],
    links:{program:'https://nyuad.nyu.edu/en/apply/undergraduate/apply.html', admission:'https://nyuad.nyu.edu/en/apply/undergraduate/apply/selection-process.html', funding:'https://nyuad.nyu.edu/en/apply/undergraduate/scholarships-and-financial-aid.html'},
    deadlines:[dl('ed1', g('Early Decision I', 'Early Decision I', 'Early Decision I'), '2026-11-01', false, 'https://nyuad.nyu.edu/en/admissions/undergraduate/why-nyu-abu-dhabi/parents.html', {group:'round'}),
      dl('ed2', g('Early Decision II', 'Early Decision II', 'Early Decision II'), '2027-01-01', false, 'https://nyuad.nyu.edu/en/admissions/undergraduate/why-nyu-abu-dhabi/parents.html', {group:'round'}),
      dl('rd', g('Regular Decision', 'Regular Decision', 'Regular Decision'), '2027-01-05', false, 'https://nyuad.nyu.edu/en/admissions/undergraduate/why-nyu-abu-dhabi/parents.html', {group:'round'})],
    unknown:[U.ielts, U.fee, U.living]}),

  /* ---------- Asia ---------- */
  P({id:'taylors-cs', uni:"Taylor's University", alt:'Тейлорс Куала-Лумпур Малайзия', country:'my', region:'asia', city:'Subang Jaya',
    name:'Computer Science (BSc Hons)', field:['it'], lang:['en'],
    req:{school:{any:{status:'check', src:'https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html', text:g('Есть пути через Foundation или диплом; как засчитают аттестат РК — уточни.', 'Foundation немесе диплом арқылы жол бар; ҚР аттестатын қалай есептейтінін нақтыла.', 'Entry via Foundation or diploma routes; check how a Kazakhstan certificate counts.')}},
      english:eng(5.0, null, null, 'https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html')},
    fundingNote:g('Стоимость всей программы для иностранцев по странице вуза — ≈ $40 049. Есть стипендии Taylor’s за успеваемость (покрывают только обучение).', 'Шетелдіктерге бүкіл бағдарлама құны ЖОО беті бойынша — ≈ $40 049. Үлгерім үшін Taylor’s стипендиялары бар (тек оқуды өтейді).', 'The whole programme costs ≈ $40,049 for internationals per the university page. Taylor’s merit scholarships cover tuition only.'),
    links:{program:'https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html', funding:'https://university.taylors.edu.my/content/dam/taylorsrevamp/university/study/scholarships-and-financial-aid/undergraduate-studies/brochures/taylors-scholarships-and-bursaries-UG-brochure-2026-v26112025.pdf'},
    deadlines:[dl('feb', g('Начало: февраль', 'Басталуы: ақпан', 'Start: February'), '2027-02-01', true, 'https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html', {info:true}),
      dl('apr', g('Начало: апрель', 'Басталуы: сәуір', 'Start: April'), '2027-04-01', true, 'https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html', {info:true}),
      dl('sep', g('Начало: сентябрь', 'Басталуы: қыркүйек', 'Start: September'), '2027-09-01', true, 'https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html', {info:true})],
    unknown:[U.deadline, U.living]}),

  P({id:'apu-jp', uni:'Ritsumeikan Asia Pacific University', alt:'APU Рицумейкан Беппу Япония', country:'jp', region:'asia', city:'Beppu',
    name:'Asia Pacific Studies / International Management (English basis)', field:['biz', 'intl', 'tour'], lang:['en'],
    req:{school:ANY('https://admissions.apu.ac.jp/admissions/application_eligibility/'),
      english:eng(6.0, null, g('IELTS General Training не принимают; результаты — не старше 1 июня 2024 (для апреля 2027). Есть записанное онлайн-интервью.', 'IELTS General Training қабылданбайды; нәтиже 2024 жылғы 1 маусымнан ескі емес (2027 сәуір үшін). Жазылған онлайн-сұхбат бар.', 'IELTS General Training is not accepted; scores from 1 June 2024 or later (April 2027). A recorded interview is part of it.'), 'https://admissions.apu.ac.jp/admissions/application_eligibility/')},
    funding:[{id:'apu-red', name:g('Скидка на обучение APU', 'APU оқу жеңілдігі', 'APU tuition reduction scholarship'), tuition:null, living:null, competitive:true,
      text:g('До 100% платы за обучение; результаты приходят вместе с решением о приёме. По данным вуза, стипендию получают 94% иностранных студентов.', 'Оқу ақысының 100%-на дейін; нәтижесі қабылдау шешімімен бірге келеді. ЖОО дерегі бойынша стипендияны шетелдік студенттердің 94%-ы алады.', 'Up to 100% of tuition; results come with the admission decision. The university says 94% of international students receive one.'),
      src:'https://admissions.apu.ac.jp/costs_scholarships/before_enrollment/'}],
    fundingNote:g('Приём на апрель 2027 идёт с июня по октябрь 2026 — сроки зависят от страны; есть и набор на сентябрь 2027.', '2027 сәуірге қабылдау 2026 жылғы маусым–қазанда — мерзімі елге байланысты; 2027 қыркүйекке де қабылдау бар.', 'April 2027 applications run June–October 2026 and depend on the country; there is also a September 2027 intake.'),
    links:{program:'https://admissions.apu.ac.jp/admissions/', admission:'https://admissions.apu.ac.jp/admissions/application_schedule/', funding:'https://admissions.apu.ac.jp/costs_scholarships/before_enrollment/'},
    deadlines:[], unknown:[U.deadline, U.fee, U.living]}),

  /* ---------- Kazakhstan ---------- */
  P({id:'kbtu-is', uni:'KBTU', alt:'КБТУ Казахстанско-Британский технический университет Алматы', country:'kz', region:'kz', city:'Almaty',
    name:'Информационные системы (бакалавриат)', field:['it'], lang:['en'],
    req:{school:{kz:{status:'ok', src:'https://kbtu.edu.kz/ru/priemnaya-komissiya-bakalavriat', text:g('Аттестат + ЕНТ по 5 предметам (для конкурса грантов).', 'Аттестат + 5 пән бойынша ҰБТ (грант конкурсы үшін).', 'Attestat + UNT in 5 subjects (for the grant competition).')}},
      english:eng(5.5, null, g('Или TOEFL iBT 46, STEP KBTU B1, Duolingo.', 'Немесе TOEFL iBT 46, STEP KBTU B1, Duolingo.', 'Or TOEFL iBT 46, STEP KBTU B1, Duolingo.'), 'https://kbtu.edu.kz/ru/priemnaya-komissiya-bakalavriat'),
      other:[g('Студенческий взнос 40 000 ₸ за все 4 года; есть 3-летний трек University of London без ЕНТ.', 'Студенттік жарна барлық 4 жылға 40 000 ₸; ҰБТ-сыз University of London 3 жылдық трегі бар.', 'Student fee 40,000 ₸ for all 4 years; a 3-year University of London track without UNT exists.')]},
    funding:[KZ_GRANT('https://kbtu.edu.kz/ru/priemnaya-komissiya-bakalavriat')],
    links:{program:'https://kbtu.edu.kz/ru/shkoly/shkola-informatsionnykh-tekhnologij-i-inzhenerii/bakalavriat-shkoly-informatsionnykh-tekhnologij', admission:'https://kbtu.edu.kz/ru/priemnaya-komissiya-bakalavriat'},
    deadlines:[], unknown:[U.fee, g('проходной балл ЕНТ', 'ҰБТ өту балы', 'the UNT pass score'), U.deadline]}),

  P({id:'aitu-se', uni:'Astana IT University', alt:'AITU Астана IT', country:'kz', region:'kz', city:'Astana',
    name:'Software Engineering (бакалавриат, 3 года)', field:['it'], lang:['en'],
    duration:g('3 года', '3 жыл', '3 years'),
    req:{school:{kz:{status:'ok', src:'https://astanait.edu.kz/en/how-to-apply', text:g('ЕНТ: математика и информатика. В 2026 году минимум — 70 баллов на платное и 100 на грант (группа B057).', 'ҰБТ: математика және информатика. 2026 жылы ең төменгі — ақылыға 70, грантқа 100 балл (B057 тобы).', 'UNT: maths and computer science. In 2026 the minimum was 70 for paid and 100 for a grant (group B057).')}},
      english:null, language:{text:g('Обучение на английском; для иностранцев — B2 (IELTS/TOEFL, если есть).', 'Оқу ағылшынша; шетелдіктерге — B2 (IELTS/TOEFL болса).', 'Taught in English; B2 for international applicants (IELTS/TOEFL if available).')}},
    costs:{tuition:{amount:2500000, currency:'KZT', per:'year', year:null, src:'https://astanait.edu.kz/en/how-to-apply'}},
    funding:[KZ_GRANT('https://astanait.edu.kz/en/how-to-apply'),
      {id:'aitu-disc', name:g('Скидки AITU', 'AITU жеңілдіктері', 'AITU discounts'), tuition:false, living:false, competitive:false,
        text:g('10% при ранней подаче (до 20 июня); 30% платным студентам с GPA от 3.5.', 'Ерте өтінішке 10% (20 маусымға дейін); GPA 3.5-тен ақылы студенттерге 30%.', '10% for early application (by 20 June); 30% for paid students with GPA 3.5+.'), src:'https://astanait.edu.kz/en/how-to-apply'}],
    links:{program:'https://astanait.edu.kz/en/Software-Engineering-bachelor', admission:'https://astanait.edu.kz/en/how-to-apply'},
    deadlines:[dl('early', g('Ранняя подача (скидка 10%)', 'Ерте өтініш (10% жеңілдік)', 'Early application (10% off)'), '2027-06-20', false, 'https://astanait.edu.kz/en/early-admission'),
      dl('enrol', g('Конец приёма документов', 'Құжат қабылдаудың соңы', 'End of document intake'), '2027-08-25', false, 'https://astanait.edu.kz/en/how-to-apply')],
    unknown:[g('пороги ЕНТ на 2027', '2027 ҰБТ шегі', 'UNT thresholds for 2027')]}),

  P({id:'sdu-cs', uni:'SDU University', alt:'СДУ Сулейман Демирель Каскелен', country:'kz', region:'kz', city:'Kaskelen',
    name:'Computer Science (бакалавриат)', field:['it'], lang:['en'], duration:g('4 года (240 ECTS)', '4 жыл (240 ECTS)', '4 years (240 ECTS)'),
    req:{school:{kz:{status:'ok', src:'https://sdu.edu.kz/en/admission-3-2/', text:g('Аттестат; гранты и скидки — по баллам.', 'Аттестат; гранттар мен жеңілдіктер — балл бойынша.', 'Attestat; grants and discounts by score.')}},
      english:eng(5.5, {l:5.0, r:5.0, s:5.0, w:5.0}, g('Или сертификат SDU Language School B1, или свой экзамен SDU.', 'Немесе SDU Language School B1 сертификаты, немесе SDU өз емтиханы.', 'Or SDU Language School B1, or SDU’s own exam.'), 'https://sdu.edu.kz/en/admission-3-2/'),
      prep:{needed:null, text:g('Если английского не хватает — Foundation SDU (без ЕНТ); при IELTS от 6.5 вуз оплачивает экзамен.', 'Ағылшын жетпесе — SDU Foundation (ҰБТ-сыз); IELTS 6.5-тен болса, емтихан ақысын ЖОО төлейді.', 'Short on English — SDU Foundation (no UNT); with IELTS 6.5+ the university pays for the exam.'), src:'https://sdu.edu.kz/en/education-and-humanities/foundation-program/'}},
    funding:[KZ_GRANT('https://sdu.edu.kz/en/admission-3-2/')],
    links:{program:'https://sdu.edu.kz/en/computer-science-3/', admission:'https://sdu.edu.kz/en/admission-3-2/'},
    deadlines:[], unknown:[U.fee, U.deadline, g('пороги ЕНТ', 'ҰБТ шегі', 'UNT thresholds')]}),

  P({id:'kimep-bba', uni:'KIMEP University', alt:'КИМЭП Алматы бизнес', country:'kz', region:'kz', city:'Almaty',
    name:'Bachelor of Business Administration (BBA)', field:['biz', 'econ'], lang:['en'],
    req:{school:{kz:{status:'ok', src:'https://www.kimep.kz/about/files/2026/06/Catalog-2026-2027.pdf', text:g('Аттестат — основной документ.', 'Аттестат — негізгі құжат.', 'The Attestat is the main document.')}},
      english:eng(5.5, {l:5.0, r:5.0, s:5.0, w:5.0}, g('Или TOEFL iBT, Duolingo, PTE, Cambridge FCE; без сертификата — бесплатный онлайн-тест KEPT.', 'Немесе TOEFL iBT, Duolingo, PTE, Cambridge FCE; сертификатсыз — тегін KEPT онлайн-тесті.', 'Or TOEFL iBT, Duolingo, PTE, Cambridge FCE; without one — the free online KEPT test.'), 'https://www.kimep.kz/about/files/2026/06/Catalog-2026-2027.pdf')},
    funding:[{id:'kimep-sch', name:g('Стипендии KIMEP для поступающих', 'Түсушілерге KIMEP стипендиялары', 'KIMEP scholarships for new students'), tuition:null, living:false, competitive:true,
      text:g('В 2025 году: IELTS от 5.5 и средний балл аттестата от 4.5 из 5; сертификат английского — до 15 марта.', '2025 жылы: IELTS 5.5-тен және аттестаттың орташа балы 5-тен 4.5-тен; ағылшын сертификаты — 15 наурызға дейін.', 'In 2025: IELTS 5.5+ and a school GPA of 4.5/5+; English certificate by 15 March.'),
      deadline:{date:'2027-03-15', confirmed:false}, src:'https://kimep.kz/prospective-students/en/financial-aid/scholarships-for-newly-admitted-students/?citizenship=&degree=ugrad'}],
    links:{program:'https://www.kimep.kz/about/files/2026/06/Catalog-2026-2027.pdf', admission:'https://www.kimep.kz/files/Admission/admission_policy_en.pdf', funding:'https://kimep.kz/prospective-students/en/financial-aid/scholarships-for-newly-admitted-students/?citizenship=&degree=ugrad'},
    deadlines:[], unknown:[U.fee, U.deadline]})
];
