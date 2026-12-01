/* "Истории поступивших". A real story needs {consentAt:'YYYY-MM-DD', adult:true} or {consentAt, parentConsentAt}, a first name or a
   changed name, and no surname, contacts or documents (scripts/test-growth.mjs checks the consent fields).
   A story with example:true is made up and shown with the "example" tag: no universities, scores or sums in it, so it cannot be
   taken for a fact. Remove the examples when there are real stories. */
const g = (ru, kz, en) => ({ru, kz, en});

/* Where students send a story (an https link, for example to a form). Empty = not accepted yet. */
export const STORY_LINK = '';

export const STORY_QUESTIONS = [
  g('Откуда ты и в каком классе начал(а) готовиться?', 'Қай жерденсің және дайындықты қай сыныпта бастадың?', 'Where are you from and in which grade did you start?'),
  g('Куда и на какую программу поступил(а)?', 'Қайда және қандай бағдарламаға түстің?', 'Where and for which programme were you admitted?'),
  g('Что было самым сложным?', 'Ең қиыны не болды?', 'What was the hardest part?'),
  g('Что помогло больше всего?', 'Ең көп не көмектесті?', 'What helped most?'),
  g('Как оплачиваешь учёбу: грант, стипендия, семья? (по желанию)', 'Оқуды қалай төлейсің: грант, стипендия, отбасы? (қаласаң)', 'How do you pay for it: grant, scholarship, family? (optional)'),
  g('Что посоветуешь тем, кто поступает сейчас?', 'Қазір түсетіндерге не кеңес бересің?', 'What would you advise those applying now?')
];

export const STORIES = [
  {id:'ex-kz', example:true, title:g('Грант в Казахстане', 'Қазақстандағы грант', 'A grant in Kazakhstan'),
    who:g('Областной центр', 'Облыс орталығы', 'A regional centre'),
    qa:[
      [0, g('Из областного центра, готовиться начала в начале 11 класса.', 'Облыс орталығынанмын, дайындықты 11-сыныптың басында бастадым.', 'From a regional centre; I started at the beginning of Grade 11.')],
      [2, g('Профильный предмет: пробные тесты долго не росли.', 'Бейіндік пән: сынақ тесттердің нәтижесі көпке дейін өспеді.', 'The specialised subject: my mock results did not grow for a long time.')],
      [3, g('План по неделям и разбор ошибок после каждого пробного.', 'Апталық жоспар және әр сынақтан кейін қателерді талдау.', 'A weekly plan and going through my mistakes after each mock.')],
      [5, g('Смотри баллы прошлого года по своей группе программ, а не «в среднем».', '«Орташа» емес, өз бағдарлама тобың бойынша өткен жылғы балдарды қара.', 'Look at last year’s scores for your programme group, not the average.')]
    ]},
  {id:'ex-eu', example:true, title:g('Бакалавриат в Европе', 'Еуропадағы бакалавриат', 'A bachelor’s in Europe'),
    who:g('Большой город', 'Үлкен қала', 'A big city'),
    qa:[
      [0, g('Из большого города, английский начал подтягивать в 9 классе.', 'Үлкен қаладанмын, ағылшын тілін 9-сыныпта жақсарта бастадым.', 'From a big city; I started working on my English in Grade 9.')],
      [2, g('Понять, хватает ли аттестата или нужен подготовительный год.', 'Аттестат жеткілікті ме, әлде дайындық жылы керек пе — соны түсіну.', 'Finding out whether the school certificate is enough or a preparatory year is needed.')],
      [3, g('Письма в приёмные комиссии: отвечали быстрее, чем я думал.', 'Қабылдау комиссияларына хат жазу: ойлағанымнан тезірек жауап берді.', 'Writing to admission offices: they answered faster than I expected.')],
      [5, g('Переводы документов делай заранее: на них ушло больше всего времени.', 'Құжат аудармасын алдын ала жаса: ең көп уақыт соған кетті.', 'Translate your documents early: that took the most time.')]
    ]},
  {id:'ex-no', example:true, title:g('Сначала отказ, потом зачисление', 'Алдымен бас тарту, кейін қабылдау', 'First a refusal, then an offer'),
    who:g('Село', 'Ауыл', 'A village'),
    qa:[
      [0, g('Из села, о вузах за рубежом узнала в 10 классе.', 'Ауылданмын, шетел ЖОО-лары туралы 10-сыныпта білдім.', 'From a village; I learned about universities abroad in Grade 10.')],
      [2, g('Первый отказ: казалось, что всё закончилось.', 'Алғашқы бас тарту: бәрі біткендей көрінді.', 'The first refusal: it felt like the end.')],
      [3, g('В списке были и «надёжные» варианты, и я поговорила об этом с близкими.', 'Тізімде «сенімді» нұсқалар да болды, бұл туралы жақындарыммен сөйлестім.', 'My list also had safe options, and I talked about it with my family.')],
      [5, g('Не подавай только в один вуз.', 'Бір ғана ЖОО-ға тапсырма.', 'Do not apply to one university only.')]
    ]}
];

/* A story may be shown when it is marked as an example or has the consents. */
export const storyOk = s => s.example === true || !!(s.consentAt && (s.adult === true || s.parentConsentAt));
export const shownStories = () => STORIES.filter(storyOk);
