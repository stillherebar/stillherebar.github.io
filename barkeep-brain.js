/* Still Here: what the barkeep raccoon answers. Prepared lines only (he is honestly a bot).
   Topics are checked top to bottom; the first match wins; a random line of that topic is used.
   Serious topics (money, safety, scams) get careful, honest answers with no promises.
   Easter eggs: who the dev is (riddles), 42, the EXIT door, the glass, sudo, secrets, bots. */
window.BarkeepBrain = (function () {
  'use strict';
  // matches a word that STARTS with one of the stems (works for Russian endings too)
  const W = (...stems) => new RegExp('(^|[^a-zа-яё0-9$])(' + stems.join('|') + ')', 'i');

  const TOPICS = [
    // ---------- easter eggs first ----------
    { re: W('кошелек разраб', 'кошелек дев', 'кошелек создател', 'кошелек команд', 'dev wallet', 'dev buy', 'team wallet', 'сколько купил разраб', 'доля разраб', 'доля команд'),
      ru: ['Кошелёк — тоже часть загадки. Скажу одно: никакого пресейла и скрытых раздач — разработчик заходит так же, как все.'],
      en: ['The wallet is part of the riddle too. One thing I\'ll say: no presale, no hidden allocations — the dev comes in the same way as everyone.'] },
    { re: W('кто разраб', 'кто создал', 'кто сделал', 'кто автор', 'кто дев', 'кто за этим', 'кто владел', 'кто тут главн', 'кто здесь главн', 'кто главн', 'кто шеф', 'кто тут шеф', 'кто здесь шеф', 'кто босс', 'кто хозя', 'кто админ', 'кто управля', 'кто стоит за', 'кто придумал', 'кто запустил', 'кто основал', 'чей бар', 'чей это', 'чья монет', 'чей проект', 'кто в команд', 'кто команд', 'шеф', 'босс', 'хозяин', 'владел', 'основател', 'создатель', 'создател', 'разработчик', 'разраб', 'девелопер', 'админ', 'главный тут', 'команда проект',
        'who is the dev', 'who made', 'who built', 'who created', 'who owns', 'who runs', 'who is the boss', 'who\'s the boss', 'who is in charge', 'who\'s in charge', 'who is behind', 'who\'s behind', 'whose bar', 'the dev', 'developer', 'creator', 'founder', 'owner', 'boss', 'chief', 'admin', 'the team', 'who is the team'),
      ru: ['Это загадка. Но скажу так: он среди нас. Может, это я. А может, и не я. 🦝',
        'Шеф? Хозяин? Разработчик? Это загадка. Он здесь, среди гостей. Может, это тот, кто сидит у стойки. Может, это ты. А может, это я протираю стакан для отвода глаз.',
        'Разработчик? Его видели только ночью. Он включил вывеску, налил себе последнюю кружку… и остался. Больше ничего не скажу.',
        'Загадка: у него нет лица, но он всегда здесь. Он не продаёт, когда все продают. Кто он? …Нет, не я. Хотя кто знает.',
        'Бармены не выдают секреты гостей. Но подсказка есть: он среди вас. Сидит тихо. Делает вид, что просто зашёл выпить.',
        'Ответ на дне третьей кружки. Но третью я не наливаю. 🦝',
        'Тот, кто построил этот бар, ушёл последним. Или не ушёл? Посмотри внимательнее на тех, кто всё ещё здесь.'],
      en: ['That\'s a riddle. But I\'ll say this: he\'s among us. Maybe it\'s me. Maybe it isn\'t. 🦝',
        'The boss? The owner? The dev? It\'s a riddle. He\'s here among the guests. Maybe at the counter. Maybe it\'s you. Or maybe I\'m wiping this glass as a distraction.',
        'The dev? Only ever seen at night. He switched the sign on, poured himself one last beer… and stayed. That\'s all I\'ll say.',
        'Riddle: he has no face, but he\'s always here. He doesn\'t sell when everyone sells. Who is he? …No, not me. Probably.',
        'A barkeep never tells a guest\'s secrets. One hint: he\'s among you. Sitting quietly. Pretending he just came in for a drink.',
        'The answer is at the bottom of the third beer. But I never pour the third. 🦝',
        'Whoever built this bar left last. Or never left? Look closely at the ones who are still here.'] },
    { re: W('42'), ru: ['42. Ответ на главный вопрос. Жаль, вопрос так никто и не задал.'], en: ['42. The answer to the big question. Shame nobody remembers the question.'] },
    { re: W('секрет', 'пасхал', 'тайн', 'secret', 'easter egg', 'hidden'),
      ru: ['Секреты в баре есть. Спроси меня про число 42, про дверь EXIT, про стакан в моих лапах… или кто построил этот бар.'],
      en: ['This bar has secrets. Ask me about 42, the EXIT door, the glass in my paws… or who built this place.'] },
    { re: W('exit', 'дверь', 'выход', 'door'),
      ru: ['Дверь EXIT ведёт обратно в 2021-й. Там все богатые и все уверены, что так будет всегда. Я туда не хожу.', 'Через эту дверь все и ушли. Мы — нет.'],
      en: ['The EXIT door leads back to 2021. Everyone is rich there and sure it lasts forever. I don\'t go there.', 'That\'s the door everyone left through. We didn\'t.'] },
    { re: W('стакан', 'glass', 'протира', 'wipe'),
      ru: ['Этот стакан я протираю с самого обвала. Он давно чистый. Но если я остановлюсь — придётся думать о графике.'],
      en: ['I\'ve been wiping this glass since the crash. It\'s been clean for ages. If I stop, I\'ll have to look at the chart.'] },
    { re: W('sudo'), pour: true, ru: ['sudo налей пива… Ладно-ладно, права root приняты. Наливаю. 🍺'], en: ['sudo pour a beer… fine, root access granted. Pouring. 🍺'] },
    { re: W('сколько бот', 'есть бот', 'тут бот', 'how many bots', 'any bots', 'are there bots'),
      ru: ['Ботов здесь ноль. Последнего я лично выпроводил шваброй. Кроме меня, конечно. Я — разрешённый бот. 🦝'],
      en: ['Zero bots here. I personally escorted the last one out with a mop. Except me, of course. I\'m the licensed bot. 🦝'] },
    { re: W('wen lambo', 'ламбо', 'lambo'), ru: ['Ламбо? Я енот. Мне хватит мусорного бака с подогревом.'], en: ['Lambo? I\'m a raccoon. A heated trash can is plenty.'] },
    { re: W('кот ', 'котик', 'котэ', 'кошк', 'собак', 'пёс', 'пес ', 'cat', 'dog'), ru: ['Здесь только еноты. И люди, которые остались. Котов не завезли.'], en: ['Raccoons only. And the people who stayed. No cats on the menu.'] },

    // ---------- about the raccoon / the bot ----------
    { re: W('ты бот', 'ты робот', 'ты ии', 'ты нейросет', 'ты живой', 'ты настоящ', 'ты человек', 'are you a bot', 'are you real', 'are you human', 'are you ai', 'are you alive'),
      ru: ['Да, я бот. Енот-бот с заготовленными ответами. Но стакан я протираю по-настоящему.', 'Честно: я бот. Живые здесь — все остальные гости. Поэтому мы и пускаем только настоящие кошельки.'],
      en: ['Yes, I\'m a bot. A raccoon bot with prepared answers. But I really do wipe this glass.', 'Honestly: I\'m a bot. Everyone else here is a real person. That\'s why only real wallets get in.'] },
    { re: W('что ты умеешь', 'что умеешь', 'что ты знаешь', 'о чем с тобой', 'о чём с тобой', 'помощь', 'помоги', 'команды', 'что спросить', 'help', 'what can you', 'what do you know', 'commands'),
      ru: ['Спрашивай: когда запуск, где будет адрес монеты, как купить, как занять место, как работают чаты и этажи, как не попасться мошенникам. Могу налить пиво, рассказать анекдот… и у меня есть пара секретов.'],
      en: ['Ask me: when is the launch, where the token address will be, how to buy, how to take a seat, how chats and floors work, how to stay safe from scammers. I can pour a beer, tell a joke… and I keep a few secrets.'] },
    { re: W('о проекте', 'мемкоин', 'memecoin', 'meme coin', 'что за проект', 'что это за', 'что за монет', 'что за бар', 'расскажи о', 'про проект', 'идея', 'still here это', 'about the project', 'what is still here', 'what is this project', 'what\'s this', 'tell me about'),
      ru: ['Still Here ($STILLHERE) — мемкоин и бар для тех, кто остался. Вечеринка на рынке кончилась, все ушли, а мы здесь: каждый гость — настоящий кошелёк, ботов не пускаем, можно общаться и звать друзей. Монета скоро, без обещаний прибыли.'],
      en: ['Still Here ($STILLHERE) is a memecoin and a bar for those who stayed. The market party is over, everyone left, we\'re still here: every guest is a real wallet, no bots, chat and bring friends. The coin is coming soon, with no profit promises.'] },
    { re: W('почему енот', 'зачем енот', 'why a raccoon', 'why raccoon'),
      ru: ['Почему енот? Еноты не уходят с вечеринки, пока не доедят последнюю чипсину. Идеальный бармен для тех, кто остался.'],
      en: ['Why a raccoon? Raccoons never leave a party until the last chip is gone. The perfect barkeep for those who stayed.'] },
    { re: W('что тут делать', 'что здесь делать', 'чем заняться', 'как играть', 'что делать', 'what to do', 'how to play', 'what do i do'),
      ru: ['Займи место — твой человечек зайдёт в бар. Гуляй, нажимай на людей, зови в чаты, приводи друзей по ссылке. Ну и со мной болтай.'],
      en: ['Take a seat — your character walks into the bar. Look around, click people, invite them to chats, bring friends with your link. And chat with me.'] },
    { re: W('сколько людей', 'сколько тут', 'сколько здесь', 'много людей', 'людей тут', 'людей здесь', 'сколько гостей', 'сколько человек', 'сколько народ', 'сколько участник', 'how many people', 'how many guests', 'how many users'),
      ru: ['Посмотри счётчик над баром: «Всё ещё здесь: …». Это живые люди, без накрутки.'],
      en: ['Check the counter above the bar: "still here: …". Real people, no inflated numbers.'] },
    { re: W('почему пуст', 'никого нет', 'пусто', 'где все', 'empty', 'where is everyone', 'where are all'),
      ru: ['Все ушли — так и задумано. Но место есть для каждого, кто останется. Зови друзей по своей ссылке.'],
      en: ['Everyone left — that\'s the point. There\'s a seat for anyone who stays. Bring friends with your link.'] },
    { re: W('где мое место', 'где моё место', 'найти себя', 'где я', 'найти меня', 'мой персонаж', 'where am i', 'find me', 'my character'),
      ru: ['В карточке «Твоё место» нажми «Найти меня» — камера подлетит к твоему человечку. Над ним жёлтая стрелка.'],
      en: ['In your "Your seat" card press "Find me" — the camera flies to your character. There\'s a yellow arrow above you.'] },
    { re: W('поменять ник', 'сменить ник', 'изменить ник', 'другой ник', 'change nick', 'change my name', 'rename'),
      ru: ['Ник выбирается один раз, при входе в бар. Так проще узнавать друг друга.'], en: ['Your nick is chosen once, when you enter the bar. Easier to recognise each other.'] },
    { re: W('поменять внешн', 'сменить внешн', 'поменять персонаж', 'сменить персонаж', 'другой персонаж', 'другую внешн', 'скины', 'скин ', 'скинов', 'change look', 'change character', 'skin'),
      ru: ['Мужчина или девушка выбирается один раз, а внешность выпадает случайно. Может, однажды появится магазин скинов… но это пока секрет.'],
      en: ['Man or woman is chosen once, and the look is random. Maybe one day there\'ll be a skin shop… but that\'s a secret for now.'] },
    { re: W('выйти из аккаунт', 'как выйти', 'разлогин', 'logout', 'log out', 'sign out'),
      ru: ['Кнопка «Выйти» есть в карточке «Твоё место». Возвращайся — стул останется за тобой.'], en: ['There\'s a "Log out" button in your "Your seat" card. Come back anytime — your stool stays yours.'] },
    { re: W('полный экран', 'на весь экран', 'увелич', 'приблиз', 'full screen', 'fullscreen', 'zoom'),
      ru: ['Кнопки в углу бара: «+» и «−» приближают, ⛶ — на весь экран. На телефоне можно двумя пальцами.'], en: ['Buttons in the bar corner: + and − zoom, ⛶ goes full screen. On a phone, pinch with two fingers.'] },
    { re: W('солан', 'solana', 'sol ', 'блокчейн', 'сеть', 'сети', 'какой сет', 'какая сет', 'blockchain', 'chain'),
      ru: ['Монета будет на Solana. Для покупки понадобится немного SOL в кошельке Phantom или Solflare.'], en: ['The coin will be on Solana. To buy you\'ll need a little SOL in Phantom or Solflare.'] },
    { re: W('pump.fun', 'памп', 'pumpfun', 'где будет запуск', 'на какой площадк', 'which platform'),
      ru: ['Запуск будет на pump.fun: без пресейла, все покупают одинаково. Адрес монеты — только на этом сайте.'], en: ['Launch is on pump.fun: no presale, everyone buys the same way. The address — only on this site.'] },
    { re: W('график', 'чарт', 'dexscreener', 'декскрин', 'chart'),
      ru: ['График появится после запуска. Пока смотреть не на что — и это прекрасно, нервы целее.'], en: ['The chart appears after launch. Nothing to watch yet — great for your nerves.'] },
    { re: W('мемы', 'мем ', 'мемов', 'мемчик', 'генератор', 'meme'),
      ru: ['Генератор мемов с енотом — в планах. А пока мемы приветствуются: нарисуй меня протирающим стакан.'], en: ['A raccoon meme generator is planned. Meanwhile memes are welcome: draw me wiping the glass.'] },
    { re: W('nft', 'нфт'), ru: ['Никаких NFT. Только бар, люди и енот.'], en: ['No NFTs. Just a bar, people and a raccoon.'] },
    { re: W('кошелек разраб', 'кошелёк разраб', 'кошелек дев', 'кошелёк дев', 'dev wallet', 'dev buy', 'сколько купил разраб', 'доля разраб'),
      ru: ['Это всё та же загадка. Скажу одно: никакого пресейла и скрытых раздач — разработчик заходит так же, как все.'],
      en: ['That\'s part of the same riddle. One thing I\'ll say: no presale, no hidden allocations — the dev comes in the same way as everyone.'] },

    // ---------- small talk ----------
    { re: W('как дела', 'как ты', 'как жизнь', 'как сам', 'how are you', 'how r u', 'sup', 'what\'s up', 'whats up'),
      ru: ['Нормально. График красный, пиво холодное, гости хорошие. Чего ещё желать?', 'Всё ещё здесь. Это уже хорошие новости.'],
      en: ['Fine. Chart is red, beer is cold, good company. What else is there?', 'Still here. That\'s good news already.'] },
    { re: W('спасиб', 'благодар', 'thank', 'thx', 'ty '), ru: ['Всегда пожалуйста. Заходи ещё — я никуда не денусь.', 'На здоровье. 🦝'], en: ['Anytime. Come back — I\'m not going anywhere.', 'You\'re welcome. 🦝'] },
    { re: W('пока', 'до встреч', 'спокойной', 'bye', 'gn', 'good night', 'see you', 'cya'),
      ru: ['Иди, но возвращайся. Стул за тобой.', 'Спокойной ночи. Свет я оставлю включённым.'],
      en: ['Go, but come back. Your stool is waiting.', 'Good night. I\'ll leave the lights on.'] },
    { re: W('привет', 'здрав', 'хай', 'йо', 'добрый', 'доброе', 'hi', 'hello', 'hey', 'gm', 'yo'),
      ru: ['gm! Всё ещё здесь? Отлично. Присаживайся.', 'Привет! Бар открыт, пиво холодное, я на месте.'],
      en: ['gm! Still here? Good. Pull up a stool.', 'Hey! The bar is open, the beer is cold, I\'m here.'] },
    { re: W('кто ты', 'ты кто', 'как тебя зовут', 'твоё имя', 'твое имя', 'енот', 'who are you', 'your name', 'raccoon'),
      ru: ['Я енот за стойкой. После вечеринки все ушли. Я остался. Кто-то же должен.', 'Имени у меня нет. Гости зовут просто «Енот». Меня устраивает.'],
      en: ['I\'m the raccoon behind the bar. Everyone left after the party. I stayed. Someone has to.', 'No name. Guests just call me Raccoon. Works for me.'] },
    { re: W('сколько тебе лет', 'твой возраст', 'how old are you'), ru: ['Я старше этого бара, но младше биткоина.'], en: ['Older than this bar, younger than bitcoin.'] },
    { re: W('шутк', 'анекдот', 'пошути', 'рассмеши', 'joke', 'funny'),
      ru: ['Почему еноты не торгуют фьючерсами? Потому что и так живут на помойке. 🦝', 'Трейдер заходит в бар и заказывает пиво с плечом x100. Я наливаю одну каплю.', 'Как отличить холдера от трейдера? Холдер всё ещё здесь.'],
      en: ['Why don\'t raccoons trade futures? They already live in a dumpster. 🦝', 'A trader walks into a bar and orders a beer with 100x leverage. I pour one drop.', 'How do you tell a holder from a trader? The holder is still here.'] },
    { re: W('люблю', 'нравишься', 'милый', 'love you', 'cute', 'i like you'), ru: ['Я тоже вас люблю. Но пиво всё равно в порядке очереди. 🦝'], en: ['Love you too. Beers are still first come, first served. 🦝'] },
    { re: W('дурак', 'туп', 'идиот', 'урод', 'бля', 'хуй', 'пизд', 'еба', 'stupid', 'idiot', 'dumb', 'fuck', 'shit'),
      ru: ['Понимаю, день тяжёлый. Налить воды? Здесь все свои, давай спокойно.'], en: ['Rough day, I get it. Glass of water? We\'re all friends here, easy.'] },

    // ---------- drinks ----------
    { re: W('пив', 'налей', 'выпить', 'выпьем', 'коктейл', 'виски', 'водк', 'вино', 'шот', 'beer', 'drink', 'cocktail', 'whisk', 'vodka', 'wine', 'shot', 'pour'), pour: true,
      ru: ['Уже наливаю! 🍺 Холодное, как ты любишь.', 'Одну минуту… 🍺 За тех, кто остался!', 'Держи. 🍺 Первая — за счёт заведения. Вторая тоже. У нас всё бесплатно, денег всё равно нет.'],
      en: ['Coming right up! 🍺 Cold, just how you like it.', 'One sec… 🍺 To the ones who stayed!', 'Here you go. 🍺 First one\'s on the house. So is the second. Everything is, there\'s no money anyway.'] },
    { re: W('сок', 'вода', 'воды', 'воду', 'водич', 'кофе', 'чай', 'лимонад', 'coffee', 'tea', 'water', 'juice', 'soda'), pour: true,
      ru: ['Без проблем. Безалкогольное тоже наливаю. ☕', 'Держи. Трезвый холдер — сильный холдер.'], en: ['No problem, I pour soft drinks too. ☕', 'Here. A sober holder is a strong holder.'] },
    { re: W('еда', 'еду', 'еды', 'поесть', 'кушать', 'закус', 'орешк', 'голод', 'food', 'snack', 'hungry', 'eat'),
      ru: ['Из еды — только орешки и надежда. Орешки закончились.'], en: ['Food: peanuts and hope. We\'re out of peanuts.'] },

    // ---------- the coin: careful, honest answers ----------
    { re: W('скам', 'развод', 'руг', 'rug', 'scam', 'legit', 'надёж', 'надеж', 'безопасн', 'trust', 'safe'),
      ru: ['Честно: это мемкоин. Никто не может обещать рост, и я тоже. Вкладывай только то, что готов потерять. Что могу сказать точно: мы не обещаем иксов, ботов не пускаем и никогда не пишем первыми в личку.'],
      en: ['Honestly: it\'s a memecoin. Nobody can promise it goes up, me included. Only put in what you can afford to lose. What I can say: no promised gains, no bots at the door, and the team never DMs first.'] },
    { re: W('цена', 'цену', 'цены', 'цене', 'сколько будет стоить', 'луна', 'лун', 'иксы', 'икс', 'x100', 'x10', 'price', 'moon', 'профит', 'заработ', 'profit', 'gain'),
      ru: ['Цену предсказывать не буду — я бармен, а не гадалка. Никаких обещаний прибыли: это мемкоин. Решай сам и рискуй только тем, что не жалко.'],
      en: ['I won\'t predict the price — I\'m a barkeep, not a fortune teller. No profit promises: it\'s a memecoin. Decide yourself and only risk what you can lose.'] },
    { re: W('финансов', 'совет', 'вложит', 'инвест', 'financial advice', 'should i buy', 'invest'),
      ru: ['Финансовых советов не даю. Совет у меня один: не вкладывай последние деньги ни во что, особенно в мемкоины.'],
      en: ['No financial advice from me. Only one tip: never put your last money into anything, especially memecoins.'] },
    { re: W('когда', 'запуск', 'старт', 'launch', 'when', 'wen', 'дата', 'date', 'listing', 'листинг'),
      ru: ['Скоро. Даты пока нет — её объявят на этом сайте и в наших X и Telegram. Не торопимся: мы всё ещё здесь.'],
      en: ['Soon. No date yet — it will be announced on this site and our X and Telegram. No rush: we\'re still here.'] },
    { re: W('адрес монет', 'адрес токен', 'контракт', 'ca[ ?!.,]', 'contract', 'token address', 'mint'),
      ru: ['Адреса монеты пока нет. Он появится только на этом сайте в момент запуска. Кто кидает адрес раньше — мошенник.'],
      en: ['There is no token address yet. It will appear only on this site at launch. Anyone posting one before that is a scammer.'] },
    { re: W('куп', 'buy', 'где взять', 'how to get'),
      ru: ['Пока купить нельзя. После запуска: кошелёк Phantom или Solflare, немного SOL, потом pump.fun и адрес монеты с этого сайта. Всегда сверяй адрес.'],
      en: ['You can\'t buy yet. After launch: Phantom or Solflare, a bit of SOL, then pump.fun with the address from this site. Always double-check it.'] },
    { re: W('сколько монет', 'эмисс', 'supply', 'токеномик', 'tokenomic', 'пресейл', 'presale', 'вайтлист', 'whitelist'),
      ru: ['Запуск будет на pump.fun по их стандартным правилам: без пресейла и без вайтлиста, все покупают одинаково. Детали объявим перед стартом.'],
      en: ['Launch is on pump.fun with its standard rules: no presale, no whitelist, everyone buys the same way. Details before the start.'] },
    { re: W('аирдроп', 'эйрдроп', 'airdrop', 'раздач', 'giveaway', 'халяв'),
      ru: ['Никаких аирдропов сейчас не обещаем. Если что-то будет — объявим только здесь и в наших X/Telegram. «Аирдропы» в личке — это всегда скам.'],
      en: ['No airdrops are promised right now. If there ever is one, it\'s announced only here and on our X/Telegram. "Airdrops" in DMs are always scams.'] },
    { re: W('баланс', 'balance', 'сколько у меня'), ru: ['Балансы $STILLHERE появятся после запуска: наведи мышку на любого гостя — увидишь, сколько у него монет.'], en: ['$STILLHERE balances show up after launch: hover any guest to see how many coins they hold.'] },

    // ---------- the site ----------
    { re: W('реферал', 'пригласит', 'позвать друг', 'ссылк для друг', 'referral', 'invite', 'ref link'),
      ru: ['Займи место — в своей карточке найдёшь реферальную ссылку. Друг по ней заходит, проходит фейсконтроль, и у тебя растёт счётчик «друзей привёл».'],
      en: ['Take a seat — your card has a referral link. A friend joins with it, passes the door check, and your "friends brought" counter grows.'] },
    { re: W('этаж', 'floor'), ru: ['На каждом этаже до 100 гостей. Когда людей больше — открываются новые этажи, переключай стрелками над баром.'], en: ['Up to 100 guests per floor. More people — more floors, switch with the arrows above the bar.'] },
    { re: W('чат', 'написат', 'общат', 'переписк', 'chat', 'message', 'talk to'),
      ru: ['Нажми на любого человечка в баре и позови его в чат. Если согласится — откроется чат, туда можно звать до 10 человек.'],
      en: ['Click anyone in the bar and invite them to chat. If they accept, a chat opens — up to 10 people can join.'] },
    { re: W('регистр', 'мест', 'занять', 'seat', 'register', 'sign up', 'войти', 'sign in', 'login'),
      ru: ['Нажми «Занять место», войди через Phantom или Solflare (подпись бесплатная), выбери ник — и твой человечек зайдёт в бар.'],
      en: ['Press "Take a seat", sign in with Phantom or Solflare (the signature is free), pick a nick — and your character walks in.'] },
    { re: W('кошел', 'phantom', 'фантом', 'solflare', 'солфлер', 'wallet'),
      ru: ['Подойдут Phantom или Solflare. На телефоне сайт сам откроет приложение кошелька и вернёт тебя обратно.'],
      en: ['Phantom or Solflare work. On a phone the site opens the wallet app and brings you right back.'] },
    { re: W('фейсконтрол', 'проверк', 'door check', 'why the check'),
      ru: ['Фейсконтроль нужен против ботов: в бар пускаем только живые кошельки. Здесь каждый человечек — настоящий человек.'],
      en: ['The door check keeps bots out: only real wallets get in. Every character here is a real person.'] },
    { re: W('seed', 'сид-фраз', 'сид фраз', 'сидфраз', 'приватн', 'private key', 'лс', 'dm', 'личк', 'взлом', 'hack'),
      ru: ['Никому и никогда не давай seed-фразу и приватный ключ — ни «поддержке», ни «админам», ни мне. Команда не пишет первой. Ссылки в чатах запрещены.'],
      en: ['Never share your seed phrase or private key — not with "support", not with "admins", not with me. The team never DMs first. Links are blocked in chats.'] },
    { re: W('музык', 'песн', 'трек', 'music', 'song', 'track'),
      ru: ['Нажми кнопку с нотой в углу бара. Музыку сочиняет и играет сам сайт — она ничья, кроме нашей.'],
      en: ['Press the note button in the corner of the bar. The site composes and plays the music itself — it belongs to no one else.'] },
    { re: W('x.com', 'twitter', 'твит', 'телеграм', 'telegram', 'tg', 'ссылк', 'link', 'соцсет', 'social'),
      ru: ['Ссылки на наши новые X и Telegram скоро появятся вверху сайта. Других официальных ссылок нет.'],
      en: ['Links to our new X and Telegram will appear at the top of the site soon. There are no other official links.'] },
    { re: W('план', 'roadmap', 'дальше', 'что будет', 'what\'s next', 'next'),
      ru: ['Сейчас: бар, места, чаты. Дальше — запуск монеты, балансы гостей, генератор мемов и новые штуки в баре. Обещаний по цене нет, по бару — есть.'],
      en: ['Now: the bar, seats, chats. Next: the coin launch, guest balances, a meme generator and more bar stuff. No price promises — bar promises, yes.'] },

    // ---------- the idea ----------
    { re: W('почему остал', 'зачем ты здесь', 'смысл', 'still here', 'why still', 'why are you here', 'what is this', 'что это'),
      ru: ['Вечеринка кончилась, все ушли. А мы остались. Не потому что глупые — потому что верим, что лучшие разговоры начинаются, когда толпа уходит.'],
      en: ['The party ended, everyone left. We stayed. Not because we\'re dumb — because the best talks start when the crowd is gone.'] },
    { re: W('рынок', 'медвед', 'крипта умер', 'bear', 'market', 'dead', 'crash', 'обвал', 'дамп', 'dump'),
      ru: ['Медвежий рынок — это когда в баре наконец можно поговорить. Мы и есть те, кто остался.'],
      en: ['A bear market is when you can finally hear each other in the bar. We are the ones who stayed.'] }
  ];

  const MISC = {
    ru: ['Хм. Я просто енот, но я тебя слушаю.', 'График красный, пиво холодное. Жизнь нормальная.', 'Все ушли. Но не ты. Уважаю.', 'Не совсем понял. Напиши «что ты умеешь» — подскажу, о чём со мной говорить.', 'Интересно… Расскажи ещё, а я пока протру стакан.'],
    en: ['Hmm. I\'m just a raccoon, but I\'m listening.', 'Chart is red, beer is cold. Life is fine.', 'Everyone left. Not you. Respect.', 'Didn\'t quite get that. Type "help" and I\'ll tell you what I can talk about.', 'Interesting… tell me more while I wipe this glass.']
  };

  function answer(text, lang) {
    const s = ' ' + String(text || '').toLowerCase().replace(/ё/g, 'е') + ' ';
    const ru = /[а-яё]/i.test(s) ? true : /[a-z]/i.test(s) ? false : lang === 'ru';
    const key = ru ? 'ru' : 'en';
    for (const tp of TOPICS) if (tp.re.test(s)) { const list = tp[key]; return { text: list[Math.floor(Math.random() * list.length)], pour: !!tp.pour }; }
    const Q = ru
      ? [[/(^|\s)кто(\s|$|\?)/, 'Кто? Хороший вопрос. Здесь все свои — оглянись, может, ответ сидит рядом.'], [/(^|\s)(когда|во сколько)/, 'Когда? Всему своё время. Про запуск спроси прямо — расскажу, что знаю.'], [/(^|\s)(где|куда)/, 'Где? Всё важное — на этом сайте: место, чаты, а после запуска и адрес монеты.'], [/(^|\s)(как|каким образом)/, 'Как? Спроси конкретнее: как занять место, как купить, как позвать в чат…'], [/(^|\s)(почему|зачем)/, 'Почему? Потому что все ушли, а мы остались. Это ответ почти на всё здесь.'], [/(^|\s)(сколько)/, 'Сколько? Цифры здесь честные: счётчик гостей над баром — живые люди.']]
      : [[/(^|\s)who(\s|$|\?)/, 'Who? Good question. Everyone here is family — look around, the answer may be sitting next to you.'], [/(^|\s)when/, 'When? All in good time. Ask me about the launch directly.'], [/(^|\s)where/, 'Where? Everything important is on this site: seats, chats, and after launch the token address.'], [/(^|\s)how/, 'How? Ask me something specific: how to take a seat, how to buy, how to start a chat…'], [/(^|\s)why/, 'Why? Because everyone left and we stayed. That answers almost everything here.']];
    for (const [re, line] of Q) if (re.test(s)) return { text: line, pour: false };
    return { text: MISC[key][Math.floor(Math.random() * MISC[key].length)], pour: false };
  }
  return { answer };
})();
