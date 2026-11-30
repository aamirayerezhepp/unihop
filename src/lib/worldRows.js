/* Rows of src/data/world.js: [name, country, site, logo file, Russian name, Kazakh name]; the last two exist only for part of KZ, KG, UZ, RU. */
export const foldName = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/ł/g, 'l');
export const worldRow = ([n, c, d = '', logo = '', ru = '', kk = '']) => ({n, c, d, logo, ru, kk, s:foldName([n, d, ru, kk].join(' '))});
/* The second line under the list name: Wikidata names are sometimes former ones, so they never replace the title. */
export const worldAlt = (r, lang) => (lang === 'ru' ? r.ru : lang === 'kz' ? r.kk || r.ru : '') || '';
