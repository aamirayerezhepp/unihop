/* News, the world university directory and links to them (November 2026). */
import { plural } from '../lib/dates.js';
const num = (n, loc) => Number(n).toLocaleString(loc);
export const V6 = {
  ru:{
    'pf.unt':'ЕНТ', 'test.unt':'Балл', 'unt.note':'Для вузов Казахстана баллы на грант — за 2026 год, очная форма, общий конкурс. Это не прогноз: они меняются каждый год.', 'unt.src':'откуда баллы', 'unt.min':'минимальные баллы',
    'nav.news':'Новости', 'nav.unis':'Все вузы мира',
    'tile.news':'Ближайшие события', 'tile.unis':'Вузов в базе',
    'news.h1':'Новости', 'news.sub':'Олимпиады, хакатоны, конкурсы, выставки и летние школы — ближайшие сверху.',
    'news.filter':'Тип события', 'news.t.all':'Все', 'news.t.olymp':'Олимпиады', 'news.t.hack':'Хакатоны', 'news.t.contest':'Конкурсы', 'news.t.fair':'Выставки', 'news.t.school':'Летние школы',
    'news.one.olymp':'Олимпиада', 'news.one.hack':'Хакатон', 'news.one.contest':'Конкурс', 'news.one.fair':'Выставка', 'news.one.school':'Летняя школа',
    'news.where':'Где', 'news.who':'Для кого', 'news.deadline':'Подать до', 'news.left':w => `осталось ${w}`, 'news.more':'Сайт организатора',
    'news.empty':'Ближайших событий этого типа пока нет.',
    'news.note':'Даты со знаком ≈ — ожидаемые по прошлым годам или из анонсов; точные смотри на сайте организатора. Проверено в ноябре 2026.',
    'unis.h1':'Все вузы мира', 'unis.sub':(n, c) => `${num(n, 'ru')} ${plural(n, 'вуз', 'вуза', 'вузов')} и колледжей в ${c} странах: найди свой и добавь в список.`,
    'unis.search':'Поиск', 'unis.searchPh':'Название на английском или сайт, например «Bologna»', 'unis.country':'Страна', 'unis.allCountries':'Все страны',
    'unis.popular':'Популярные страны', 'unis.found':n => `Найдено: ${n}`, 'unis.more':n => `Показать ещё ${n}`,
    'unis.empty':'Ничего не нашлось. Попробуй написать название по-английски или выбрать другую страну.',
    'unis.note':'Здесь только названия и сайты: требования, сроки и стоимость смотри на сайте вуза. Шансы мы оцениваем для вузов из подбора.',
    'unis.source':'Список — открытые базы OpenAlex (CC0) и university-domains-list (Hipo, MIT); логотипы — из Wikidata и Wikimedia Commons, иначе значок сайта.',
    'pre.world':'Не нашёл свой вуз? Все вузы мира →',
    'cat.world':'из списка всех вузов мира, срок смотри на сайте', 'test.fieldOther':'Твоё направление', 'test.fieldOtherPh':'Например, кибербезопасность или анимация'
  },
  kz:{
    'pf.unt':'ҰБТ', 'test.unt':'Балл', 'unt.note':'Қазақстан ЖОО-ларының грант балдары — 2026 жыл, күндізгі бөлім, жалпы конкурс. Бұл болжам емес: жыл сайын өзгереді.', 'unt.src':'балдар қайдан', 'unt.min':'ең төменгі балдар',
    'nav.news':'Жаңалықтар', 'nav.unis':'Әлемнің барлық ЖОО-сы',
    'tile.news':'Жақын іс-шаралар', 'tile.unis':'Базадағы ЖОО',
    'news.h1':'Жаңалықтар', 'news.sub':'Олимпиадалар, хакатондар, байқаулар, көрмелер және жазғы мектептер — жақындары жоғарыда.',
    'news.filter':'Іс-шара түрі', 'news.t.all':'Барлығы', 'news.t.olymp':'Олимпиадалар', 'news.t.hack':'Хакатондар', 'news.t.contest':'Байқаулар', 'news.t.fair':'Көрмелер', 'news.t.school':'Жазғы мектептер',
    'news.one.olymp':'Олимпиада', 'news.one.hack':'Хакатон', 'news.one.contest':'Байқау', 'news.one.fair':'Көрме', 'news.one.school':'Жазғы мектеп',
    'news.where':'Қайда', 'news.who':'Кімге', 'news.deadline':'Тапсыру мерзімі', 'news.left':w => `${w} қалды`, 'news.more':'Ұйымдастырушы сайты',
    'news.empty':'Бұл түрдегі жақын іс-шаралар әзірге жоқ.',
    'news.note':'≈ белгісі бар күндер — өткен жылдар бойынша немесе анонстардан күтілетін күндер; нақтысын ұйымдастырушы сайтынан қара. 2026 жылғы қарашада тексерілді.',
    'unis.h1':'Әлемнің барлық ЖОО-сы', 'unis.sub':(n, c) => `${c} елдегі ${num(n, 'kk')} ЖОО және колледж: өзіңдікін тауып, тізімге қос.`,
    'unis.search':'Іздеу', 'unis.searchPh':'Ағылшынша атауы немесе сайты, мысалы «Bologna»', 'unis.country':'Ел', 'unis.allCountries':'Барлық елдер',
    'unis.popular':'Танымал елдер', 'unis.found':n => `Табылды: ${n}`, 'unis.more':n => `Тағы ${n} көрсету`,
    'unis.empty':'Ештеңе табылмады. Атауын ағылшынша жазып көр немесе басқа елді таңда.',
    'unis.note':'Мұнда тек атаулар мен сайттар: талаптарды, мерзімдер мен құнын ЖОО сайтынан қара. Мүмкіндіктерді іріктеудегі ЖОО-лар үшін бағалаймыз.',
    'unis.source':'Тізім — OpenAlex (CC0) және university-domains-list (Hipo, MIT) ашық базалары; логотиптер — Wikidata мен Wikimedia Commons-тан, болмаса сайт белгішесі.',
    'pre.world':'Өз ЖОО-ңды таппадың ба? Әлемнің барлық ЖОО-сы →',
    'cat.world':'әлемнің барлық ЖОО тізімінен, мерзімін сайттан қара', 'test.fieldOther':'Сенің бағытың', 'test.fieldOtherPh':'Мысалы, киберқауіпсіздік немесе анимация'
  },
  en:{
    'pf.unt':'UNT', 'test.unt':'Score', 'unt.note':'For Kazakhstan universities the grant scores are for 2026, full-time, general competition. Not a forecast: they change every year.', 'unt.src':'where the scores come from', 'unt.min':'minimum scores',
    'nav.news':'News', 'nav.unis':'All universities',
    'tile.news':'Upcoming events', 'tile.unis':'Universities in the base',
    'news.h1':'News', 'news.sub':'Olympiads, hackathons, contests, fairs and summer schools — the nearest first.',
    'news.filter':'Event type', 'news.t.all':'All', 'news.t.olymp':'Olympiads', 'news.t.hack':'Hackathons', 'news.t.contest':'Contests', 'news.t.fair':'Fairs', 'news.t.school':'Summer schools',
    'news.one.olymp':'Olympiad', 'news.one.hack':'Hackathon', 'news.one.contest':'Contest', 'news.one.fair':'Fair', 'news.one.school':'Summer school',
    'news.where':'Where', 'news.who':'Who', 'news.deadline':'Apply by', 'news.left':w => `${w} left`, 'news.more':'Organiser’s site',
    'news.empty':'No upcoming events of this type yet.',
    'news.note':'Dates with ≈ are expected from past years or announcements; check the organiser’s site for exact ones. Checked in November 2026.',
    'unis.h1':'All universities in the world', 'unis.sub':(n, c) => `${num(n, 'en')} universities and colleges in ${c} countries: find yours and add it to your list.`,
    'unis.search':'Search', 'unis.searchPh':'Name in English or website, e.g. “Bologna”', 'unis.country':'Country', 'unis.allCountries':'All countries',
    'unis.popular':'Popular countries', 'unis.found':n => `Found: ${n}`, 'unis.more':n => `Show ${n} more`,
    'unis.empty':'Nothing found. Try the English name or another country.',
    'unis.note':'Only names and websites here: check requirements, dates and costs on the university’s site. We estimate chances for the universities in your matches.',
    'unis.source':'The list comes from the open OpenAlex (CC0) and university-domains-list (Hipo, MIT) databases; logos from Wikidata and Wikimedia Commons, otherwise the site icon.',
    'pre.world':'Can’t find your university? All universities in the world →',
    'cat.world':'from the world list, check the deadline on the site', 'test.fieldOther':'Your field', 'test.fieldOtherPh':'For example, cybersecurity or animation'
  }
};
