// Still Here: page logic. Everything you may need to change is in CONFIG.
const CONFIG = {
  xLink: '',   // new X link (empty = button hidden)
  supabaseUrl: 'https://bddnexpjxyrsqxkhmuqi.supabase.co',
  supabaseKey: 'sb_publishable_9h0hnUnt1Q7WGxJpCR4qFw_niAJLgl9', // public key, safe for the site
  rules: { minSol: 0, minTxs: 0, minDays: 0 }, // shown in the modal; the server has its own copy in public.config
  pollMs: 45000
};
const PER_FLOOR = 100;

// ---------- texts ----------
const T = {
  en: {
    seat_btn: 'Take a seat', my_seat_btn: 'My seat',
    hero_html: 'Everyone left.<br><span>We\'re still here.</span>',
    sub: 'The party is over, the lights are low, the bar is almost empty. This is the place for the people who stayed.',
    soon: 'COMING SOON', names: 'Show all names', find: 'Find', find_ph: 'Find a nick',
    hint: 'Hover over (or tap) anyone in the bar to see who they are.',
    floor: 'Floor {n} / {m}', guests: '{n} still here', empty: 'Everyone left. Be the first one still here.',
    my_t: 'Your seat', my_seat: 'seat', my_floor: 'floor', my_refs: 'friends you brought',
    ref_hint: 'Bring a friend to the bar with your link. They need a real wallet too.',
    copy: 'Copy', copied: 'Copied!', find_me: 'Find me', logout: 'Log out',
    how_t: 'How to get a seat',
    how1_t: '1. Connect a wallet', how1: 'Phantom or Solflare. You sign a free message. No funds move, nothing is approved.',
    how2_t: '2. Pass the door check', how2: 'Only real, active wallets get in: some SOL on it, a real transaction history, not created yesterday.',
    how3_t: '3. Pick a nick', how3: 'Your pixel character walks into the bar with your nick. Bring friends with your link.',
    why_t: 'Why the door check?',
    why1_t: 'No bots at the bar', why1: 'Every person you see here is a real wallet that passed the check. No fake crowds, no inflated numbers.',
    why2_t: 'Your wallet stays private', why2: 'Other guests see only your nick, seat and $STILLHERE balance. Never your wallet address.',
    why3_t: 'The barkeep', why3: 'The raccoon behind the bar is ours. He\'s not a guest and never counts as one. He just stays.',
    disclaimer: '$STILLHERE is a memecoin with no intrinsic value and no promises of profit. Not financial advice: you can lose everything you put in. Bar coins are internal points with no monetary value. The team never DMs first and never asks for your seed phrase.',
    reg_t: 'Take a seat', reg_intro: 'The door checks that your wallet is real:',
    rule_sol: 'at least {n} SOL on it', rule_txs: 'at least {n} transactions', rule_days: 'first transaction more than {n} days ago',
    reg_sign: 'Signing is free and only proves the wallet is yours. No funds move.',
    connect_phantom: 'Connect Phantom', connect_solflare: 'Connect Solflare',
    nick_label: 'Your nick (3–16 letters, numbers or _)',
    balance_note: 'Everyone in the bar will see your nick, seat and $STILLHERE balance. Your wallet address stays hidden.',
    take: 'Take my seat', invited: 'You were invited by seat #{n}.', checking: 'Checking your wallet…',
    tip_seat: 'Seat #{n}', tip_bal: '$STILLHERE: {v}', soon_short: 'soon',
    barkeep1: 'Barkeep raccoon', barkeep2: 'Not a guest. Click to talk.', barkeep3: 'Wipes the same glass since the crash.',
    demo: 'DEMO: {n} test characters. Not real guests.',
    no_ext: '{w} not found. Install it, then reload this page.',
    e_nick_bad: 'Nick: 3–16 characters, only letters, numbers and _.',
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
    hint: 'Hover over anyone to see who they are. Click a person to invite them to a chat. Zoom with + / − and drag to look around.',
    e_nick_reserved: 'This nick looks official (admin, support, team…). Pick another one.',
    say: ['gm', 'still here?', 'last call… just kidding', 'chart is red. I\'m staying.', 'who turned off the music?', 'one more round', 'HODL is a lifestyle', 'everyone left. not you.'],
    welcome: 'welcome, {nick}!',
    p_you: 'This is you.', p_need_seat: 'Take a seat to chat with people here.', p_new_chat: 'Message / invite to chat',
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
    hint: 'Наведи мышку (или нажми) на любого в баре, чтобы узнать, кто это.',
    floor: 'Этаж {n} / {m}', guests: 'Всё ещё здесь: {n}', empty: 'Все ушли. Стань первым, кто остался.',
    my_t: 'Твоё место', my_seat: 'место', my_floor: 'этаж', my_refs: 'друзей привёл',
    ref_hint: 'Приведи друга в бар по своей ссылке. Ему тоже нужен настоящий кошелёк.',
    copy: 'Копировать', copied: 'Скопировано!', find_me: 'Найти меня', logout: 'Выйти',
    how_t: 'Как занять место',
    how1_t: '1. Подключи кошелёк', how1: 'Phantom или Solflare. Подписываешь бесплатное сообщение. Деньги не двигаются, ничего не одобряется.',
    how2_t: '2. Пройди фейсконтроль', how2: 'Пускаем только настоящие живые кошельки: есть SOL, есть история транзакций, создан не вчера.',
    how3_t: '3. Выбери ник', how3: 'Твой пиксельный человечек заходит в бар с твоим ником. Приводи друзей по своей ссылке.',
    why_t: 'Зачем фейсконтроль?',
    why1_t: 'В баре нет ботов', why1: 'Каждый человек здесь — настоящий кошелёк, прошедший проверку. Никакой массовки и накрученных цифр.',
    why2_t: 'Кошелёк остаётся скрытым', why2: 'Другие видят только твой ник, место и баланс $STILLHERE. Адрес кошелька — никогда.',
    why3_t: 'Бармен', why3: 'Енот за стойкой — наш. Он не гость и никогда не считается гостем. Он просто остаётся.',
    disclaimer: '$STILLHERE — мемкоин без внутренней ценности и без обещаний прибыли. Не финансовый совет: можно потерять всё вложенное. Монеты бара — внутренние очки без денежной стоимости. Команда никогда не пишет первой и никогда не просит seed-фразу.',
    reg_t: 'Занять место', reg_intro: 'На входе проверяем, что кошелёк настоящий:',
    rule_sol: 'на нём не меньше {n} SOL', rule_txs: 'не меньше {n} транзакций', rule_days: 'первая транзакция больше {n} дней назад',
    reg_sign: 'Подпись бесплатная и только доказывает, что кошелёк твой. Деньги не двигаются.',
    connect_phantom: 'Подключить Phantom', connect_solflare: 'Подключить Solflare',
    nick_label: 'Твой ник (3–16 латинских букв, цифр или _)',
    balance_note: 'Все в баре увидят твой ник, место и баланс $STILLHERE. Адрес кошелька скрыт.',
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
    hint: 'Наведи мышку на любого, чтобы узнать, кто это. Нажми на человечка, чтобы позвать его в чат. Приближай кнопками + / − и двигай бар мышкой.',
    e_nick_reserved: 'Ник похож на официальный (admin, support, team…). Выбери другой.',
    say: ['gm', 'всё ещё здесь?', 'последний заказ… шучу', 'график красный. я остаюсь.', 'кто выключил музыку?', 'ещё по одной', 'HODL — это стиль жизни', 'все ушли. но не ты.'],
    welcome: 'привет, {nick}!',
    p_you: 'Это ты.', p_need_seat: 'Займи место, чтобы общаться с людьми в баре.', p_new_chat: 'Написать / позвать в чат',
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
  bk_name: 'Barkeep raccoon', bk_short: 'Raccoon', bk_note: 'The raccoon is a bot with prepared answers. Ask about the launch, the coin, getting a seat, chats, safety… or order a beer. He has a few secrets too.',
  bk_hello: 'gm! I\'m the barkeep. Everyone left, I stayed. Ask me anything: launch, address, how to get a seat… or just order a beer 🍺',
  bk_beer: 'Coming right up! 🍺 One cold one for you.', bk_launch: 'Soon. No date yet. It will be announced here on the site and on our X. No rush, we\'re still here.',
  bk_ca: 'There is no token address yet. It will appear only on this site at launch. Anyone posting an address before that is a scammer.',
  bk_buy: 'Not yet. When it launches: Phantom or Solflare, a bit of SOL, then pump.fun with the address from this site.',
  bk_seat: 'Press "Take a seat", connect Phantom or Solflare, sign a free message, pick a nick. The door only lets in real, active wallets.',
  bk_bots: 'The door check stops bots: a seat needs a real wallet with some SOL, a history and some age. Everyone here is a real person.',
  bk_safety: 'Never share your seed phrase. The team never DMs first. Links and wallet addresses are blocked in chats.',
  bk_music: 'Press the note button in the corner of the bar. The music is made right here in code, so it belongs to no one else.',
  bk_who: 'I\'m the raccoon behind the bar. Everyone left after the party. I stayed. Someone has to.',
  bk_links: 'Our X link will show up at the top of the site soon. No Telegram: the community lives right here in the bar.',
  bk_hi: 'gm! Still here? Good. Pull up a stool.',
  bk_misc: ['Hmm. I\'m just a raccoon, but I\'m listening.', 'The chart is red, the beer is cold. Life is fine.', 'Everyone left. Not you. Respect.', 'Ask me about the launch, the address or a beer.'],
  demo_tag: 'demo', demo_note: 'DEMO: a test character answers with random lines. Nothing is sent anywhere.',
  demo_lines: ['gm!', 'still here 🫡', 'anyone knows when launch?', 'been here since the crash', 'one more beer?', 'this bar is cozy', 'lol same', 'HODL 💎'],
  ch_invited: 'You invited {nick}…', ch_empty_guest: 'Take a seat to chat with real people. The barkeep is here for everyone.',
  you: 'You', p_demo_invite: 'Invite to chat (demo)', sound_on: 'Music on', sound_off: 'Music off'
});
Object.assign(T.ru, {
  bk_name: 'Бармен-енот', bk_short: 'Енот', bk_note: 'Енот — бот с заготовленными ответами. Спроси про запуск, монету, как занять место, чаты, безопасность… или закажи пиво. У него есть и пара секретов.',
  bk_hello: 'gm! Я бармен. Все ушли, а я остался. Спрашивай: про запуск, адрес монеты, как занять место… или просто закажи пиво 🍺',
  bk_beer: 'Уже наливаю! 🍺 Холодное, как ты любишь.', bk_launch: 'Скоро. Даты пока нет, объявим здесь, на сайте, и в X. Не торопимся, мы всё ещё здесь.',
  bk_ca: 'Адреса монеты пока нет. Он появится только на этом сайте в момент запуска. Кто кидает адрес раньше — мошенник.',
  bk_buy: 'Пока нельзя. После запуска: Phantom или Solflare, немного SOL, потом pump.fun и адрес с этого сайта.',
  bk_seat: 'Нажми «Занять место», подключи Phantom или Solflare, подпиши бесплатное сообщение и выбери ник. На входе пускают только настоящие живые кошельки.',
  bk_bots: 'Фейсконтроль не пускает ботов: нужен настоящий кошелёк с SOL, историей и возрастом. Здесь все — живые люди.',
  bk_safety: 'Никому не давай seed-фразу. Команда никогда не пишет первой. Ссылки и адреса кошельков в чатах запрещены.',
  bk_music: 'Нажми кнопку с нотой в углу бара. Музыка сочиняется прямо в коде, поэтому она ничья, кроме нашей.',
  bk_who: 'Я енот за стойкой. После вечеринки все ушли. Я остался. Кто-то же должен.',
  bk_links: 'Ссылка на наш X скоро появится вверху сайта. Телеграма не будет: сообщество — здесь, в баре.',
  bk_hi: 'gm! Всё ещё здесь? Отлично. Присаживайся.',
  bk_misc: ['Хм. Я просто енот, но я тебя слушаю.', 'График красный, пиво холодное. Жизнь нормальная.', 'Все ушли. Но не ты. Уважаю.', 'Спроси меня про запуск, адрес монеты или закажи пиво.'],
  demo_tag: 'демо', demo_note: 'ДЕМО: тестовый человечек отвечает случайными фразами. Ничего никуда не отправляется.',
  demo_lines: ['gm!', 'всё ещё здесь 🫡', 'кто знает, когда запуск?', 'я тут с самого обвала', 'ещё по пиву?', 'уютный бар', 'ахах, тоже', 'HODL 💎'],
  ch_invited: 'Ты позвал {nick}…', ch_empty_guest: 'Займи место, чтобы общаться с живыми людьми. Бармен доступен всем.',
  you: 'Ты', p_demo_invite: 'Позвать в чат (демо)', sound_on: 'Музыка включена', sound_off: 'Музыка выключена'
});
Object.assign(T.en, {
  mob_note: 'On a phone you take your seat inside the wallet app: the site opens in the Phantom (or Solflare) browser, you connect there and take your seat. Later open the site through that same browser: your seat is there. In Safari you can watch the bar, but without signing in.',
  open_phantom: 'Open in Phantom', open_solflare: 'Open in Solflare', wallet_ok: 'Wallet connected:',
  e_rejected: 'You cancelled the request in the wallet. Press the button again when ready.',
  e_mobile: 'Could not connect the wallet here. On a phone, open the site in the Phantom browser with the button below.',
  mob_alt: 'Or open the site inside the Phantom browser', rules_off: 'test mode: any wallet can take a seat for now', c_exists: 'You already have a chat with this person: open "Chats".', toast_req: '{nick} wants to chat with you', toast_msg: 'New message from {nick}', toast_open: 'Open', l_terms: 'Terms of use', l_privacy: 'Privacy', l_rules: 'Bar rules', agree_html: 'By taking a seat you agree to the <a href="terms.html" target="_blank">Terms of use</a>, <a href="rules.html" target="_blank">Bar rules</a> and <a href="privacy.html" target="_blank">Privacy policy</a>. 18+.', ch_transfer: '{nick} sent {to} {n} bar coins', tr_btn: 'Send coins', tr_amount: 'Amount', tr_send: 'Send', tr_have: 'You have {n} bar coins', tr_note: 'Think twice about who you send to: transfers can\'t be undone, and the team never asks for coins.', tr_confirm: 'Send {n} bar coins to {nick}? This can\'t be undone.', c_no_points: 'Not enough bar coins.', c_bad_amount: 'Enter an amount above zero.', snd_on: 'Message sound on', snd_off: 'Message sound off', ph_transfer_in: 'from {nick}', ph_transfer_out: 'to {nick}', ph_bonus: 'bonus from the bar', my_points: 'bar coins', ca_label: 'Token address:', ref_hint2: 'Bring a friend with your link: when they take a seat, you get {n} bar coins.', points_note: 'Bar coins are the bar\'s own currency. Later you\'ll be able to spend them in the bar or exchange them for tokens — the terms will be announced later. They are not the $STILLHERE token itself.', points_hist: 'Bar coins history', ph_referral: 'friend {nick} took a seat', ph_empty: 'Nothing yet. Bring a friend with your link.', look_label: 'Who are you? (your look is picked at random, once)', look_once: 'Choose once: who are you? (your look is picked at random)', look_m: 'Man', look_f: 'Woman', e_look: 'Choose your character: man or woman.', full_on: 'Full screen', full_off: 'Exit full screen', almost: 'Almost there!', step2_hint: 'Last step: {w} opens once more, sign the free message and you come right back. No funds move.', step2: 'Step 2 of 2: confirm sign-in (free, no funds move)', login_phantom: 'Sign in with Phantom', login_solflare: 'Sign in with Solflare', other_wallet: 'Another wallet', sign_btn: 'Confirm sign-in in {w}',
  link_hint: 'The {w} app will open: approve, and it brings you back here.',
  e_lost: 'Sign-in was interrupted (maybe Safari private mode opened a new tab). Press "Connect" again in a normal tab.'
});
Object.assign(T.ru, {
  mob_note: 'На телефоне место занимается внутри приложения кошелька: сайт откроется в браузере Phantom (или Solflare), там подключишь кошелёк и займёшь место. Потом заходи на сайт через этот же браузер — твоё место будет там. В Safari бар тоже виден, но без входа.',
  open_phantom: 'Открыть в Phantom', open_solflare: 'Открыть в Solflare', wallet_ok: 'Кошелёк подключён:',
  e_rejected: 'Ты отменил запрос в кошельке. Нажми кнопку ещё раз, когда будешь готов.',
  e_mobile: 'Не получилось подключить кошелёк здесь. На телефоне открой сайт в браузере Phantom кнопкой ниже.',
  mob_alt: 'Или открой сайт в браузере Phantom', rules_off: 'тестовый режим: пока пускаем любой кошелёк', c_exists: 'У вас уже есть чат: открой «Чаты».', toast_req: '{nick} хочет с тобой пообщаться', toast_msg: 'Новое сообщение от {nick}', toast_open: 'Открыть', l_terms: 'Условия использования', l_privacy: 'Конфиденциальность', l_rules: 'Правила бара', agree_html: 'Занимая место, ты соглашаешься с <a href="terms.html" target="_blank">Условиями использования</a>, <a href="rules.html" target="_blank">Правилами бара</a> и <a href="privacy.html" target="_blank">Политикой конфиденциальности</a>. 18+.', ch_transfer: '{nick} перевёл {to} {n} монет бара', tr_btn: 'Перевести', tr_amount: 'Сколько', tr_send: 'Перевести', tr_have: 'У тебя {n} монет бара', tr_note: 'Думай, кому переводишь: перевод не отменить, а команда никогда не просит монеты.', tr_confirm: 'Перевести {n} монет бара игроку {nick}? Отменить будет нельзя.', c_no_points: 'Не хватает монет бара.', c_bad_amount: 'Введи сумму больше нуля.', snd_on: 'Звук сообщений включён', snd_off: 'Звук сообщений выключен', ph_transfer_in: 'перевод от {nick}', ph_transfer_out: 'перевод для {nick}', ph_bonus: 'бонус от бара', my_points: 'монет бара', ca_label: 'Адрес монеты:', ref_hint2: 'Приведи друга по своей ссылке: когда он займёт место, ты получишь {n} монет бара.', points_note: 'Монеты бара — внутренняя валюта бара. Со временем за них можно будет что-то купить в баре или обменять на токены — условия объявим позже. Это не сам токен $STILLHERE.', points_hist: 'История монет бара', ph_referral: 'друг {nick} занял место', ph_empty: 'Пока пусто. Приведи друга по своей ссылке.', look_label: 'Кто ты? (внешность выпадет случайно, выбор один раз)', look_once: 'Выбери один раз: кто ты? (внешность выпадет случайно)', look_m: 'Мужчина', look_f: 'Девушка', e_look: 'Выбери персонажа: мужчина или девушка.', full_on: 'На весь экран', full_off: 'Выйти из полноэкранного режима', almost: 'Почти готово!', step2_hint: 'Последний шаг: {w} откроется ещё раз — подпиши бесплатное сообщение, и он сразу вернёт тебя сюда. Деньги не двигаются.', step2: 'Шаг 2 из 2: подтверди вход (бесплатно, деньги не двигаются)', login_phantom: 'Войти через Phantom', login_solflare: 'Войти через Solflare', other_wallet: 'Другой кошелёк', sign_btn: 'Подтвердить вход в {w}',
  link_hint: 'Откроется приложение {w}: подтверди, и оно само вернёт тебя сюда.',
  e_lost: 'Вход прервался (возможно, частный режим Safari открыл новую вкладку). Нажми «Подключить» ещё раз в обычной вкладке.'
});
let lang = localStorage.getItem('sh_lang') || ((navigator.language || '').startsWith('ru') ? 'ru' : 'en');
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
  document.querySelectorAll('[data-ph]').forEach((n) => { n.placeholder = t(n.dataset.ph); });
  const rl = CONFIG.rules, rulesOff = !rl.minSol && !rl.minTxs && !rl.minDays;
  $('rulesList').replaceChildren(...(rulesOff ? [t('rules_off')] : [
    rl.minSol ? t('rule_sol', { n: rl.minSol }) : '', rl.minTxs ? t('rule_txs', { n: rl.minTxs }) : '', rl.minDays ? t('rule_days', { n: rl.minDays }) : ''
  ].filter(Boolean)).map((s) => { const li = document.createElement('li'); li.textContent = s; return li; }));
  Bar.setEmptyText(t('empty'));
  $('agreeNote').innerHTML = t('agree_html');
  renderFloor(); renderMe();
  renderSound();
}

// ---------- state ----------
const params = new URLSearchParams(location.search);
const DEMO = Math.min(5000, parseInt(params.get('demo') || '0', 10) || 0);
const refParam = parseInt(params.get('ref') || '', 10);
if (refParam > 0) localStorage.setItem('sh_ref', String(refParam));
const sb = (window.supabase && !DEMO) ? window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey) : null;
let total = 0, floor = 1, me = null, user = null, walletKind = null, demoList = [];

// ---------- bar ----------
Bar.init($('bar'), $('tip'), {
  tipLines: (g) => [g.nick, t('tip_seat', { n: g.seat }), t('tip_bal', { v: g.balance == null ? t('soon_short') : fmt(g.balance) })],
  barkeepLines: () => [t('barkeep1'), t('barkeep2'), t('barkeep3')],
  barkeepSay: () => { const s = t('say'); return s[Math.floor(Math.random() * s.length)]; },
  welcome: (nick) => t('welcome', { nick }),
  cheers: () => (lang === 'ru' ? 'держи! 🍺' : 'here you go! 🍺'),
  onSelect: showPerson,
  onBarkeep: () => window.Chat && window.Chat.openBarkeep(),
  onFull: () => renderFull()
});
$('zoomIn').addEventListener('click', () => Bar.zoomBy(1));
$('zoomOut').addEventListener('click', () => Bar.zoomBy(-1));
function renderSound() { const on = window.Music && Music.isOn(); $('soundBtn').textContent = on ? '\u266B' : '\u266A\u0338'; $('soundBtn').classList.toggle('on', !!on); $('soundBtn').title = on ? t('sound_on') : t('sound_off'); }
$('soundBtn').addEventListener('click', () => { if (window.Music) Music.toggle(); renderSound(); });
function renderFull() { const on = Bar.isFull(); $('fullBtn').innerHTML = on ? '&#x2715;' : '&#x26F6;'; $('fullBtn').title = on ? t('full_off') : t('full_on'); }
$('fullBtn').addEventListener('click', () => { Bar.setFull(!Bar.isFull()); renderFull(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && Bar.isFull()) { Bar.setFull(false); renderFull(); } });

// ---------- person card (click on someone in the bar) ----------
function showPerson(g, cx, cy) {
  const card = $('personCard');
  if (!g) { card.hidden = true; return; }
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const close = mk('button', 'close', '×'); close.type = 'button'; close.addEventListener('click', () => { card.hidden = true; });
  const msg = mk('div', 'p-msg', '');
  const kids = [close, mk('div', 'p-nick', g.nick),
    mk('div', 'p-meta', t('tip_seat', { n: g.seat }) + ' · ' + t('tip_bal', { v: g.balance == null ? t('soon_short') : fmt(g.balance) }))];
  const stack = mk('div', 'stack');
  const say = (text, bad) => { msg.textContent = text; msg.className = 'p-msg' + (bad ? ' bad' : ''); };
  if (DEMO) {
    const b = mk('button', 'btn', t('p_demo_invite')); b.type = 'button';
    b.addEventListener('click', () => { card.hidden = true; window.Chat.demoInvite(g); });
    stack.append(b); say(t('demo', { n: fmt(DEMO) }), true);
  } else if (!me) {
    const b = mk('button', 'btn', t('seat_btn')); b.type = 'button'; b.addEventListener('click', () => { card.hidden = true; openReg(); });
    stack.append(b); say(t('p_need_seat'));
  } else if (g.seat === me.seat) {
    say(t('p_you'));
  } else {
    const act = async (fn) => { stack.querySelectorAll('button').forEach((b) => { b.disabled = true; }); const err = await fn(); stack.querySelectorAll('button').forEach((b) => { b.disabled = false; }); return err; };
    const inv = mk('button', 'btn', t('p_new_chat')); inv.type = 'button';
    inv.addEventListener('click', async () => { const e = await act(() => window.Chat.invite(g.seat, null)); if (e === 'opened') { card.hidden = true; return; } if (e === 'exists') { say(t('c_exists')); return; } say(e ? t('c_' + e) : t('p_sent'), !!e); });
    stack.append(inv);
    for (const room of (window.Chat ? window.Chat.rooms() : [])) {
      if (room.members.length >= 10 || room.members.some((m) => m.seat === g.seat)) continue;
      const b = mk('button', 'btn ghost', t('p_to_group', { name: window.Chat.name(room) })); b.type = 'button';
      b.addEventListener('click', async () => { const e = await act(() => window.Chat.invite(g.seat, room.id)); say(e ? t('c_' + e) : t('p_sent'), !!e); });
      stack.append(b);
    }
    const blk = mk('button', 'btn ghost', t('p_block')); blk.type = 'button';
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

const floorsCount = () => Math.max(1, Math.ceil(total / PER_FLOOR));
function renderFloor() {
  $('floorLabel').textContent = t('floor', { n: floor, m: floorsCount() });
  $('prevFloor').disabled = floor <= 1;
  $('nextFloor').disabled = floor >= floorsCount();
  $('count').textContent = t('guests', { n: fmt(total) });
  if (DEMO) { $('demoNote').hidden = false; $('demoNote').textContent = t('demo', { n: fmt(DEMO) }); }
}

async function loadFloor(fresh) {
  let list = [];
  if (DEMO) {
    list = demoList.slice((floor - 1) * PER_FLOOR, floor * PER_FLOOR);
  } else if (sb) {
    const [c, f] = await Promise.all([sb.rpc('bar_count'), sb.rpc('bar_floor', { p_floor: floor })]);
    if (!c.error) total = c.data || 0;
    if (!f.error) list = f.data || [];
  }
  if (floor > floorsCount()) { floor = floorsCount(); return loadFloor(true); }
  Bar.setGuests(list.map((g) => ({ seat: g.seat, nick: g.nick, balance: g.balance, look: g.look || null })), fresh);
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
  if (!hit) { $('findInput').value = ''; $('findInput').placeholder = t('not_found'); return; }
  goFloor(hit.floor, hit.seat);
  $('bar').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ---------- bar coins history ----------
window.addEventListener('sh:points', async () => { if (!sb || !me) return; const { data } = await sb.rpc('my_card'); if (data && data.ok) { me = data; renderMe(); } });
async function loadPointsHistory() {
  if (!sb || !me) return;
  const { data } = await sb.rpc('my_points_log');
  const list = $('pointsList');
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
function renderMe() {
  $('seatBtn').textContent = me ? t('my_seat_btn') : t('seat_btn');
  $('myCard').hidden = !me;
  Bar.setMe(me ? me.seat : null);
  window.dispatchEvent(new CustomEvent('sh:me'));
  if (!me) return;
  $('mySeat').textContent = '#' + me.seat;
  $('myFloor').textContent = me.floor;
  $('myRefs').textContent = fmt(me.refs || 0);
  $('myBal').textContent = me.balance == null ? t('soon_short') : fmt(me.balance);
  $('myPoints').textContent = fmt(me.points || 0);
  loadPointsHistory();
  $('refHint').textContent = t('ref_hint2', { n: fmt(me.ref_reward || 10000) });
  $('refLink').value = location.origin + location.pathname + '?ref=' + me.seat;
  const addr = myAddress();
  $('myWallet').textContent = '\u2713 ' + t('wallet_ok') + (addr ? ' ' + shortAddr(addr) : '');
  $('myLookBox').hidden = !!me.look;
}
async function loadMe() {
  if (!sb || !user) { me = null; renderMe(); return; }
  const { data } = await sb.rpc('my_card');
  me = data && data.ok ? data : null;
  renderMe();
  if (!me) openReg();
  else { closeReg(); goFloor(me.floor, me.seat); }
}
$('copyRef').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('refLink').value); } catch (e) { $('refLink').select(); document.execCommand('copy'); }
  $('copyRef').textContent = t('copied');
  setTimeout(() => { $('copyRef').textContent = t('copy'); }, 1500);
});
$('findMe').addEventListener('click', () => { if (me) { goFloor(me.floor, me.seat); $('bar').scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
$('logout').addEventListener('click', () => sb && sb.auth.signOut());

// ---------- registration ----------
function setErr(s) { $('regErr').textContent = s || ''; }
const STATEMENT = 'Take a seat at the Still Here bar. This signature only proves you own this wallet. It is free and moves no funds.';
let linkState = null;
$('signBtn').addEventListener('click', () => { setErr(t('link_hint', { w: WalletLink.name(linkState && linkState.kind) })); try { WalletLink.sign(STATEMENT); } catch (e) { setErr(t('e_lost')); } });
$('linkReset').addEventListener('click', () => { WalletLink.reset(); linkState = null; openReg(); });
// returning from the wallet app (phone): finish connecting / signing
async function resumeWalletLink() {
  if (!sb || !window.WalletLink || !WalletLink.ready()) return;
  const r = WalletLink.resume();
  linkState = r;
  if (r.state === 'none') return;
  if (r.state === 'connected') { localStorage.setItem('sh_wallet', r.address); openReg(); return; }
  if (r.state === 'error') { openReg(); setErr(r.rejected ? t('e_rejected') : r.error === 'lost' ? t('e_lost') : t('e_generic', { m: r.error })); return; }
  if (r.state === 'signed') {
    localStorage.setItem('sh_wallet', r.address);
    const { error } = await sb.auth.signInWithWeb3({ chain: 'solana', message: r.message, signature: r.signature });
    linkState = null;
    if (error) { openReg(); setErr(t('e_generic', { m: error.message })); }
  }
}
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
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
  setErr('');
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
  const addr = myAddress();
  $('walletOk').textContent = signedIn && addr ? '\u2713 ' + t('wallet_ok') + ' ' + shortAddr(addr) : (signedIn ? '\u2713 ' + t('wallet_ok') : '');
  const ref = parseInt(localStorage.getItem('sh_ref') || '', 10);
  $('invitedBy').hidden = !(ref > 0);
  if (ref > 0) $('invitedBy').textContent = t('invited', { n: ref });
  $('regModal').hidden = false;
}
function closeReg() { $('regModal').hidden = true; }
$('seatBtn').addEventListener('click', () => {
  if (me) { goFloor(me.floor, me.seat); $('myCard').scrollIntoView({ behavior: 'smooth' }); return; }
  if (DEMO) return;
  openReg();
});
$('closeReg').addEventListener('click', closeReg);
$('regModal').addEventListener('click', (e) => { if (e.target === $('regModal')) closeReg(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeReg(); });

function busy(on) { ['connectPhantom', 'connectSolflare', 'takeSeat'].forEach((id) => { $(id).disabled = on; }); }

async function connect(kind) {
  setErr('');
  if (!sb) return;
  const provider = walletProvider(kind);
  const name = kind === 'solflare' ? 'Solflare' : 'Phantom';
  if (!provider) {
    if (isMobile && window.WalletLink && WalletLink.ready()) { setErr(t('link_hint', { w: name })); WalletLink.start(kind); return; }
    if (isMobile) { location.href = walletLink(kind); return; }
    return setErr(t('no_ext', { w: name }));
  }
  busy(true);
  try {
    const res = await provider.connect();
    const pk = (res && res.publicKey) || provider.publicKey;
    if (pk) localStorage.setItem('sh_wallet', pk.toString());
    const { error } = await sb.auth.signInWithWeb3({
      chain: 'solana', wallet: provider,
      statement: STATEMENT
    });
    if (error) throw error;
    walletKind = kind;
  } catch (e) {
    const msg = (e && e.message) || 'wallet';
    if (/reject|cancel|denied|declin/i.test(msg)) setErr(t('e_rejected'));
    else if (isMobile) { setErr(t('e_mobile') + ' (' + msg + ')'); showMobileBox(true); }
    else setErr(t('e_generic', { m: msg }));
  } finally { busy(false); }
}
$('connectPhantom').addEventListener('click', () => connect('phantom'));
$('connectSolflare').addEventListener('click', () => connect('solflare'));

let regLook = null;
function renderRegLook() {
  document.querySelectorAll('.look-btn').forEach((b) => b.classList.toggle('on', b.dataset.look === regLook));
}
document.querySelectorAll('.look-btn').forEach((b) => b.addEventListener('click', () => { regLook = b.dataset.look; renderRegLook(); }));
document.querySelectorAll('.my-look-btn').forEach((b) => b.addEventListener('click', async () => {
  if (!me || !sb || me.look) return;
  const { data } = await sb.rpc('set_look', { p_look: b.dataset.look });
  if (data && data.ok) { me = data; renderMe(); loadFloor(false); }
}));
$('stepNick').addEventListener('submit', async (e) => {
  e.preventDefault();
  setErr('');
  const nick = $('nickInput').value.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) return setErr(t('e_nick_bad'));
  if (!regLook) return setErr(t('e_look'));
  busy(true);
  setErr(t('checking'));
  const ref = parseInt(localStorage.getItem('sh_ref') || '', 10) || null;
  const { data, error } = await sb.rpc('register', { p_nick: nick, p_ref: ref, p_look: regLook });
  busy(false);
  if (error) return setErr(t('e_generic', { m: error.message }));
  if (!data || !data.ok) {
    const code = (data && data.error) || 'generic';
    return setErr(t('e_' + code, { sol: CONFIG.rules.minSol, txs: CONFIG.rules.minTxs, days: CONFIG.rules.minDays, m: code }));
  }
  setErr('');
  localStorage.removeItem('sh_ref');
  me = data;
  renderMe(); closeReg();
  await loadFloor(false);
  goFloor(me.floor, me.seat);
  $('myCard').scrollIntoView({ behavior: 'smooth' });
});

// ---------- start ----------
$('langBtn').addEventListener('click', () => { lang = lang === 'ru' ? 'en' : 'ru'; localStorage.setItem('sh_lang', lang); applyLang(); });
if (CONFIG.xLink) { $('xLink').href = CONFIG.xLink; $('xLink').hidden = false; }

if (DEMO) {
  const words = ['still', 'here', 'hodl', 'gm', 'night', 'bar', 'last', 'call', 'moon', 'cope', 'stay', 'ape'];
  for (let i = 1; i <= DEMO; i++) demoList.push({ seat: i, nick: 'demo_' + words[i % words.length] + i, balance: i % 3 ? Math.floor(Math.random() * 2e6) : null });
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
