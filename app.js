// Still Here: page logic. Everything you may need to change is in CONFIG.
const CONFIG = {
  aiBarkeep: false,          // true after the "raccoon" server function has its API key (see supabase/functions/raccoon)
  xLink: 'https://x.com/STILL_HERE_BAR',   // official X (empty = button hidden)
  supabaseUrl: 'https://bddnexpjxyrsqxkhmuqi.supabase.co',
  supabaseKey: 'sb_publishable_9h0hnUnt1Q7WGxJpCR4qFw_niAJLgl9', // public key, safe for the site
  ca: '',   // the $STILLHERE token address. Empty = "soon" everywhere; put the address here at launch and the tag, the footer, the pump.fun link and the raccoon all switch
  tipAddress: '9ohwgzmQ2zFLRezJEZKJzybe3TWUZWWwDZCL6eYs1ABi',   // the team's Solana wallet for tips (empty = tips are closed)
  rules: { minSol: 0.035, minTxs: 20, minDays: 30 }, // shown in the modal; the server has its own copy in public.config
  pollMs: 45000,
  // Ads on the dance floor, one every 3-5 minutes, in turn. lines: up to 4 short lines (latin letters, digits, . : ! ? - % + /), url: where a click leads (https only).
  ads: [
    { lines: ['YOUR AD', 'COULD BE', 'HERE'], url: 'https://x.com/STILL_HERE_BAR' }
  ]
};
const PER_FLOOR = 100;

// ---------- texts ----------
const T = {
  en: {
    seat_btn: 'Take a seat', my_seat_btn: 'My seat',
    hero_html: 'Everyone left.<br><span>We\'re still here.</span>',
    sub: 'The party is over, the lights are low, the bar is almost empty. This is the place for the people who stayed.',
    soon: 'COMING SOON', names: 'Show all names', find: 'Find', find_ph: 'Find a nick',
    floor: 'Floor {n} / {m}', guests: '{n} still here', empty: 'Everyone left. Be the first one still here.',
    my_t: 'Your seat', my_seat: 'seat', my_floor: 'floor', my_refs: 'friends you brought',
    ref_hint: 'Bring a friend to the bar with your link. They need a real wallet too.',
    copy: 'Copy', copied: 'Copied!', copy_sel: 'Press Ctrl+C', find_me: 'Find me', logout: 'Log out',
    how_t: 'Three steps to a stool',
    how1_t: 'Connect a wallet', how1: 'Phantom or Solflare. You sign a free message. No funds move, nothing is approved.',
    how2_t: 'Pass the door check', how2: 'Only real, active wallets get in: some SOL on it, a real transaction history, not created yesterday.',
    how3_t: 'Pick a nick', how3: 'Your pixel character walks into the bar with your nick. Bring friends with your link.',
    why_t: 'The raccoon checks wallets, not\u00a0faces',
    why1_t: 'No bots at the bar', why1: 'Every person you see here is a real wallet that passed the check. No fake crowds, no inflated numbers.',
    why2_t: 'Your wallet stays private', why2: 'Other guests see only your nick, your seat and, after launch, your $STILLHERE balance. Never your wallet address.',
    why3_t: 'The barkeep', why3: 'The raccoon behind the bar is ours. He\'s not a guest and never counts as one. He just stays.',
    disclaimer: '$STILLHERE is a memecoin with no intrinsic value and no promises of profit. Not financial advice: you can lose everything you put in. Bar coins are internal points with no monetary value. The team never DMs first and never asks for your seed phrase.',
    reg_t: 'Take a seat', reg_intro: 'First visit? The door checks once that your wallet is real:', reg_back: 'Already have a seat? Just connect the same wallet. Your balance is not checked again.',
    rule_sol: 'at least {n} SOL on it (about $2)', rule_txs: 'at least {n} transactions', rule_days: 'first transaction more than {n} days ago',
    reg_sign: 'Signing is free and only proves the wallet is yours. No funds move.',
    connect_phantom: 'Connect Phantom', connect_solflare: 'Connect Solflare',
    nick_label: 'Your nick: 3–16 Latin letters, digits, _',
    balance_note: 'Guests see your nick, seat and (after launch) $STILLHERE balance, never your wallet address.',
    take: 'Take my seat', invited: 'You were invited by seat #{n}.', checking: 'Checking your wallet…',
    tip_seat: 'Seat #{n}', tip_bal: '$STILLHERE: {v}', soon_short: 'soon',
    barkeep1: 'Barkeep raccoon', barkeep2: 'Not a guest. Click to talk.', barkeep3: 'Wipes the same glass since the crash.',
    demo: 'DEMO: {n} test characters. Not real guests.',
    no_ext: '{w} not found. Install it, then reload this page.',
    e_nick_bad: 'Nick: 3–16 characters: Latin letters A–Z, digits and _ only.',
    e_nick_taken: 'This nick is taken. Try another one.',
    e_wallet_taken: 'This wallet already has a seat.',
    e_no_wallet: 'Sign in with your Solana wallet first.',
    e_low_balance: 'Door check failed: the wallet needs at least {sol} SOL.',
    e_few_txs: 'Door check failed: the wallet needs at least {txs} transactions.',
    e_too_new: 'Door check failed: the wallet is too new (first transaction under {days} days ago).',
    e_busy: 'Wallet check is busy right now. Try again in a minute.',
    e_rate_ip: 'Too many attempts from your network. Try again later.',
    e_rate_global: 'The door is crowded right now. Try again in a few minutes.',
    e_generic: 'Something went wrong: {m}',
    not_found: 'No one with this nick.',
    hint: 'Hover over anyone to see who they are. Click a person to invite them to a chat. Click the floor or a seat and your own person goes there. Zoom with + / −.',
    e_nick_reserved: 'This nick looks official (admin, support, team…). Pick another one.',
    say: ['gm', 'still here?', 'last call… just kidding', 'chart is red. I\'m staying.', 'who turned off the music?', 'one more round', 'who ate all the peanuts?', 'everyone left. not you.'],
    welcome: 'welcome, {nick}!',
    p_you: 'This is you. Click the floor or a seat to go there. In the full screen bar the arrows and WASD work too.', p_need_seat: 'Take a seat to chat with people here.', p_new_chat: 'Message / invite to chat',
    p_to_group: 'Add to chat: {name}', p_block: 'Block', p_blocked: 'Blocked. They can\'t send you requests.', p_sent: 'Request sent. Wait for an answer.',
    chats: 'Chats', ch_requests: 'Requests', ch_wants: '{nick} wants to chat with you', ch_wants_group: '{nick} invites you to a chat ({n}/10)',
    accept: 'Accept', decline: 'Decline', ch_your: 'Your chats', ch_empty: 'No chats yet. Click someone in the bar to invite them.',
    ch_leave: 'Leave chat', ch_members: '{n}/10:', ch_ph: 'Message…', send: 'Send', ch_kick: 'remove',
    ch_safety: 'The team never DMs first. Never share your seed phrase. Links and wallet addresses are blocked here.',
    ch_joined: '{nick} joined', ch_left: '{nick} left', ch_removed: '{nick} was removed', ch_leave_q: 'Leave this chat?',
    c_already_sent: 'You already sent a request.', c_too_many: 'Too many requests. Try again in an hour.', c_busy_target: 'This person has too many requests right now.',
    c_full: 'This chat is full (10 people).', c_already_in: 'Already in this chat.', c_links: 'Links and wallet addresses are not allowed in chats. You can share a nickname like @name.',
    c_slow: 'Slow down a little.', c_length: 'Message is too long.', c_gone: 'This request is no longer valid.', c_not_member: 'You are not in this chat.',
    c_bad_target: 'Can\'t do that.', c_no_seat: 'Take a seat first.', c_not_owner: 'Only the chat creator can do that.'
  },
  ru: {
    seat_btn: 'Занять место', my_seat_btn: 'Моё место',
    hero_html: 'Все ушли.<br><span>А мы всё ещё здесь.</span>',
    sub: 'Вечеринка закончилась, свет приглушён, бар почти пуст. Это место для тех, кто остался.',
    soon: 'СКОРО', names: 'Показать все ники', find: 'Найти', find_ph: 'Найти ник',
    floor: 'Этаж {n} / {m}', guests: 'Всё ещё здесь: {n}', empty: 'Все ушли. Стань первым, кто остался.',
    my_t: 'Твоё место', my_seat: 'место', my_floor: 'этаж', my_refs: 'друзей привёл',
    ref_hint: 'Приведи друга в бар по своей ссылке. Ему тоже нужен настоящий кошелёк.',
    copy: 'Копировать', copied: 'Скопировано!', copy_sel: 'Нажми Ctrl+C', find_me: 'Найти меня', logout: 'Выйти',
    how_t: 'Три шага до стула',
    how1_t: 'Подключи кошелёк', how1: 'Phantom или Solflare. Подписываешь бесплатное сообщение. Деньги не двигаются, ничего не одобряется.',
    how2_t: 'Пройди фейсконтроль', how2: 'Пускаем только настоящие живые кошельки: есть SOL, есть история транзакций, создан не вчера.',
    how3_t: 'Выбери ник', how3: 'Твой пиксельный человечек заходит в бар с твоим ником. Приводи друзей по своей ссылке.',
    why_t: 'Енот смотрит на кошелёк, а не на\u00a0лицо',
    why1_t: 'В баре нет ботов', why1: 'Каждый человек здесь — настоящий кошелёк, прошедший проверку. Никакой массовки и накрученных цифр.',
    why2_t: 'Кошелёк остаётся скрытым', why2: 'Другие видят только твой ник, место и (после запуска) баланс $STILLHERE. Адрес кошелька — никогда.',
    why3_t: 'Бармен', why3: 'Енот за стойкой — наш. Он не гость и никогда не считается гостем. Он просто остаётся.',
    disclaimer: '$STILLHERE — мемкоин без внутренней ценности и без обещаний прибыли. Не финансовый совет: можно потерять всё вложенное. Монеты бара — внутренние очки без денежной стоимости. Команда никогда не пишет первой и никогда не просит seed-фразу.',
    reg_t: 'Занять место', reg_intro: 'Ты здесь впервые? Один раз проверим, что кошелёк настоящий:', reg_back: 'Уже есть место? Просто подключи тот же кошелёк. Баланс больше не проверяем.',
    rule_sol: 'на нём не меньше {n} SOL (около $2)', rule_txs: 'не меньше {n} транзакций', rule_days: 'первая транзакция больше {n} дней назад',
    reg_sign: 'Подпись бесплатная и только доказывает, что кошелёк твой. Деньги не двигаются.',
    connect_phantom: 'Подключить Phantom', connect_solflare: 'Подключить Solflare',
    nick_label: 'Твой ник: 3–16, латиница, цифры, _',
    balance_note: 'Гости видят ник, место и (после запуска) баланс $STILLHERE. Адрес кошелька — никогда.',
    take: 'Занять моё место', invited: 'Тебя пригласило место #{n}.', checking: 'Проверяем кошелёк…',
    tip_seat: 'Место #{n}', tip_bal: '$STILLHERE: {v}', soon_short: 'скоро',
    barkeep1: 'Бармен-енот', barkeep2: 'Не гость. Нажми, чтобы поговорить.', barkeep3: 'Протирает один и тот же стакан с самого обвала.',
    demo: 'ДЕМО: {n} тестовых человечков. Это не настоящие гости.',
    no_ext: '{w} не найден. Установи его и перезагрузи страницу.',
    e_nick_bad: 'Ник: 3–16 символов, только латинские буквы, цифры и _.',
    e_nick_taken: 'Этот ник занят. Попробуй другой.',
    e_wallet_taken: 'У этого кошелька уже есть место.',
    e_no_wallet: 'Сначала войди через кошелёк Solana.',
    e_low_balance: 'Фейсконтроль не пройден: на кошельке нужно хотя бы {sol} SOL.',
    e_few_txs: 'Фейсконтроль не пройден: нужно хотя бы {txs} транзакций.',
    e_too_new: 'Фейсконтроль не пройден: кошелёк слишком новый (первая транзакция меньше {days} дней назад).',
    e_busy: 'Проверка кошельков сейчас занята. Попробуй через минуту.',
    e_rate_ip: 'Слишком много попыток из твоей сети. Попробуй позже.',
    e_rate_global: 'У входа сейчас очередь. Попробуй через несколько минут.',
    e_generic: 'Что-то пошло не так: {m}',
    not_found: 'Никого с таким ником.',
    hint: 'Наведи мышку на любого, чтобы узнать, кто это. Нажми на человечка, чтобы позвать его в чат. Нажми на пол или на стул, и твой человечек пойдёт туда. Приближай кнопками + / −.',
    e_nick_reserved: 'Ник похож на официальный (admin, support, team…). Выбери другой.',
    say: ['gm', 'всё ещё здесь?', 'последний заказ… шучу', 'график красный. я остаюсь.', 'кто выключил музыку?', 'ещё по одной', 'кто съел все орешки?', 'все ушли. но не ты.'],
    welcome: 'привет, {nick}!',
    p_you: 'Это ты. Нажми на пол или на стул, и ты пойдёшь туда. В баре на весь экран работают ещё стрелки и WASD.', p_need_seat: 'Займи место, чтобы общаться с людьми в баре.', p_new_chat: 'Написать / позвать в чат',
    p_to_group: 'Добавить в чат: {name}', p_block: 'Заблокировать', p_blocked: 'Заблокирован. Он не сможет слать тебе запросы.', p_sent: 'Запрос отправлен. Ждём ответа.',
    chats: 'Чаты', ch_requests: 'Запросы', ch_wants: '{nick} хочет пообщаться с тобой', ch_wants_group: '{nick} зовёт тебя в чат ({n}/10)',
    accept: 'Принять', decline: 'Отклонить', ch_your: 'Твои чаты', ch_empty: 'Чатов пока нет. Нажми на кого-нибудь в баре, чтобы позвать в чат.',
    ch_leave: 'Выйти из чата', ch_members: '{n}/10:', ch_ph: 'Сообщение…', send: 'Отпр.', ch_kick: 'убрать',
    ch_safety: 'Команда никогда не пишет первой. Никому не давай seed-фразу. Ссылки и адреса кошельков здесь запрещены.',
    ch_joined: '{nick} зашёл в чат', ch_left: '{nick} вышел', ch_removed: '{nick} удалён из чата', ch_leave_q: 'Выйти из этого чата?',
    c_already_sent: 'Запрос уже отправлен.', c_too_many: 'Слишком много запросов. Попробуй через час.', c_busy_target: 'У этого человека сейчас слишком много запросов.',
    c_full: 'В чате уже 10 человек.', c_already_in: 'Он уже в этом чате.', c_links: 'Ссылки и адреса кошельков в чатах запрещены. Ник можно, например @name.',
    c_slow: 'Чуть помедленнее.', c_length: 'Слишком длинное сообщение.', c_gone: 'Этот запрос уже неактуален.', c_not_member: 'Ты не в этом чате.',
    c_bad_target: 'Так нельзя.', c_no_seat: 'Сначала займи место.', c_not_owner: 'Это может только создатель чата.'
  }
};
Object.assign(T.en, {
  bk_note_ai: 'The raccoon is an AI bot: he can be wrong, and he never asks for keys or gives financial advice.',
  bk_name: 'Barkeep raccoon', bk_short: 'Raccoon', bk_note: 'The raccoon is a bot with prepared answers. Jokes, riddles, games, and everything about the bar.',
  bk_hello: 'gm! Barkeep here. Everyone left, I stayed. Want a joke, a riddle, a game of rock-paper-scissors? Or ask about the bar. The beer is on me 🍺',
  bk_beer: 'Coming right up! 🍺 One cold one for you.', bk_launch: 'Soon. No date yet. It will be announced here on the site and on our X. No rush, we\'re still here.',
  bk_ca: 'There is no token address yet. It will appear only on this site at launch. Anyone posting an address before that is a scammer.',
  bk_buy: 'Not yet. When it launches: Phantom or Solflare, a bit of SOL, then pump.fun with the address from this site.',
  bk_seat: 'Press "Take a seat", connect Phantom or Solflare, sign a free message, pick a nick. The door only lets in real, active wallets.',
  bk_bots: 'The door check is there to stop bots: a real wallet with some SOL, a history and some age. You need at least 0.035 SOL (about $2), 20 transactions and 30 days of history. We never add fake guests.',
  bk_safety: 'Never share your seed phrase. The team never DMs first. Links and wallet addresses are blocked in chats.',
  bk_music: 'Press the note button in the corner of the bar. The music is made right here in code, so it belongs to no one else.',
  bk_who: 'I\'m the raccoon behind the bar. Everyone left after the party. I stayed. Someone has to.',
  bk_links: 'Our only X is @STILL_HERE_BAR, the link is at the top and bottom of the site. No Telegram: the community lives right here in the bar.',
  bk_hi: 'gm! Still here? Good. Pull up a stool.',
  bk_misc: ['Hmm. I\'m just a raccoon, but I\'m listening.', 'The chart is red, the beer is cold. Life is fine.', 'Everyone left. Not you. Respect.', 'Ask me about the launch, the address or a beer.'],
  demo_tag: 'demo', demo_note: 'DEMO: a test character answers with random lines. Nothing is sent anywhere.',
  demo_lines: ['gm!', 'still here 🫡', 'anyone knows when launch?', 'been here since the crash', 'one more beer?', 'this bar is cozy', 'lol same', 'HODL 💎'],
  ch_invited: 'You invited {nick}…', ch_empty_guest: 'Take a seat to chat with real people. The barkeep is here for everyone.',
  you: 'You', p_demo_invite: 'Invite to chat (demo)', sound_on: 'Music on', sound_off: 'Music off', reg_other: 'This wallet has no seat yet. Already have one? Switch to that account in your wallet and sign in again.',
  ad_t: 'Advertisement', ad_h: 'Click to open {site}', juke_t: 'Jukebox', juke_intro: 'Pick a track. Every song here is ours: written and played right in code.', juke_stop: 'Stop the music', juke_hover: 'Click to pick a track', juke_now: 'playing'
});
Object.assign(T.ru, {
  bk_note_ai: 'Енот — бот на ИИ: он может ошибаться, никогда не просит ключи и не даёт финансовых советов.',
  bk_name: 'Бармен-енот', bk_short: 'Енот', bk_note: 'Енот — бот с заготовленными ответами. Анекдоты, загадки, игры и всё про бар.',
  bk_hello: 'gm! Я бармен. Все ушли, а я остался. Хочешь анекдот, загадку или партию в камень-ножницы? Можно и просто спросить про бар. Пиво с меня 🍺',
  bk_beer: 'Уже наливаю! 🍺 Холодное, как ты любишь.', bk_launch: 'Скоро. Даты пока нет, объявим здесь, на сайте, и в X. Не торопимся, мы всё ещё здесь.',
  bk_ca: 'Адреса монеты пока нет. Он появится только на этом сайте в момент запуска. Кто кидает адрес раньше — мошенник.',
  bk_buy: 'Пока нельзя. После запуска: Phantom или Solflare, немного SOL, потом pump.fun и адрес с этого сайта.',
  bk_seat: 'Нажми «Занять место», подключи Phantom или Solflare, подпиши бесплатное сообщение и выбери ник. На входе пускают только настоящие живые кошельки.',
  bk_bots: 'Фейсконтроль нужен против ботов: настоящий кошелёк с SOL, историей и возрастом. Нужно хотя бы 0.035 SOL (около $2), 20 транзакций и 30 дней истории. Фейковых гостей мы не добавляем.',
  bk_safety: 'Никому не давай seed-фразу. Команда никогда не пишет первой. Ссылки и адреса кошельков в чатах запрещены.',
  bk_music: 'Нажми кнопку с нотой в углу бара. Музыка сочиняется прямо в коде, поэтому она ничья, кроме нашей.',
  bk_who: 'Я енот за стойкой. После вечеринки все ушли. Я остался. Кто-то же должен.',
  bk_links: 'Наш единственный X — @STILL_HERE_BAR, ссылка вверху и внизу сайта. Телеграма не будет: сообщество — здесь, в баре.',
  bk_hi: 'gm! Всё ещё здесь? Отлично. Присаживайся.',
  bk_misc: ['Хм. Я просто енот, но я тебя слушаю.', 'График красный, пиво холодное. Жизнь нормальная.', 'Все ушли. Но не ты. Уважаю.', 'Спроси меня про запуск, адрес монеты или закажи пиво.'],
  demo_tag: 'демо', demo_note: 'ДЕМО: тестовый человечек отвечает случайными фразами. Ничего никуда не отправляется.',
  demo_lines: ['gm!', 'всё ещё здесь 🫡', 'кто знает, когда запуск?', 'я тут с самого обвала', 'ещё по пиву?', 'уютный бар', 'ахах, тоже', 'HODL 💎'],
  ch_invited: 'Ты позвал {nick}…', ch_empty_guest: 'Займи место, чтобы общаться с живыми людьми. Бармен доступен всем.',
  you: 'Ты', p_demo_invite: 'Позвать в чат (демо)', sound_on: 'Музыка включена', sound_off: 'Музыка выключена', reg_other: 'У этого кошелька ещё нет места. Уже регистрировался? Выбери в кошельке тот аккаунт и войди снова.',
  ad_t: 'Реклама', ad_h: 'Нажми, чтобы открыть {site}', juke_t: 'Музыкальный автомат', juke_intro: 'Выбери мелодию. Все песни тут наши: сочинены и играют прямо в коде.', juke_stop: 'Выключить музыку', juke_hover: 'Нажми, чтобы выбрать мелодию', juke_now: 'играет'
});
Object.assign(T.en, {
  mob_note: 'On a phone you take your seat inside the wallet app: the site opens in the Phantom (or Solflare) browser, you connect there and take your seat. Later open the site through that same browser: your seat is there. In Safari you can watch the bar, but without signing in.',
  open_phantom: 'Open in Phantom', open_solflare: 'Open in Solflare', wallet_ok: 'Wallet connected:',
  e_rejected: 'You cancelled the request in the wallet. Press the button again when ready.',
  e_mobile: 'Could not connect the wallet here. On a phone, open the site in the Phantom browser with the button below.',
  mob_alt: 'Or open the site inside the Phantom browser', rules_off: 'test mode: any wallet can take a seat for now', c_exists: 'You already have a chat with this person: open "Chats".', toast_req: '{nick} wants to chat with you', toast_msg: 'New message from {nick}', toast_open: 'Open', l_terms: 'Terms of use', l_privacy: 'Privacy', l_rules: 'Bar rules', agree_html: 'By taking a seat you agree to the <a href="terms.html" target="_blank">Terms</a>, <a href="rules.html" target="_blank">Rules</a> and <a href="privacy.html" target="_blank">Privacy</a>. 18+', ch_transfer: '{nick} sent {to} {n} bar coins', tr_btn: 'Send coins', tr_amount: 'Amount', tr_send: 'Send', tr_have: 'You have {n} bar coins', tr_note: 'Think twice about who you send to: transfers can\'t be undone, and the team never asks for coins.', tr_confirm: 'Send {n} bar coins to {nick}? This can\'t be undone.', c_no_points: 'Not enough bar coins.', c_bad_amount: 'Enter an amount above zero.', snd_on: 'Message sound on', snd_off: 'Message sound off', ph_transfer_in: 'from {nick}', ph_transfer_out: 'to {nick}', ph_bonus: 'bonus from the bar', my_points: 'bar coins', ca_label: 'Token address:', ref_hint2: 'Bring a friend with your link: when they take a seat, you get {n} bar coins.', points_note: 'Bar coins are in-bar points. They can\'t be bought or sold and have no money value. They are not the $STILLHERE token. Later they may be used for things inside the bar — we\'ll announce it here.', points_hist: 'Bar coins history', ph_referral: 'friend {nick} took a seat', ph_empty: 'Nothing yet. Bring a friend with your link.', look_label: 'Who are you? Chosen once, the look is random', look_once: 'Choose once: who are you? (your look is picked at random)', look_m: 'Man', look_f: 'Woman', e_look: 'Choose your character: man or woman.', full_on: 'Full screen', full_off: 'Exit full screen', almost: 'Almost there!', step2_hint: 'Last step: {w} opens once more, sign the free message and you come right back. No funds move.', step2: 'Step 2 of 2: confirm sign-in (free, no funds move)', login_phantom: 'Sign in with Phantom', login_solflare: 'Sign in with Solflare', other_wallet: 'Another wallet', sign_btn: 'Confirm sign-in in {w}',
  link_hint: 'The {w} app will open: approve, and it brings you back here.',
  enter_bar: 'Enter the bar', r_me: 'Me', r_keep: 'Barman', r_sound: 'Sound',
  names: 'All names', waiting: 'Waiting for the wallet…', ca_soon: 'only here, at launch', r_sit: 'Sit', stay: 'Cancel', ch_safety_s: 'Never share your seed phrase', hint_touch: 'Tap the bar to walk in. Inside, tap the floor to walk and people to meet them.',
  c_send_fail: 'Not sent: no connection. Press Send again — it will not be posted twice.',
  e_lost: 'Phantom opened a new tab, and it does not remember your sign-in. Press the yellow key: the bar opens right inside Phantom, where sign-in works in one go.', mob_main: 'Open the bar in Phantom', lost_t: 'One more step',
  e_wallet_fail: 'The wallet could not finish sign-in. Try again.',
  e_inapp: 'This in-app browser (X, Telegram…) loses the sign-in when the wallet sends you back. Open this page in Safari or Chrome (⋯ → Open in browser), or open it inside the Phantom browser below.',
  e_offline: 'Could not reach the bar server. Check your connection and reload the page.',
  e_nick_reserved: 'That nick looks like staff or the barkeep. Pick another one.',
  ph_err: 'Could not load the history. Try again later.',
  why1_t_test: 'No fake crowds',
  tips_h: 'Tip jar', tips_hover: 'Click to tip the team', tips_t: 'Tips for the team', tips_intro: 'Like the bar? Drop something in the jar. It goes straight to the team\'s Solana wallet.',
  tips_amount: 'Your amount, SOL', tips_note: 'A tip is a gift: voluntary, with no refunds and nothing in return. No tokens, no perks.', tips_addr: 'Team wallet (Solana)', tips_send: '{n} SOL with {w}',
  tips_nowallet: 'No wallet found in this browser. Copy the address and send SOL from any wallet.', tips_open: 'Open in {w}', tips_wait: 'Confirm in your wallet…', tips_ok: 'Sent: {n} SOL. Thank you! The raccoon pretends not to be touched.', tips_see: 'See the transfer on Solscan',
  tips_bad: 'Enter an amount from 0.001 to 100 SOL.', tips_no: 'You cancelled the transfer. Nothing was sent.', tips_fail: 'The transfer did not go through. Check your balance and the history in your wallet before trying again.', tips_net: 'Solana is not answering right now. Nothing was sent. Try again in a minute.', tips_soon: 'The jar is not open yet. Come back a little later.', tips_thanks: 'Thanks for the tip. I saw nothing. But I\'ll remember.',
  how2_test: 'Test mode right now: any wallet can take a seat. Before launch the check comes back: some SOL on it, a real transaction history, not created yesterday.',
  why1_test: 'The door check is in test mode right now, so any wallet can get in. Before launch it comes back to keep bots out. We never add fake people or inflate numbers.'
});
Object.assign(T.ru, {
  mob_note: 'На телефоне место занимается внутри приложения кошелька: сайт откроется в браузере Phantom (или Solflare), там подключишь кошелёк и займёшь место. Потом заходи на сайт через этот же браузер — твоё место будет там. В Safari бар тоже виден, но без входа.',
  open_phantom: 'Открыть в Phantom', open_solflare: 'Открыть в Solflare', wallet_ok: 'Кошелёк подключён:',
  e_rejected: 'Ты отменил запрос в кошельке. Нажми кнопку ещё раз, когда будешь готов.',
  e_mobile: 'Не получилось подключить кошелёк здесь. На телефоне открой сайт в браузере Phantom кнопкой ниже.',
  mob_alt: 'Или открой сайт в браузере Phantom', rules_off: 'тестовый режим: пока пускаем любой кошелёк', c_exists: 'У вас уже есть чат: открой «Чаты».', toast_req: '{nick} хочет с тобой пообщаться', toast_msg: 'Новое сообщение от {nick}', toast_open: 'Открыть', l_terms: 'Условия использования', l_privacy: 'Конфиденциальность', l_rules: 'Правила бара', agree_html: 'Занимая место, ты принимаешь <a href="terms.html" target="_blank">условия</a>, <a href="rules.html" target="_blank">правила</a> и <a href="privacy.html" target="_blank">конфиденциальность</a>. 18+', ch_transfer: '{nick} перевёл {to} {n} монет бара', tr_btn: 'Перевести', tr_amount: 'Сколько', tr_send: 'Перевести', tr_have: 'У тебя {n} монет бара', tr_note: 'Думай, кому переводишь: перевод не отменить, а команда никогда не просит монеты.', tr_confirm: 'Перевести {n} монет бара игроку {nick}? Отменить будет нельзя.', c_no_points: 'Не хватает монет бара.', c_bad_amount: 'Введи сумму больше нуля.', snd_on: 'Звук сообщений включён', snd_off: 'Звук сообщений выключен', ph_transfer_in: 'перевод от {nick}', ph_transfer_out: 'перевод для {nick}', ph_bonus: 'бонус от бара', my_points: 'монет бара', ca_label: 'Адрес токена:', ref_hint2: 'Приведи друга по своей ссылке: когда он займёт место, ты получишь {n} монет бара.', points_note: 'Монеты бара — внутренние очки бара. Их нельзя купить или продать, у них нет денежной стоимости. Это не токен $STILLHERE. Позже их можно будет использовать внутри бара — объявим здесь.', points_hist: 'История монет бара', ph_referral: 'друг {nick} занял место', ph_empty: 'Пока пусто. Приведи друга по своей ссылке.', look_label: 'Кто ты? Один раз, образ случайный', look_once: 'Выбери один раз: кто ты? (внешность выпадет случайно)', look_m: 'Мужчина', look_f: 'Девушка', e_look: 'Выбери персонажа: мужчина или девушка.', full_on: 'На весь экран', full_off: 'Выйти из полноэкранного режима', almost: 'Почти готово!', step2_hint: 'Последний шаг: {w} откроется ещё раз — подпиши бесплатное сообщение, и он сразу вернёт тебя сюда. Деньги не двигаются.', step2: 'Шаг 2 из 2: подтверди вход (бесплатно, деньги не двигаются)', login_phantom: 'Войти через Phantom', login_solflare: 'Войти через Solflare', other_wallet: 'Другой кошелёк', sign_btn: 'Подтвердить вход в {w}',
  link_hint: 'Откроется приложение {w}: подтверди, и оно само вернёт тебя сюда.',
  enter_bar: 'Зайти в бар', r_me: 'Я', r_keep: 'Енот', r_sound: 'Звук',
  names: 'Все ники', waiting: 'Ждём кошелёк…', ca_soon: 'только здесь, при запуске', r_sit: 'Сесть', stay: 'Отмена', ch_safety_s: 'Никому не давай seed-фразу', hint_touch: 'Нажми на бар, чтобы зайти. Внутри нажимай на пол, чтобы идти, и на людей, чтобы познакомиться.',
  c_send_fail: 'Не отправлено: нет связи. Нажми «Отправить» ещё раз — дважды не уйдёт.',
  e_lost: 'Phantom открыл новую вкладку, а она не помнит твой вход. Нажми жёлтую кнопку: бар откроется прямо в Phantom, там вход проходит сразу.', mob_main: 'Открыть бар в Phantom', lost_t: 'Остался один шаг',
  e_wallet_fail: 'Кошелёк не смог завершить вход. Попробуй ещё раз.',
  e_inapp: 'Встроенный браузер (X, Telegram…) теряет вход, когда кошелёк возвращает тебя обратно. Открой страницу в Safari или Chrome (⋯ → Открыть в браузере) или в браузере Phantom ниже.',
  e_offline: 'Не получается связаться с сервером бара. Проверь интернет и обнови страницу.',
  e_nick_reserved: 'Такой ник похож на администрацию или бармена. Выбери другой.',
  ph_err: 'Не удалось загрузить историю. Попробуй позже.',
  why1_t_test: 'Без накрученной толпы',
  tips_h: 'Банка для чаевых', tips_hover: 'Нажми, чтобы оставить чаевые', tips_t: 'Чаевые команде', tips_intro: 'Нравится бар? Кинь что-нибудь в банку. Чаевые идут сразу на кошелёк команды в Solana.',
  tips_amount: 'Своя сумма, SOL', tips_note: 'Чаевые — это подарок: по желанию, без возврата и ничего взамен. Ни токенов, ни привилегий.', tips_addr: 'Кошелёк команды (Solana)', tips_send: '{n} SOL через {w}',
  tips_nowallet: 'В этом браузере нет кошелька. Скопируй адрес и отправь SOL из любого кошелька.', tips_open: 'Открыть в {w}', tips_wait: 'Подтверди в кошельке…', tips_ok: 'Отправлено: {n} SOL. Спасибо! Енот делает вид, что не растрогался.', tips_see: 'Посмотреть перевод на Solscan',
  tips_bad: 'Введи сумму от 0.001 до 100 SOL.', tips_no: 'Ты отменил перевод. Ничего не отправлено.', tips_fail: 'Перевод не прошёл. Прежде чем пробовать снова, проверь баланс и историю в кошельке.', tips_net: 'Solana сейчас не отвечает. Ничего не отправлено. Попробуй через минуту.', tips_soon: 'Банка пока закрыта. Загляни чуть позже.', tips_thanks: 'Спасибо за чаевые. Я ничего не видел. Но запомню.',
  how2_test: 'Сейчас тестовый режим: сесть может любой кошелёк. Перед запуском проверка вернётся: немного SOL, настоящая история транзакций, кошелёк не вчерашний.',
  why1_test: 'Сейчас фейсконтроль в тестовом режиме, пускаем любой кошелёк. Перед запуском он вернётся, чтобы не пускать ботов. Фейковых людей и накрученных цифр здесь не будет никогда.'
});
// the redesign: the window at 4:04, the night-shift ticker, the door check plates, the end of the counter
Object.assign(T.en, {
  clock: 'AM · open', hero_k: 'The bar is open', hero_k2: '· 4:04\u00a0AM', enter_link: 'Enter the bar',
  ticker: ['4:04 AM', 'everyone left', 'the bar is open', 'no bots at the door', 'the raccoon is not a guest. he just stays', 'gm to the ones who stayed', '{n} still here'],
  bar_k: 'The room · live', bar_k_demo: 'The room · demo', bar_t: 'Who\'s still here',
  my_k: 'Your tab', how_k: 'How to get in',
  how_lead: 'A seat gets you your own pixel guest with your nick, a numbered seat, chats with the other guests and bar coins (in-bar points, not the token).',
  why_k: 'The door check', why_lead: 'To keep people in the bar and bots out, the door has three rules. The check is free and no funds move.',
  plate_sol: 'SOL on the wallet', plate_txs: 'transactions', plate_days: 'days of history',
  end_t: 'The lights are still\u00a0on.',
  demo_seat: 'This is the demo: seats are not handed out here. Open the site without “?\u2060demo” to take a real seat.',
  why1_demo: 'Every real guest is a wallet that passed the check. Right now you are looking at the demo: the people in the bar are test characters, not guests.',
  ch_guest_t: 'Chats open with a seat. Until then, the barkeep talks to everyone.'
});
Object.assign(T.ru, {
  clock: 'ночи · открыто', hero_k: 'Бар открыт', hero_k2: '· 4:04\u00a0ночи', enter_link: 'Войти в бар',
  ticker: ['4:04 ночи', 'все ушли', 'бар открыт', 'на входе нет ботов', 'енот не гость, он просто остаётся', 'gm тем, кто остался', 'всё ещё здесь: {n}'],
  bar_k: 'Зал · вживую', bar_k_demo: 'Зал · демо', bar_t: 'Кто ещё здесь',
  my_k: 'Твой счёт', how_k: 'Как попасть внутрь',
  how_lead: 'Место — это твой пиксельный человечек с ником, номер места, чаты с другими гостями и монеты бара (внутренние очки, не токен).',
  why_k: 'Фейсконтроль', why_lead: 'Чтобы в баре сидели люди, а не боты, на входе три правила. Проверка бесплатная, деньги не двигаются.',
  plate_sol: 'SOL на кошельке', plate_txs: 'транзакций', plate_days: 'дней истории',
  end_t: 'Свет ещё\u00a0горит.',
  demo_seat: 'Это демо: места здесь не выдаются. Открой сайт без «?\u2060demo», чтобы занять настоящее место.',
  why1_demo: 'Каждый настоящий гость — кошелёк, прошедший проверку. Сейчас открыто демо: в баре тестовые человечки, а не гости.',
  ch_guest_t: 'Чаты открываются вместе с местом. А с барменом можно говорить всем.'
});
let lang = localStorage.getItem('sh_lang') || ((navigator.language || '').startsWith('ru') ? 'ru' : 'en');
if (CONFIG.ca) { // launched: these words replace the "soon" ones
  const pf = 'https://pump.fun/coin/' + CONFIG.ca;
  Object.assign(T.en, { soon: 'LIVE', bk_launch: 'It is live on pump.fun: ' + pf + ' . No rush, we are still here.', bk_ca: 'The token address: ' + CONFIG.ca + ' (the same as at the top of this site). Any other address is a scam.', bk_buy: 'It is on pump.fun: ' + pf + ' . You need Phantom or Solflare and some SOL. Check the address character by character. Not financial advice.' });
  Object.assign(T.ru, { soon: 'ЗАПУЩЕН', bk_launch: 'Запустились на pump.fun: ' + pf + ' . Никуда не торопимся, мы всё ещё здесь.', bk_ca: 'Адрес монеты: ' + CONFIG.ca + ' (такой же, как вверху сайта). Любой другой адрес — мошенники.', bk_buy: 'Монета на pump.fun: ' + pf + ' . Нужны Phantom или Solflare и немного SOL. Адрес сверяй посимвольно. Это не финансовый совет.' });
}
const t = (k, vars) => {
  let s = (T[lang] && T[lang][k]) || T.en[k] || k;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(b);
  return s;
};
const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { maximumFractionDigits: 0 }).format(n);

function applyLang() {
  document.documentElement.lang = lang;
  $('langBtn').textContent = lang === 'ru' ? 'EN' : 'RU';
  document.querySelectorAll('[data-i]').forEach((n) => {
    const k = n.dataset.i;
    if (k.endsWith('_html')) n.innerHTML = t(k); else n.textContent = t(k);
  });
  const ca = CONFIG.ca; // the token address: one place for all
  $('caSoon').hidden = $('pumpSoon').hidden = !!ca; $('caLive').hidden = $('pumpLink').hidden = $('caRow').hidden = !ca; document.querySelector('.soon').classList.toggle('live', !!ca);
  if (ca) { $('caText').replaceChildren(...[['ca-long', ca], ['ca-short', ca.slice(0, 6) + '…' + ca.slice(-6)]].map(([c, s]) => { const e = document.createElement('span'); e.className = c; e.textContent = s; return e; })); $('caText').title = $('caCode').textContent = ca; $('pumpLink').href = 'https://pump.fun/coin/' + ca; }
  document.querySelectorAll('[data-ph]').forEach((n) => { n.placeholder = t(n.dataset.ph); });
  const rl = CONFIG.rules, rulesOff = !rl.minSol && !rl.minTxs && !rl.minDays;
  $('rulesList').replaceChildren(...(rulesOff ? [t('rules_off')] : [
    rl.minSol ? t('rule_sol', { n: rl.minSol }) : '', rl.minTxs ? t('rule_txs', { n: rl.minTxs }) : '', rl.minDays ? t('rule_days', { n: rl.minDays }) : ''
  ].filter(Boolean)).map((s) => { const li = document.createElement('li'); li.textContent = s; return li; }));
  if (rulesOff) document.querySelectorAll('[data-i="how2"],[data-i="why1"],[data-i="why1_t"]').forEach((n) => { n.textContent = t(n.dataset.i + '_test'); });
  // one hint per device: a touch screen has no hover and no + / - keys under the bar
  if (window.matchMedia && matchMedia('(hover: none), (pointer: coarse)').matches) document.querySelectorAll('[data-i="hint"]').forEach((n) => { n.textContent = t('hint_touch'); });
  // the door check plates: the same numbers as the rules in the window (CONFIG.rules), never typed by hand
  const plates = rulesOff ? [] : [[rl.minSol, '', 'plate_sol'], [rl.minTxs, '+', 'plate_txs'], [rl.minDays, '+', 'plate_days']].filter((p) => p[0]);
  $('rulePlates').hidden = !plates.length;
  $('rulePlates').replaceChildren(...plates.map(([v, plus, k]) => {
    const d = document.createElement('div'), b = document.createElement('b'), sp = document.createElement('span');
    d.className = 'plate'; b.textContent = v + plus; sp.textContent = t(k); d.append(b, sp); return d;
  }));
  $('jarHit').setAttribute('aria-label', t('tips_h'));
  if (DEMO) {
    $('demoFlag').textContent = t('demo', { n: fmt(DEMO) });
    $('barKicker').textContent = t('bar_k_demo');
    if (!rulesOff) document.querySelector('[data-i="why1"]').textContent = t('why1_demo');
  }
  Bar.setEmptyText(t('empty'));
  $('agreeNote').innerHTML = t('agree_html');
  renderFloor(); renderMe();
  buildTicker(true);
  renderSound();
  syncRoom();
}

// ---------- state ----------
const params = new URLSearchParams(location.search);
// ?demo alone = 60 test characters; ?demo=N = N of them (up to 5000); ?demo=0 = off
const DEMO = !params.has('demo') ? 0 : params.get('demo') === '' ? 60 : Math.max(0, Math.min(5000, parseInt(params.get('demo'), 10) || 0));
const validRef = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n <= 2147483647 ? n : null; };
const refParam = validRef(params.get('ref'));
if (refParam) localStorage.setItem('sh_ref', String(refParam));
const storedRef = () => { const n = validRef(localStorage.getItem('sh_ref')); if (!n) localStorage.removeItem('sh_ref'); return n; };
const sb = (window.supabase && !DEMO) ? window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey) : null;
let total = 0, floor = 1, me = null, user = null, walletKind = null, demoList = [];

// ---------- bar ----------
Bar.init($('bar'), $('tip'), {
  tipLines: (g) => [g.nick, t('tip_seat', { n: g.seat }), t('tip_bal', { v: g.balance == null ? t('soon_short') : fmt(g.balance) })],
  tipsLines: () => [t('tips_h'), t('tips_hover')],
  onTips: () => window.Tips && window.Tips.open(),
  jukeLines: () => [t('juke_t'), t('juke_hover')],
  onJuke: () => openJuke(),
  ads: CONFIG.ads.filter((a) => /^https:\/\//.test(a.url)),
  adLines: (a) => [t('ad_t'), t('ad_h', { site: new URL(a.url).host })],
  onAd: (a) => window.open(a.url, '_blank', 'noopener,noreferrer'),
  gameLines: (k) => (window.Games ? window.Games.lines(k) : [k]),
  onGame: (k) => { if (window.Games) window.Games.open(k); },
  barkeepLines: () => [t('barkeep1'), t('barkeep2'), t('barkeep3')],
  barkeepSay: (p) => { const s = t('say'); return s[Math.floor((p == null ? Math.random() : p) * s.length)]; },
  onWalk: (m) => { if (window.Walk) window.Walk.mine(m); },
  onGuests: () => { if (window.Walk) window.Walk.guests(); },
  welcome: (nick) => t('welcome', { nick }),
  cheers: () => (lang === 'ru' ? 'держи!' : 'here you go!'),
  onSelect: showPerson,
  onBarkeep: () => window.Chat && window.Chat.openBarkeep(),
  onPreviewTap: (g, barkeep, tips) => { if (tips && window.Tips) { window.Tips.open(); return; } enterRoom(); if (g) setTimeout(() => { Bar.focus(g.seat); showPerson(g, innerWidth / 2, innerHeight / 2); }, 120); else if (barkeep && window.Chat) setTimeout(() => window.Chat.openBarkeep(), 120); },
  onFollow: (on) => { $('rMe').hidden = on || !Bar.hasMe(); }
});
$('zoomIn').addEventListener('click', () => Bar.zoomBy(1));
$('zoomOut').addEventListener('click', () => Bar.zoomBy(-1));
function renderSound() {
  const on = window.Music && Music.isOn();
  $('soundBtn').dataset.ico = on ? 'note' : 'note-off'; $('soundBtn').classList.toggle('on', !!on); $('soundBtn').title = on ? t('sound_on') : t('sound_off');
  $('tSound').classList.toggle('on', !!on); $('tSound').dataset.ico = on ? 'note' : 'note-off';
}
// ---------- jukebox ----------
let jukeBack = null;
function renderJuke() {
  if (!window.Music) return;
  const cur = Music.current(), on = Music.isOn();
  $('jukeList').replaceChildren(...Music.songs().map((s, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'juke-track' + (on && i === cur ? ' on' : '');
    const n = document.createElement('span'); n.className = 'juke-n'; n.textContent = String(i + 1).padStart(2, '0');
    const nm = document.createElement('span'); nm.className = 'juke-name'; nm.textContent = s.name;
    b.append(n, nm);
    if (on && i === cur) { const p = document.createElement('small'); p.textContent = t('juke_now'); b.append(p); b.setAttribute('aria-current', 'true'); }
    b.addEventListener('click', () => { Music.play(i); renderSound(); renderJuke(); });
    li.append(b); return li;
  }));
  $('jukeStop').hidden = !on;
}
function openJuke() {
  if (!window.Music || !$('jukeModal').hidden) return;
  jukeBack = document.activeElement; renderJuke(); $('jukeModal').hidden = false; document.body.classList.add('modal-open');
  const f = $('jukeList').querySelector('.on') || $('jukeList').querySelector('button'); if (f) f.focus();
}
function closeJuke() {
  if ($('jukeModal').hidden) return;
  $('jukeModal').hidden = true; document.body.classList.remove('modal-open'); if (jukeBack && jukeBack.focus) jukeBack.focus();
}
$('closeJuke').addEventListener('click', closeJuke);
$('jukeModal').addEventListener('click', (e) => { if (e.target === $('jukeModal')) closeJuke(); });
$('jukeStop').addEventListener('click', () => { if (Music.isOn()) Music.toggle(); renderSound(); renderJuke(); });
if (window.Music && Music.onChange) Music.onChange(() => { renderSound(); if (!$('jukeModal').hidden) renderJuke(); });
$('tSound').addEventListener('click', () => { if (window.Music) Music.toggle(); renderSound(); });
$('soundBtn').addEventListener('click', () => { if (window.Music) Music.toggle(); renderSound(); });
// ---------- room mode: the bar opens full screen like an app; Back closes it ----------
let roomPushed = false, roomScrollY = 0;
function enterRoom(fromHistory) {
  if (Bar.isFull()) return;
  roomScrollY = window.scrollY;
  $('personCard').hidden = true;
  Bar.setFull(true);
  document.body.style.top = -roomScrollY + 'px'; document.body.classList.add('lock');
  if (!fromHistory) { try { history.pushState({ room: 1 }, '', '#bar'); roomPushed = true; } catch (e) { roomPushed = false; } }
  try { sessionStorage.setItem('sh_room', '1'); } catch (e) { /* private mode */ }
  syncRoom();
  setTimeout(() => { try { $('roomExit').focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 50);
}
function exitRoom(fromPop) {
  if (!Bar.isFull()) return;
  if (!fromPop && roomPushed) {
    $('personCard').hidden = true;
    if (!$('chatPanel').hidden) $('chatClose').click();
    history.back(); return;
  }      // popstate comes back here: one way out for every exit
  roomPushed = false;
  $('personCard').hidden = true;
  if (window.Chat && !$('chatPanel').hidden) $('chatClose').click();
  Bar.setFull(false);
  document.body.classList.remove('lock'); document.body.style.top = '';
  window.scrollTo(0, roomScrollY);
  try { sessionStorage.removeItem('sh_room'); } catch (e) { /* ignore */ }
  if (location.hash === '#bar') try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
}
window.addEventListener('popstate', (e) => {
  if (Bar.isFull() && !(e.state && e.state.room)) {
    // Back closes an open card or chat first, then the room
    if (!$('personCard').hidden || !$('chatPanel').hidden) {
      $('personCard').hidden = true; if (!$('chatPanel').hidden) $('chatClose').click();
      try { history.pushState({ room: 1 }, '', '#bar'); } catch (err) { /* ignore */ }
      return;
    }
    exitRoom(true);
  } else if (!Bar.isFull() && e.state && e.state.room) enterRoom(true);
});
function syncRoom() {
  if (!$('rFloor')) return;
  $('rFloor').textContent = floor + ' / ' + floorsCount();
  $('rPrev').disabled = floor <= 1; $('rNext').disabled = floor >= floorsCount();
  $('rCount').textContent = fmt(total) + (DEMO ? ' DEMO' : ''); $('rCount').title = t('guests', { n: fmt(total) });
  $('tMeLabel').textContent = me ? t('r_me') : t('r_sit'); $('tMe').dataset.ico = me ? 'user' : 'stool';
  $('tMe').classList.toggle('cta', !me);
  $('rMe').hidden = !me || !Bar.isFull();
}
$('fullBtn').addEventListener('click', () => enterRoom());
$('enterPill').addEventListener('click', () => enterRoom());
$('roomExit').addEventListener('click', () => exitRoom());
$('rPrev').addEventListener('click', () => goFloor(floor - 1));
$('rNext').addEventListener('click', () => goFloor(floor + 1));
$('rMe').addEventListener('click', () => { if (me && floor !== me.floor) goFloor(me.floor, me.seat); else if (Bar.followMe()) $('rMe').hidden = true; });
$('tChats').addEventListener('click', () => { if ($('chatPanel').hidden) $('chatBtn').click(); else $('chatClose').click(); });
$('tKeep').addEventListener('click', () => { if (window.Chat) window.Chat.openBarkeep(); });
$('tMe').addEventListener('click', () => {
  if (!me) { openReg(); return; }
  if (floor !== me.floor) goFloor(me.floor, me.seat);
  Bar.followMe(); $('rMe').hidden = true;
});
// came back from the wallet app (page reloaded) or opened a #bar link: back into the room
if (location.hash === '#bar' || (() => { try { return sessionStorage.getItem('sh_room') === '1'; } catch (e) { return false; } })()) {
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
  setTimeout(() => enterRoom(), 0);
}

// ---------- person card (click on someone in the bar) ----------
function showPerson(g, cx, cy) {
  const card = $('personCard');
  if (!g) { card.hidden = true; return; }
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const close = mk('button', 'close'); close.dataset.ico = 'close'; close.setAttribute('aria-label', 'Close'); close.type = 'button'; close.addEventListener('click', () => { card.hidden = true; });
  const msg = mk('div', 'p-msg', '');
  const face = document.createElement('canvas'); face.width = 34; face.height = 61; Bar.preview(face, g.nick, g.look);
  const pic = mk('div', 'p-pic'), who = mk('div'), top = mk('div', 'p-top');
  pic.append(face);
  who.append(mk('div', 'p-nick', g.nick), mk('div', 'p-meta', t('tip_seat', { n: g.seat })), mk('div', 'p-meta', t('tip_bal', { v: g.balance == null ? t('soon_short') : fmt(g.balance) })));
  top.append(pic, who);
  const kids = [close, top];
  const stack = mk('div', 'stack');
  const say = (text, bad) => { msg.textContent = text; msg.className = 'p-msg' + (bad ? ' bad' : ''); };
  if (DEMO) {
    const b = mk('button', 'btn', t('p_demo_invite')); b.dataset.ico = 'chat'; b.type = 'button';
    b.addEventListener('click', () => { card.hidden = true; window.Chat.demoInvite(g); });
    stack.append(b);
    if (window.Games) { const gb = mk('button', 'btn ghost', Games.tx('inv_game')); gb.dataset.ico = 'dice'; gb.type = 'button'; gb.disabled = true; gb.title = Games.tx('inv_demo'); stack.append(gb); }
    say(t('demo', { n: fmt(DEMO) }), true);
  } else if (!me) {
    const b = mk('button', 'btn', t('seat_btn')); b.dataset.ico = 'stool'; b.type = 'button'; b.addEventListener('click', () => { card.hidden = true; openReg(); });
    stack.append(b); say(t('p_need_seat'));
  } else if (g.seat === me.seat) {
    say(t('p_you'));
  } else {
    const act = async (fn) => { stack.querySelectorAll('button').forEach((b) => { b.disabled = true; }); const err = await fn(); stack.querySelectorAll('button').forEach((b) => { b.disabled = false; }); return err; };
    const inv = mk('button', 'btn', t('p_new_chat')); inv.dataset.ico = 'chat'; inv.type = 'button';
    inv.addEventListener('click', async () => { const e = await act(() => window.Chat.invite(g.seat, null)); if (e === 'opened') { card.hidden = true; return; } if (e === 'exists') { say(t('c_exists')); return; } say(e ? t('c_' + e) : t('p_sent'), !!e); });
    stack.append(inv);
    const dm = window.Chat && window.Games && window.Chat.dmWith ? window.Chat.dmWith(g.seat) : null;   // a game: only with someone you already chat with
    if (dm) { const gb = mk('button', 'btn', Games.tx('inv_game')); gb.dataset.ico = 'dice'; gb.type = 'button'; gb.addEventListener('click', () => { card.hidden = true; window.Chat.gameInvite(dm); }); stack.append(gb); }
    for (const room of (window.Chat ? window.Chat.rooms() : [])) {
      if (room.members.length >= 10 || room.members.some((m) => m.seat === g.seat)) continue;
      const b = mk('button', 'btn ghost', t('p_to_group', { name: window.Chat.name(room) })); b.dataset.ico = 'plus'; b.type = 'button';
      b.addEventListener('click', async () => { const e = await act(() => window.Chat.invite(g.seat, room.id)); say(e ? t('c_' + e) : t('p_sent'), !!e); });
      stack.append(b);
    }
    const blk = mk('button', 'btn ghost', t('p_block')); blk.dataset.ico = 'block'; blk.type = 'button';
    blk.addEventListener('click', async () => { const e = await act(() => window.Chat.block(g.seat)); say(e ? t('c_' + e) : t('p_blocked'), !!e); });
    stack.append(blk);
  }
  kids.push(stack, msg);
  card.replaceChildren(...kids);
  card.hidden = false;
  const x = Math.max(6, Math.min(cx + 12, window.innerWidth - card.offsetWidth - 6));
  const y = Math.max(6, Math.min(cy + 12, window.innerHeight - card.offsetHeight - 6));
  card.style.left = x + 'px'; card.style.top = y + 'px';
}

window.addEventListener('scroll', () => { if (!Bar.isFull()) { $('personCard').hidden = true; $('tip').hidden = true; } }, { passive: true });
const floorsCount = () => Math.max(1, Math.ceil(total / PER_FLOOR));
function renderFloor() {
  $('floorLabel').textContent = t('floor', { n: floor, m: floorsCount() });
  $('prevFloor').disabled = floor <= 1;
  $('nextFloor').disabled = floor >= floorsCount();
  $('count').textContent = t('guests', { n: fmt(total) });
  if (DEMO) { $('demoNote').hidden = false; $('demoNote').textContent = t('demo', { n: fmt(DEMO) }); $('demoFlag').hidden = false; $('demoBadge').hidden = false; }
  syncRoom();
  buildTicker();
}
// for screen readers: who is on this floor (the canvas itself is only a picture)
function renderGuestList(list) {
  $('guestList').replaceChildren(...list.map((g) => { const li = document.createElement('li'); li.textContent = g.nick + ', ' + t('tip_seat', { n: g.seat }); return li; }));
}

// ---------- the night-shift ticker: only true lines; the guest count is real, never in the demo ----------
let tickerText = '';
function buildTicker(force) {
  const box = $('tickerIn'); if (!box) return;
  const lines = t('ticker').filter((s) => !s.includes('{n}') || (!DEMO && total > 0)).map((s) => s.split('{n}').join(fmt(total)));
  const key = lines.join('|');
  if (key === tickerText && !force) return;
  tickerText = key;
  const one = () => { const p = document.createElement('p'); lines.forEach((s, i) => { const span = document.createElement('span'); span.textContent = s; p.append(span); if (i < lines.length) { const star = document.createElement('i'); star.textContent = '★'; p.append(star); } }); return p; };
  box.replaceChildren(one(), one());
  const measure = () => {
    const w = Math.round(box.firstChild.getBoundingClientRect().width / 2) * 2; if (!w) return;
    box.style.setProperty('--tw', -w + 'px');
    box.style.animationDuration = (w / 40) + 's';
    box.style.animationTimingFunction = 'steps(' + (w / 2) + ')';
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); else measure();
}

let floorReq = 0;
async function loadFloor(fresh) {
  let list = [];
  const my = ++floorReq, fl = floor;
  if (DEMO) {
    list = demoList.slice((floor - 1) * PER_FLOOR, floor * PER_FLOOR);
  } else if (sb) {
    const [c, f] = await Promise.all([sb.rpc('bar_count'), sb.rpc('bar_floor', { p_floor: fl })]);
    if (my !== floorReq || fl !== floor) return;          // a newer request (or another floor) won
    if (!c.error) total = c.data || 0;
    if (f.error) { renderFloor(); return; }               // keep the people we have instead of emptying the bar
    list = f.data || [];
  }
  if (floor > floorsCount()) { floor = floorsCount(); return loadFloor(true); }
  Bar.setGuests(list.map((g) => ({ seat: g.seat, nick: g.nick, balance: g.balance, look: g.look || null })), fresh);
  renderGuestList(list);
  renderFloor();
}
function goFloor(n, focusSeat) {
  const target = Math.max(1, Math.min(floorsCount(), n));
  const changed = target !== floor;
  floor = target;
  const p = changed ? loadFloor(true) : Promise.resolve();
  p.then(() => { if (focusSeat != null) Bar.focus(focusSeat); });
}
$('prevFloor').addEventListener('click', () => goFloor(floor - 1));
$('nextFloor').addEventListener('click', () => goFloor(floor + 1));
$('namesToggle').addEventListener('change', (e) => Bar.setShowAll(e.target.checked));

$('findForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = $('findInput').value.trim().toLowerCase();
  if (!q) return;
  let hit = null;
  if (DEMO) {
    const i = demoList.findIndex((g) => g.nick.toLowerCase() === q);
    if (i >= 0) hit = { seat: demoList[i].seat, floor: Math.floor(i / PER_FLOOR) + 1 };
  } else if (sb) {
    const { data } = await sb.rpc('find_guest', { p_nick: q });
    hit = data;
  }
  if (!hit) { const f = $('findInput'); f.value = ''; f.classList.add('bad'); f.placeholder = t('not_found'); setTimeout(() => { f.classList.remove('bad'); f.placeholder = t('find_ph'); f.value = f.value || q; }, 2500); return; }
  goFloor(hit.floor, hit.seat);
  if (!Bar.isFull()) $('bar').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ---------- bar coins history ----------
window.addEventListener('sh:points', async () => { if (!sb || !me) return; const { data } = await sb.rpc('my_card'); if (data && data.ok) { me = data; renderMe(); } });
async function loadPointsHistory() {
  if (!sb || !me) return;
  const { data, error } = await sb.rpc('my_points_log');
  const list = $('pointsList');
  if (error) { const li = document.createElement('li'); li.textContent = t('ph_err'); list.replaceChildren(li); return; }
  const rows = (data || []).map((r) => {
    const li = document.createElement('li');
    const what = r.reason === 'referral' ? t('ph_referral', { nick: r.from_nick || '?' }) : r.reason === 'transfer_in' ? t('ph_transfer_in', { nick: r.from_nick || '?' }) : r.reason === 'transfer_out' ? t('ph_transfer_out', { nick: r.from_nick || '?' }) : r.reason === 'bonus' ? t('ph_bonus') : r.reason;
    const when = new Date(r.at).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'short' });
    const left = document.createElement('span'); left.textContent = when + ' \u00b7 ' + what;
    const right = document.createElement('b'); right.textContent = (r.amount > 0 ? '+' : '') + fmt(r.amount);
    li.append(left, right); return li;
  });
  if (!rows.length) { const li = document.createElement('li'); li.textContent = t('ph_empty'); rows.push(li); }
  list.replaceChildren(...rows);
}

// ---------- my card ----------
let lastPointsKey = '';
function renderMe() {
  document.querySelectorAll('#seatBtn, .seat-big, .seat-again').forEach((b) => { b.textContent = me ? t('my_seat_btn') : t('seat_btn'); });
  $('myCard').hidden = !me; document.body.classList.toggle('seated', !!me);
  if (me) Bar.preview($('myFace'), me.nick, me.look);
  Bar.setMe(me ? me.seat : null);
  syncRoom();
  window.dispatchEvent(new CustomEvent('sh:me'));
  if (!me) return;
  $('mySeat').textContent = '#' + me.seat;
  $('myFloor').textContent = me.floor;
  $('myRefs').textContent = fmt(me.refs || 0);
  $('myBal').textContent = me.balance == null ? t('soon_short') : fmt(me.balance);
  $('myPoints').textContent = fmt(me.points || 0);
  const pk = me.seat + ':' + (me.points || 0);
  if (pk !== lastPointsKey) { lastPointsKey = pk; loadPointsHistory(); }
  $('refHint').textContent = t('ref_hint2', { n: fmt(me.ref_reward || 10000) });
  $('refLink').value = location.origin + location.pathname + '?ref=' + me.seat;
  const addr = myAddress();
  $('myWallet').textContent = '\u2713 ' + t('wallet_ok') + (addr ? ' ' + shortAddr(addr) : '');
  $('myLookBox').hidden = !!me.look;
}
async function loadMe() {
  if (!sb || !user) { me = null; renderMe(); return; }
  const { data, error } = await sb.rpc('my_card');
  if (error) { $('seatBtn').textContent = t('seat_btn'); setTimeout(loadMe, 8000); return; }
  me = data && data.ok ? data : null;
  if (me) localStorage.removeItem('sh_ref');
  renderMe();
  if (!me) openReg();
  else { closeReg(); goFloor(me.floor, me.seat); }
}
// Copy that tells the truth. The old way goes first: it works at once, inside the click; the new one may be forbidden by the browser and answers too late for a second try
async function copyText(text, near) {
  const a = document.createElement('textarea'), was = document.activeElement; a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px';
  ((near && near.closest('dialog, .modal')) || document.body).append(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* not allowed here */ }
  a.remove(); if (was && was.focus) was.focus({ preventScroll: true });
  if (!ok) try { await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(no, 1500))]); ok = true; } catch (e) { ok = false; }
  return ok;
}
for (const [btn, txt] of [['caCopy', 'caText'], ['caFull', 'caCode']]) $(btn).addEventListener('click', async () => {
  const b = $(btn), ok = await copyText(CONFIG.ca, b); if (!ok) getSelection().selectAllChildren($(txt)); // at least it is selected: Ctrl+C
  b.textContent = t(ok ? 'copied' : 'copy_sel'); setTimeout(() => { b.textContent = t('copy'); }, ok ? 1500 : 4000);
});
$('copyRef').addEventListener('click', async () => {
  if (!await copyText($('refLink').value, $('refLink'))) $('refLink').select();
  $('copyRef').textContent = t('copied');
  setTimeout(() => { $('copyRef').textContent = t('copy'); }, 1500);
});
$('findMe').addEventListener('click', () => { if (me) { goFloor(me.floor, me.seat); $('bar').scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
$('logout').addEventListener('click', async () => {
  if (!sb) return;
  $('logout').disabled = true;
  ['sh_wallet', 'sh_ref', 'sh_wl'].forEach((k) => localStorage.removeItem(k));
  try { await sb.auth.signOut(); } finally { $('logout').disabled = false; }
});

// ---------- registration ----------
function setErr(s, info) { $('regErr').textContent = s || ''; $('regErr').classList.toggle('info', !!info); $('regErr').dataset.ico = info ? 'info' : 'warn'; if (s && !$('regModal').hidden) try { $('regErr').scrollIntoView({ block: 'nearest' }); } catch (e) { /* old browsers */ } }
const STATEMENT = 'Take a seat at the Still Here bar. This signature only proves you own this wallet. It is free and moves no funds.';
let linkState = null;
$('signBtn').addEventListener('click', () => { if ($('signBtn').disabled) return; $('signBtn').disabled = true; setTimeout(() => { $('signBtn').disabled = false; }, 4000); setErr(t('link_hint', { w: WalletLink.name(linkState && linkState.kind) }), true); try { WalletLink.sign(STATEMENT); } catch (e) { setErr(t('e_lost')); } });
$('otherWallet').addEventListener('click', async () => { if (sb) await sb.auth.signOut(); user = null; WalletLink.reset(); linkState = null; localStorage.removeItem('sh_wallet'); openReg(); });
$('linkReset').addEventListener('click', () => { WalletLink.reset(); linkState = null; openReg(); });
// returning from the wallet app (phone): finish connecting / signing
async function resumeWalletLink() {
  if (!sb || !window.WalletLink || !WalletLink.ready()) return;
  const r = WalletLink.resume();
  linkState = r;
  if (r.state === 'none') return;
  if (r.state === 'connected') { openReg(); return; }
  if (r.state === 'lost') { if (user) { linkState = null; return; } openReg(); setErr(t('e_lost'), true); return; }
  if (r.state === 'error') {
    if (r.step === 'sign' && r.address) linkState = { state: 'connected', address: r.address, kind: r.kind };   // M2: cancel at step 2 keeps step 2
    openReg(); setErr(r.rejected ? t('e_rejected') : t('e_wallet_fail')); return;
  }
  if (r.state === 'signed') {
    const { error } = await sb.auth.signInWithWeb3({ chain: 'solana', message: r.message, signature: r.signature });
    linkState = null;
    if (!error) localStorage.setItem('sh_wallet', r.address);
    if (error) { openReg(); setErr(t('e_wallet_fail') + ' (' + (error.message || error.code || '?') + ')'); }
  }
}
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const inAppBrowser = /FBAN|FBAV|Instagram|Twitter|Line\/|Telegram|TikTok|CriOS|FxiOS|EdgiOS/i.test(navigator.userAgent);
function walletProvider(kind) {
  if (kind === 'solflare') return window.solflare || null;
  return (window.phantom && window.phantom.solana) || (window.solana && window.solana.isPhantom ? window.solana : null);
}
function walletLink(kind) {
  const here = encodeURIComponent(location.href.split('#')[0]), origin = encodeURIComponent(location.origin);
  return kind === 'solflare' ? 'https://solflare.com/ul/v1/browse/' + here + '?ref=' + origin : 'https://phantom.app/ul/browse/' + here + '?ref=' + origin;
}
const shortAddr = (a) => a ? a.slice(0, 4) + '…' + a.slice(-4) : '';
function myAddress() {
  const u = user || {};
  const m = (u.user_metadata && u.user_metadata.custom_claims && u.user_metadata.custom_claims.address) || '';
  let id = '';
  for (const i of (u.identities || [])) { const d = i.identity_data || {}; id = id || d.address || (d.custom_claims && d.custom_claims.address) || ''; if (!id && String(d.sub || '').startsWith('web3:solana:')) id = String(d.sub).split(':')[2]; }
  return m || id || localStorage.getItem('sh_wallet') || '';
}
function showMobileBox(on) {
  $('mobileBox').hidden = !on;
  $('openPhantom').href = walletLink('phantom'); $('openSolflare').href = walletLink('solflare');
}
function openReg() {
  setErr(''); doorCheck('off');
  const signedIn = !!user;
  $('stepConnect').hidden = signedIn;
  $('stepNick').hidden = !signedIn;
  if (signedIn) renderRegLook();
  const noProvider = !walletProvider('phantom') && !walletProvider('solflare');
  const viaApp = isMobile && noProvider && window.WalletLink && WalletLink.ready();
  const linked = viaApp && linkState && linkState.state === 'connected';
  $('connectPhantom').hidden = (isMobile && noProvider && !viaApp) || linked;
  $('connectSolflare').hidden = (isMobile && noProvider && !viaApp) || linked;
  $('linkStep').hidden = !linked;
  $('stepConnect').classList.toggle('linked', !!linked);
  $('regTitle').textContent = linked ? t('almost') : t('reg_t');
  $('connectPhantom').textContent = viaApp ? t('login_phantom') : t('connect_phantom');
  $('connectSolflare').textContent = viaApp ? t('login_solflare') : t('connect_solflare');
  if (linked) {
    $('linkOk').textContent = '✓ ' + t('wallet_ok') + ' ' + shortAddr(linkState.address);
    $('linkHint').textContent = t('step2_hint', { w: WalletLink.name(linkState.kind) });
    $('signBtn').textContent = t('sign_btn', { w: WalletLink.name(linkState.kind) });
  }
  showMobileBox(isMobile && noProvider && !linked);
  // the wallet came back to a tab that remembers nothing (a private tab, a page inside another app): the way that always works goes first
  const lost = isMobile && noProvider && !!linkState && linkState.state === 'lost';
  if (lost) $('regTitle').textContent = t('lost_t');
  $('openPhantom').className = lost ? 'btn' : 'small-link';
  $('openPhantom').textContent = t(lost ? 'mob_main' : 'mob_alt');
  $('stepConnect').classList.toggle('lost', lost);
  if (DEMO) {   // the demo has no server: say so instead of showing keys that cannot work
    $('connectPhantom').hidden = $('connectSolflare').hidden = true; showMobileBox(false);
    setErr(t('demo_seat'), true);
  }
  const addr = myAddress();
  $('walletOk').textContent = signedIn && addr ? '\u2713 ' + t('wallet_ok') + ' ' + shortAddr(addr) : (signedIn ? '\u2713 ' + t('wallet_ok') : '');
  const ref = storedRef();
  $('invitedBy').hidden = !ref;
  if (ref) $('invitedBy').textContent = t('invited', { n: ref });
  const wasOpen = !$('regModal').hidden;
  $('regModal').hidden = false;
  $('personCard').hidden = true; $('tip').hidden = true;
  const toastBox = document.getElementById('chatToast'); if (toastBox) toastBox.hidden = true;
  if (!wasOpen) {
    lastFocus = document.activeElement;
    document.body.classList.add('modal-open');
    setTimeout(() => { const f = signedIn ? $('nickInput') : [$('signBtn'), $('connectPhantom'), $('connectSolflare')].find((b) => b && !b.hidden && b.offsetParent); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 30);
  }
}
let lastFocus = null;
function closeReg() {
  if ($('regModal').hidden) return;
  $('regModal').hidden = true;
  document.body.classList.remove('modal-open');
  if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
}
$('seatBtn').addEventListener('click', () => {
  if (me) { goFloor(me.floor, me.seat); $('myCard').scrollIntoView({ behavior: 'smooth' }); return; }
  openReg();
});
$('closeReg').addEventListener('click', closeReg);
$('regModal').addEventListener('click', (e) => { if (e.target === $('regModal')) closeReg(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('regModal').hidden) { closeReg(); return; }
  if (!$('jukeModal').hidden) { closeJuke(); return; }
  if (!$('tipModal').hidden) { window.Tips.close(); return; }
  if (!$('personCard').hidden) { $('personCard').hidden = true; return; }
  if (!$('chatPanel').hidden) { $('chatClose').click(); return; }
  if (Bar.isFull()) exitRoom();
});

// while the wallet or the server is thinking, the pressed button says so (a mug fills up in it)
function busy(on, id) {
  ['connectPhantom', 'connectSolflare', 'takeSeat'].forEach((k) => {
    const b = $(k); b.disabled = on;
    if (on && k === id) { b.dataset.was = b.textContent; b.dataset.wasIco = b.dataset.ico || ''; b.textContent = t(k === 'takeSeat' ? 'checking' : 'waiting'); b.dataset.ico = 'beer'; b.classList.add('wait'); }
    else if (!on && b.classList.contains('wait')) { b.textContent = b.dataset.was; b.dataset.ico = b.dataset.wasIco; b.classList.remove('wait'); }
  });
}

async function connect(kind) {
  setErr('');
  if (!sb) return setErr(t('e_offline'));
  const provider = walletProvider(kind);
  const name = kind === 'solflare' ? 'Solflare' : 'Phantom';
  if (!provider) {
    if (isMobile && inAppBrowser) { setErr(t('e_inapp')); showMobileBox(true); return; }
    if (isMobile && window.WalletLink && WalletLink.ready()) { setErr(t('link_hint', { w: name }), true); WalletLink.start(kind); return; }
    if (isMobile) { location.href = walletLink(kind); return; }
    return setErr(t('no_ext', { w: name }));
  }
  busy(true, kind === 'solflare' ? 'connectSolflare' : 'connectPhantom');
  try {
    const res = await provider.connect();
    const pk = (res && res.publicKey) || provider.publicKey;
    const { error } = await sb.auth.signInWithWeb3({
      chain: 'solana', wallet: provider,
      statement: STATEMENT
    });
    if (error) throw error;
    if (pk) localStorage.setItem('sh_wallet', pk.toString());
    walletKind = kind;
  } catch (e) {
    const msg = (e && e.message) || 'wallet';
    if (/reject|cancel|denied|declin/i.test(msg)) setErr(t('e_rejected'));
    else if (isMobile) { setErr(t('e_mobile')); if (!provider) showMobileBox(true); }
    else setErr(t('e_generic', { m: msg }));
  } finally { busy(false); }
}
$('connectPhantom').addEventListener('click', () => connect('phantom'));
$('connectSolflare').addEventListener('click', () => connect('solflare'));

let regLook = null;
function renderRegLook() {
  document.querySelectorAll('.look-btn').forEach((b) => b.classList.toggle('on', b.dataset.look === regLook));
}
// the windows on the "who are you" buttons: the chosen character tries on looks, because the real one is drawn by lot
const lookT = {};
function dressUp(btn, spin) {
  const c = btn.querySelector('canvas'), list = Bar.PRESETS[btn.dataset.look]; if (!c || !list) return;
  let i = 0; const draw = () => Bar.preview(c, 'guest', list[i % list.length]);
  draw(); clearInterval(lookT[btn.dataset.look]);
  if (spin && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) lookT[btn.dataset.look] = setInterval(() => { if (!btn.offsetParent || !btn.classList.contains('on')) return; i++; draw(); }, 600);
}
document.querySelectorAll('.look-btn').forEach((b) => dressUp(b, true));
document.querySelectorAll('.my-look-btn').forEach((b) => dressUp(b, false));
document.querySelectorAll('[data-click]').forEach((b) => b.addEventListener('click', () => $(b.dataset.click).click()));
document.querySelectorAll('.look-btn').forEach((b) => b.addEventListener('click', () => { regLook = b.dataset.look; renderRegLook(); }));
document.querySelectorAll('.my-look-btn').forEach((b) => b.addEventListener('click', async () => {
  if (!me || !sb || me.look) return;
  const { data } = await sb.rpc('set_look', { p_look: b.dataset.look });
  if (data && data.ok) { me = data; renderMe(); loadFloor(false); }
}));
// the door check, shown: while the server checks, every rule waits ("…"); then they light up one by one, ✓ or ✗.
// Only a picture of the server's answer: the check itself is the server's, nothing here decides anything.
const DOOR_CODES = ['low_balance', 'few_txs', 'too_new'];
function doorCheck(state, failCode) {
  const box = $('checkList'), rl = CONFIG.rules;
  const rules = [[rl.minSol, 'rule_sol', 'low_balance'], [rl.minTxs, 'rule_txs', 'few_txs'], [rl.minDays, 'rule_days', 'too_new']].filter((r) => r[0]);
  if (state === 'off' || !rules.length) { box.hidden = true; box.replaceChildren(); return Promise.resolve(); }
  if (state === 'run' || !box.children.length) {
    box.replaceChildren(...rules.map(([n, k, code]) => { const li = document.createElement('li'); li.textContent = t(k, { n }); li.dataset.code = code; li.className = 'wait'; return li; }));
    box.hidden = false;
    if (state === 'run') return Promise.resolve();
  }
  const calmNow = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, lis = [...box.children];
  return new Promise((done) => {
    lis.forEach((li, i) => setTimeout(() => {
      li.className = state === 'ok' ? 'pass' : (li.dataset.code === failCode ? 'fail' : 'skip');
      if (i === lis.length - 1) setTimeout(done, calmNow ? 0 : 320);
    }, calmNow ? 0 : 140 + i * 160));
  });
}
$('stepNick').addEventListener('submit', async (e) => {
  e.preventDefault();
  setErr('');
  const nick = $('nickInput').value.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) return setErr(t('e_nick_bad'));
  const flat = nick.toLowerCase().replace(/_/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
  if (/^(dev|devs|admin|mod|mods|moder|staff|support|help|official|owner|founder|ceo|barkeep|bartender|barman|raccoon|racoon|enot|stillhere|airdrop|phantom|solflare)/.test(flat) || /(admin|support|official|stillhere|barkeep|raccoon|racoon|moderator|airdrop)/.test(flat)) return setErr(t('e_nick_reserved'));
  if (!regLook) return setErr(t('e_look'));
  busy(true, 'takeSeat'); doorCheck('run');
  const ref = storedRef();
  let { data, error } = await sb.rpc('register', { p_nick: nick, p_ref: ref, p_look: regLook });
  if (error && ref) { localStorage.removeItem('sh_ref'); ({ data, error } = await sb.rpc('register', { p_nick: nick, p_ref: null, p_look: regLook })); }
  busy(false);
  if (error) { doorCheck('off'); return setErr(t('e_generic', { m: error.message })); }
  if (!data || !data.ok) {
    const code = (data && data.error) || 'generic';
    await doorCheck(DOOR_CODES.includes(code) ? 'fail' : 'off', code);
    return setErr(t('e_' + code, { sol: CONFIG.rules.minSol, txs: CONFIG.rules.minTxs, days: CONFIG.rules.minDays, m: code }));
  }
  setErr('');
  await doorCheck('ok');
  localStorage.removeItem('sh_ref');
  me = data;
  renderMe(); closeReg(); doorCheck('off');
  await loadFloor(false);
  goFloor(me.floor, me.seat);
  if (Bar.isFull()) { Bar.followMe(); } else $('myCard').scrollIntoView({ behavior: 'smooth' });
});

// on a desktop the header key appears only when the big yellow one has scrolled away: one main action at a time
if ('IntersectionObserver' in window) new IntersectionObserver((es) => document.body.classList.toggle('cta-in-view', es[0].isIntersecting)).observe(document.querySelector('.seat-big'));

// ---------- the page around the bar: header over the scene, the ticker, sections coming in ----------
const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const onScroll = () => document.body.classList.toggle('scrolled', window.scrollY > 24);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('enterLink').addEventListener('click', (e) => { e.preventDefault(); $('room').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); });
if ('IntersectionObserver' in window) {
  // animations stop when they are off screen
  const pause = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('paused', !e.isIntersecting)));
  document.querySelectorAll('.hero, .ticker, .closing').forEach((n) => pause.observe(n));
  // sections rise in once; the .pre class is set only here, so without JS everything is simply visible
}
// sections rise in once. A plain scroll check (a handful of elements), so nothing can stay hidden if an observer never fires;
// the .pre class is set only here, so without JS everything is simply visible
if (!calm) {
  let waiting = [...document.querySelectorAll('[data-rise]')].filter((n) => n.getBoundingClientRect().top > innerHeight);
  waiting.forEach((n) => n.classList.add('pre'));
  const check = () => {
    if (!waiting.length) return;
    waiting = waiting.filter((n) => { if (n.getBoundingClientRect().top < innerHeight * 0.94) { n.classList.add('in'); return false; } return true; });
    if (!waiting.length) window.removeEventListener('scroll', check);
  };
  window.addEventListener('scroll', check, { passive: true }); window.addEventListener('resize', check);
}

// ---------- start ----------
$('langBtn').addEventListener('click', () => { lang = lang === 'ru' ? 'en' : 'ru'; localStorage.setItem('sh_lang', lang); applyLang(); });
if (CONFIG.xLink) { $('xLink').href = CONFIG.xLink; $('xLink').hidden = false; }

if (DEMO) {
  const words = ['still', 'here', 'hodl', 'gm', 'night', 'bar', 'last', 'call', 'stool', 'cope', 'stay', 'lamp'];
  for (let i = 1; i <= DEMO; i++) demoList.push({ seat: i, nick: 'demo_' + words[i % words.length] + i, balance: null });   // no token yet: test characters show "soon", never a made-up balance
  total = DEMO;
}
applyLang();
loadFloor(true);
resumeWalletLink();
setInterval(() => { if (!document.hidden) loadFloor(false); }, CONFIG.pollMs);
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadFloor(false); });
if (sb) {
  sb.auth.onAuthStateChange((_ev, session) => {
    const next = session ? session.user : null;
    if ((next && next.id) === (user && user.id)) return;
    user = next;
    setTimeout(loadMe, 0);
  });
}
if (new URLSearchParams(location.search).get('ad') === '1') Bar.showAd();   // a quick look at the dance floor ad
