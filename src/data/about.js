/* "О проекте": who made UniHop, in the author's own words (sent on 16 December 2026, Russian; Kazakh and English are
   translations to check). An empty field is not shown, so the page never displays a placeholder.
   contact: an https link or a mailto: address the author agreed to publish. */
const g = (ru, kz, en) => ({ru, kz, en});

export const CREATOR = {
  name:g('Амира Ережеп', 'Әмира Ережеп', 'Amira Yerezhep'),
  city:g('Алматы', 'Алматы', 'Almaty'),
  school:g('Гимназия № 105 имени О. Джандосова, 11 класс', 'О. Жандосов атындағы № 105 гимназия, 11-сынып', 'Gymnasium No. 105 named after O. Dzhandosov, Grade 11'),
  hobbies:g('Гитара и музыка, рисование, бег', 'Гитара және музыка, сурет салу, жүгіру', 'Guitar and music, drawing, running'),
  applying:g('Сейчас поступает в университеты Канады и Великобритании.', 'Қазір Канада мен Ұлыбритания университеттеріне түсуге дайындалып жүр.', 'Currently applying to universities in Canada and the United Kingdom.'),
  /* what came before UniHop */
  before:[
    g('Музыкальная школа № 5 имени Мукана Тулебаева — диплом с отличием', 'Мұқан Төлебаев атындағы № 5 музыка мектебі — үздік диплом', 'Mukan Tulebayev Music School No. 5 — diploma with honours'),
    g('Республиканские конкурсы гитаристов: гран-при и 1 места (2023, 2025)', 'Республикалық гитарашылар байқаулары: Гран-при және 1-орындар (2023, 2025)', 'National guitar competitions: Grand Prix and 1st places (2023, 2025)'),
    g('Городские конкурсы по гитаре: 1 и 2 места (2024–2025)', 'Қалалық гитара байқаулары: 1 және 2-орындар (2024–2025)', 'City guitar competitions: 1st and 2nd places (2024–2025)'),
    g('Городские олимпиады по сольфеджио и музыкальной литературе: 1 и 2 места (2023–2025)', 'Сольфеджио және музыка әдебиеті бойынша қалалық олимпиадалар: 1 және 2-орындар (2023–2025)', 'City olympiads in solfeggio and music literature: 1st and 2nd places (2023–2025)'),
    g('Всероссийская олимпиада по сольфеджио: 1 место (2024)', 'Сольфеджио бойынша Бүкілресейлік олимпиада: 1-орын (2024)', 'All-Russian Solfeggio Olympiad: 1st place (2024)'),
    g('Олимпиада «Акбота»: 2 место (2026)', '«Ақбота» олимпиадасы: 2-орын (2026)', 'Akbota Olympiad: 2nd place (2026)'),
    g('Олимпиада по географии, районный этап: 3 место', 'География олимпиадасы, аудандық кезең: 3-орын', 'Geography Olympiad, district round: 3rd place'),
    g('Волонтёр международного лагеря Get Camp — рекомендательное письмо от GetEducation', 'Get Camp халықаралық лагерінің волонтері — GetEducation ұсыным хаты', 'Volunteer at the Get Camp international camp — recommendation letter from GetEducation'),
    g('Волонтёр международного музыкального тренинга для детей с ограниченными возможностями — рекомендательное письмо и сертификат', 'Мүмкіндігі шектеулі балаларға арналған халықаралық музыкалық тренингтің волонтері — ұсыным хат пен сертификат', 'Volunteer at an international music training for children with disabilities — recommendation letter and certificate'),
    g('Участие в TED Talk — сертификат', 'TED Talk-қа қатысу — сертификат', 'TED Talk participation — certificate'),
    g('St Clare’s: презентация и выступление «Bridging the senses» — сертификат', 'St Clare’s: «Bridging the senses» презентациясы мен баяндамасы — сертификат', 'St Clare’s: presentation and talk “Bridging the senses” — certificate')
  ],
  contact:'',              // e.g. 'mailto:…' or 'https://t.me/…' — not given yet
  contactLabel:''
};
export const hasCreator = () => !!CREATOR.name.ru.trim();
