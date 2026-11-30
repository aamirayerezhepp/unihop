/* What the bot answers. The student writes nothing to it except commands; it does not chat. */
const SITE = 'https://unihop-88ba6.web.app';
export const BOT = {
  ru:{
    hello:`Привет! Я Қоян из UniHop. Присылаю напоминания о дедлайнах, не чаще раза в день.\n\nЧтобы подключить, открой ${SITE}/#alerts, войди и нажми «Подключить Telegram».`,
    linked:'Готово, Telegram подключён. Напомню о важных сроках, не чаще раза в день.\n\nОтключить: /stop. Настройки — на сайте в «Уведомлениях».',
    badLink:`Эта ссылка уже не работает: она одноразовая и действует 15 минут. Открой ${SITE}/#alerts и нажми «Подключить Telegram» ещё раз.`,
    stopped:'Отключено. Больше ничего не пришлю, связь с твоим Telegram удалена. Включить снова можно на сайте.',
    notLinked:'Этот Telegram не подключён к UniHop, поэтому напоминаний и так нет.',
    help:`Я только присылаю напоминания, а сообщения не храню и не отвечаю на них. Отключить: /stop. Вопросы — Қояну на сайте: ${SITE}/#koyan`
  },
  kz:{
    hello:`Сәлем! Мен UniHop-тағы Қоянмын. Дедлайндар туралы еске саламын, күніне бір реттен жиі емес.\n\nҚосу үшін ${SITE}/#alerts бетін ашып, кіріп, «Telegram қосу» түймесін бас.`,
    linked:'Дайын, Telegram қосылды. Маңызды мерзімдерді еске саламын, күніне бір реттен жиі емес.\n\nӨшіру: /stop. Баптаулар — сайттағы «Хабарламалар» бетінде.',
    badLink:`Бұл сілтеме енді жұмыс істемейді: ол бір рет қана, 15 минут ішінде жарамды. ${SITE}/#alerts бетін ашып, «Telegram қосу» түймесін қайта бас.`,
    stopped:'Өшірілді. Енді ештеңе жібермеймін, Telegram-ыңмен байланыс жойылды. Сайттан қайта қосуға болады.',
    notLinked:'Бұл Telegram UniHop-қа қосылмаған, сондықтан еске салулар онсыз да келмейді.',
    help:`Мен тек еске салулар жіберемін, хабарламаларды сақтамаймын және оларға жауап бермеймін. Өшіру: /stop. Сұрақтарды сайттағы Қоянға қой: ${SITE}/#koyan`
  },
  en:{
    hello:`Hi! I'm Qoyan from UniHop. I send deadline reminders, at most once a day.\n\nTo connect, open ${SITE}/#alerts, sign in and press “Connect Telegram”.`,
    linked:'Done, Telegram is connected. I will remind you of important dates, at most once a day.\n\nTo switch off: /stop. Settings are on the site, in Notifications.',
    badLink:`This link no longer works: it can be used once, within 15 minutes. Open ${SITE}/#alerts and press “Connect Telegram” again.`,
    stopped:'Switched off. I will send nothing more, and the link to your Telegram has been deleted. You can connect again on the site.',
    notLinked:'This Telegram is not connected to UniHop, so there are no reminders.',
    help:`I only send reminders; I do not keep messages or answer them. To switch off: /stop. Ask Qoyan on the site: ${SITE}/#koyan`
  }
};
