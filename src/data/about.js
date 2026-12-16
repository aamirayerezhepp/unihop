/* "О проекте": who made UniHop and how to reach them. Filled in by the author only; an empty field is not shown,
   so the page never displays a placeholder. contact: an https link or a mailto: address the author agreed to publish. */
const g = (ru, kz, en) => ({ru, kz, en});

export const CREATOR = {
  name:'',                 // first name and surname, as the author wants it shown
  city:g('', '', ''),
  school:g('', '', ''),    // school and grade, e.g. g('Школа-лицей № 1, 11 класс', '№ 1 мектеп-лицей, 11-сынып', 'School-Lyceum No. 1, Grade 11')
  bio:g('', '', ''),       // one line about the author
  why:g('', '', ''),       // why the author makes UniHop, in their own words
  contact:'',              // e.g. 'mailto:…' or 'https://t.me/…'
  contactLabel:''          // what the link shows, e.g. the address itself
};
export const hasCreator = () => !!CREATOR.name.trim();
