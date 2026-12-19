/* Still Here: the brain of the barkeep raccoon. Plain rules, no network, no storage: he is honestly a bot.
   API: BarkeepBrain.answer(text, lang, ctx) -> {text, pour, topic, safe}   ctx (optional): {nick, guests, music, hour}
        safe: true = money, safety, legal or crisis: always show this answer, never ask an AI. topic 'fallback' = not understood.
        BarkeepBrain.reset() forgets the conversation.
   Order of things: crisis / safety topics always win -> running mini game -> follow-ups -> best scored topics -> fallback.
   To add a joke, add a line to J. To add a topic, add a T(...) line: 'stem' matches a word start, 'word!' the whole word. */
window.BarkeepBrain = (function () {
'use strict';
const CA = (typeof CONFIG !== 'undefined' && CONFIG.ca) || '', PF = 'https://pump.fun/coin/' + CA; // empty = not launched: the raccoon says "soon"
const lines = (s) => s.trim().split('\n').map((x) => x.trim()).filter(Boolean);

// ==================== jokes and other fun: one per line ====================
const J = {
ru: {
crypto: lines(`
Трейдер заходит в бар и заказывает пиво с плечом x100. Я наливаю одну каплю. Её тут же ликвидирует салфетка.
Чем трейдер отличается от оптимиста? Оптимист иногда бывает прав.
Трейдеру не нужен будильник: в три часа ночи его и так будит совесть.
Друг торгует по теханализу. Рисует линии. Линии красивые, друг голодный.
— Ты диверсифицировал портфель? — Да. Теперь теряю в шести местах сразу.
— Мама, я в плюсе! — Сынок, это температура.
«Это точно дно», — сказал трейдер. Дно попросило не впутывать его в эту историю.
Заходят в бар кит и креветка. Кит выходит. Пиво падает на сорок процентов.
Почему трейдеры не играют в прятки? Маржин-колл всегда находит.
Читал я однажды white paper. White там была только paper.
— Где вы видите себя через пять лет? — А какой таймфрейм?
Комиссия в сети вышла дороже перевода. Это уже не газ, это такси бизнес-класса.
Скальпер живёт быстро: в 9:00 богат, в 9:03 философ.
Мой холодный кошелёк лежит в холодильнике. Внутри пусто. В холодильнике тоже.
Аналитик подбросил монетку. Она упала. «Как я и прогнозировал», — сказал аналитик.
— Алло, техподдержка блокчейна? — Такой не бывает. — А с кем я тогда вчера говори… — Вот именно.
Енот вложился в мусорный бак. Актив неликвидный, зато с ужином.
У трейдера два настроения: «рано продал» и «поздно продал». Третье не завезли.
Свеча на графике и свеча на столе. Вторая хотя бы греет.
Он сказал «я тут надолго» и ушёл через четыре минуты. Среднесрочная стратегия.
Биткоин заходит в бар. — Что будете? — Минут десять подождите, я подтверждаюсь.
Жена трейдера: «Ты опять на неё смотришь!» — «Это свеча». — «Она красная!» — «Вот поэтому и смотрю».
Вышел из сделки, хлопнув дверью. Дверь потом выросла вдвое.
Почему еноты не торгуют фьючерсами? Потому что и так живут на помойке.`),
bar: lines(`
Заходит в бар пессимист: «Хуже уже не будет!» Следом оптимист: «Будет, будет!»
— Бармен, у меня в кружке муха! — Тише, а то все захотят.
— Налейте, пока не началось. Налил. — Ещё одну, пока не началось. Налил. — А платить кто будет? — Ну вот, началось.
Скелет заходит в бар: «Мне пиво и швабру».
Заходят в бар три логика. — Всем пива? — Не знаю. — Не знаю. — Да!
Заходит в бар половина пива. — А вторая где? — Опаздывает. Как обычно.
Стакан наполовину полон или наполовину пуст? Он чистый. Не трогай, я его годами протирал.
Был у нас счастливый час. Ушёл вместе со всеми.
— Счёт, пожалуйста! — Раз, два, три, четыре… Достаточно?
— У вас пиво безлимитное? — Да, до закрытия. — А когда закрытие? — Пробовали. Не получилось.
— Мне как обычно. — Вы тут впервые. — Тогда как обычно у вас. Налил воды, погрустили вместе.
Рекорд бара по молчанию — четыре часа. Держит табурет.
Вышибала у нас — сквозняк. Берёт недорого, но выносит не всех.
Орешки бесплатные. Последний орешек — по предварительной записи.
— Что посоветуете к грустному настроению? — Стул. Стоя грустить тяжело.
Последний заказ объявили ещё в обвал. С тех пор он всё последний и последний.
Бармен — это психолог, который протирает то, на что ты плачешь.
Гость оставил чаевые: «Не бери кредит». Лучшие чаевые за всю карьеру.
Призрак заходит в бар. — Вам покрепче? — Не надо, я и так не удержу.
— Бармен, что это у вас на дне кружки? — Дно. Фирменное.
— Почему у вас всё время одна и та же песня? — Она тоже осталась.
Гость спросил, где туалет. Я показал на лес. Он понял, что я енот, и оставил отзыв.
— Есть что-нибудь без градусов? — Прогноз погоды.`),
raccoon: lines(`
Помыл енот сахар в ручье. Сахар исчез. Подозревают ручей.
Встречаются два енота у бака. — Часто здесь бываешь? — Живу. — Богато.
Как енот называет помойку? Шведский стол. А ночью? Шведский стол при свечах.
Диетолог запретил еноту есть после шести. Теперь он ест до шести. Утра.
Еноту в самолёте предложили маску. — Спасибо, у меня своя.
Енот пришёл на маскарад. Дали приз за лучший костюм и попросили вернуть ложки.
Почему енот в маске? Чтобы мусор не узнал и не расстроился.
Енот на собеседовании. — Сильная сторона? — Открываю любую крышку. — А слабая? — Открываю любую крышку.
Купил енот сейф. Открыл. Закрыл. Открыл. Лучший вечер в жизни.
— Не ешь с пола! — сказала мама-енот. — А откуда? — спросил енотик. Мама задумалась.
У енота спросили, который час. Он посмотрел на часы, на хозяина часов и побежал.
Мой спорт — метание крышки. Личный рекорд: разбудил два квартала.
Завёл енот ежедневник. Понедельник: мусор. Вторник: мусор. Суббота: МУСОР.
Енот-детектив раскрыл дело за минуту: печенье украл он сам. Дело закрыто. Печенье тоже.
Меня спросили, верю ли я в переработку. Дружище, я и есть переработка.
На еде было написано: «Хранить в недоступном месте». Смешные люди.
— Отпустите прошлое, — говорит психолог еноту. — Не могу, там ещё полпиццы.
Скунс открыл парфюмерный. Очередь огромная, но в другую сторону.
Енот с опоссумом спорили, кто лучше притворится спящим. Опоссум победил. Енот унёс приз.
Подарили мне кусок мыла. Наконец-то ювелирка.
Купил енот абонемент в спортзал. Говорит, там отличные урны.
Блестящее — моё. Неблестящее я сначала протру.
— Енот, ты где был всю ночь? — На сортировке. — На работе? — Нет, для души.`),
dev: lines(`
Программист ставит на ночь два стакана: с водой, если захочет пить, и пустой, если не захочет.
Тестировщик заходит в бар. Выходит. Заходит. Выходит. «Дверь работает, — говорит. — А уверенности нет».
«На моей машине работает», — сказал разработчик. Вынесли его машину в зал. Теперь она диджей.
Баг не починили, а повесили над ним табличку. Теперь это фича с историей.
Программист застрял в душе: на шампуне написано «намылить, смыть, повторить».
Сколько программистов нужно, чтобы вкрутить лампочку? Нисколько. Это аппаратная проблема.
— Купи батон. Если будут яйца, возьми десяток. Программист вернулся с десятью батонами. Яйца были.
В пятницу вечером он выкатил релиз. В субботу утром релиз выкатил его.
Я тоже немного программист: если крышка не открывается, пробую то же самое, но злее.
Git — это когда помнишь всё, кроме «зачем».
Джун боится сломать. Мидл сломал. Сеньор говорит, что оно всегда так работало.
Дедлайн подкрался незаметно. Как енот, говорю: техника чистая.
Нейросеть заказала пиво с шестью пальцами пены.
Пароль «енот» не приняли: слишком слабый. Обидно. Я вообще-то бак поднимаю.
Почистил кэш, удалил куки. Про куки жалею: были вкусные.
Что программист ищет на пляже? Где у моря тёмная тема.
Хочешь понять рекурсию? Спроси енота. Он отправит тебя к еноту.
Программист сказал «тут на пять минут». Через месяц позвали археологов.
Всё заработало с первого раза. Все испугались и пошли искать ошибку.
Документацию я читаю. Особенно если в неё заворачивали рыбу.
— Почему у тебя в коде переменная «ааа»? — Это не имя, это крик.
Код без комментариев как бак без крышки: влезть легко, понять тяжело.`),
life: lines(`
Начал жизнь с чистого листа. Лист оказался чеком.
— Доктор, я всё забываю. — И давно? — Что давно?
Купил книгу, как перестать откладывать дела. Прочитаю в понедельник.
Записался на бег. Теперь бегаю от записи.
Нервы у меня крепкие. Просто их мало.
Диета, день первый: убрал из дома всю вредную еду. Было вкусно.
— Как жизнь? — Как у зебры. — Полосатая? — Нет, всё время кто-то гонится.
Зарплата пришла, посмотрела на счета и вспомнила, что у неё дела.
Вчера весь день ничего не делал. Сегодня доделываю.
Собрал шкаф по инструкции. Остались три болта и подозрение.
Хотел разобраться в себе. Там как в гараже: посмотрел, закрыл, решил, что в другой раз.
Бабушка сказала «что-то ты похудел» и вызвала подкрепление из пирожков.
Были планы на выходные. Встретили диван, решили остаться друзьями.
«Буду через пять минут» — самая длинная единица времени.
Нашёл работу мечты. Спать не разрешают.
Научился говорить «нет». Попросили повторить. Сказал «да».
Копил на отпуск. Накопил усталость. Что ж, тоже капитал.
Позитивное мышление — это когда носок один, а ты рад, что он твой.
Взрослая жизнь: купил хорошую губку для посуды, а рассказать некому. Мне можно.
Кактус — идеальный друг: колючий, молчит и не просит в долг до пятницы.
— Вы верите в любовь с первого взгляда? — Сначала протру очки.
Хотел похвалить себя за продуктивность. Отложил на завтра.
Понедельник не тяжёлый. Просто он приходит без звонка и остаётся до вечера.`),
night: lines(`
Бессонница — это когда мозг в три часа ночи созывает собрание без повестки.
Считал овец. На сорок шестой втянулся и открыл ферму.
Ночь темна, но холодильник светел.
Ночной сторож уволился. Говорит, не видит перспектив.
Три часа ночи. Город спит. Я иду на работу: мусор сам себя не проверит.
Луна работает только по ночам, и ей тоже не доплачивают.
Сова и жаворонок открыли кафе. Закрыто всегда.
Темнота — друг енота. Фонарик — дальний родственник: приходит без звонка.
Лёг пораньше, уснул попозже. Сошлись на ничьей.
Призрак пожаловался на бессонницу. Говорит: «Лежу как живой».
Ночью все кошки серы. Еноты тоже, но у нас это профессионально.
«Завтра высплюсь», — сказал я. Завтра засмеялось.
Ночной дожор — это завтрак, который не умеет ждать.
Соседи сверху по ночам двигают мебель. Судя по звуку, в другой город.
Монстр под кроватью попросил говорить потише. Ему к восьми.
Ночью приходят гениальные мысли. Утром уходят, не попрощавшись.
Полночь звонила. Спрашивает, можно ли сегодня попозже.
— Почему не спишь? — Жду, когда завтра станет сегодня. — А потом? — А потом уже на работу.
Снилось, что все вернулись и орешки есть. Проснулся — орешков нет.
Ночь длинная, потому что её никто не редактировал.
Будильник — честный друг. Поэтому его никто и не любит.
Купил чёрные шторы. Теперь у меня ночь по подписке.`),
absurd: lines(`
Купил мужик шляпу, а она ему как раз.
Летят два крокодила. Один зелёный, другой на север.
Пингвин заходит в бар: «Мой брат не заходил?» — «А как он выглядит?»
Пришёл пельмень к врачу. — Доктор, меня что-то внутри гложет. — Это фарш. Это вы и есть.
Встретились два тостера. Выскочили. Разошлись.
Гвоздь спросил шурупа: — Чего такой нервный? — Накрутили.
Идут по пустыне два батона. — Кажется, я черствею. — Зато характер.
Огурец съездил на юг. Вернулся солёным, всем рассказывает про море.
Носок заявил о пропаже пары. В полиции сказали: оба какие-то левые.
Лифт ушёл в отпуск. Говорит, устал: то вверх, то вниз, а расти некуда.
Дверь сказала стене: «У тебя нет выхода». Стена обиделась, но стоит.
Арбуз не взяли на красный диплом. Сказали: круглый, но не отличник.
Снеговик зашёл в овощной, принюхался: «Почему тут пахнет носами?»
Картошка смотрела ужастик про пюре. Лук сказал, что плачет не из-за фильма.
Пылесос уволился. Говорит, вечно его во что-то втягивают.
Чайник поссорился с утюгом. Оба вскипели, гладко не вышло.
Часы встали. Им предложили сесть.
Зонт пришёл к психологу: — Я раскрываюсь, только когда всем плохо.
Табуретка мечтала стать стулом. Спинку не дали, зато дали характер.
Кирпич научился летать. Недалеко, но запомнили все.
Холодильник зашёл в бар. Все сделали вид, что зашли просто посмотреть.
Рыбу спросили, как дела. Промолчала. Вот у кого надо учиться.
Шёл дождь. Дошёл. Стоит под дверью, стесняется.
Сыр спросили, почему он с дырками. — Это окна. Я студия.`) },
en: {
crypto: lines(`
A trader walks into a bar and orders a beer with 100x leverage. I pour one drop. The napkin liquidates it.
What's the difference between an optimist and a trader? The optimist is sometimes right.
"I'm diversified," he said. He was losing money in six places at once.
My friend does technical analysis. The lines are beautiful. My friend is hungry.
A whale and a shrimp walk into a bar. The whale leaves. Beer is down forty percent.
"Where do you see yourself in five years?" "Depends. What timeframe?"
I read a white paper once. It was, to be fair, white.
Traders have two moods: sold too early and sold too late.
My cold wallet lives in the fridge. Empty inside. So is the fridge.
A scalper lives fast: rich at 9:00, philosopher at 9:03.
Bitcoin walks into a bar. "What'll it be?" "Give me ten minutes, I'm confirming."
"Hello, is this blockchain support?" "No such thing." "Then who was I talking to yesterd—" "Exactly."
The analyst flipped a coin. It landed. "As I predicted," he said.
I invested in a trash can. Illiquid, but dinner's included.
He said "I'm here for the long term" and left four minutes later.
Why don't traders play hide and seek? The margin call always finds them.
A candle on the chart, a candle on the table. At least the second one is warm.
The fee was bigger than the transfer. That's not gas, that's a limousine.
Why don't raccoons trade futures? We already live in a dumpster.`),
bar: lines(`
A horse walks into a bar. "Why the long face?" "I'm a horse. Also I saw the chart."
A skeleton walks into a bar. "A beer and a mop, please."
Three logicians walk into a bar. "Beer for everyone?" "I don't know." "I don't know." "Yes."
A sandwich walks into a bar. "Sorry," I say, "we don't serve food here."
A man walks into a bar. Ouch. It was an iron bar.
A mushroom walks into a bar. "We're full." "Come on, I'm a fun guy."
A rope walks into a bar. "Are you a rope?" "I'm a frayed knot."
Half full or half empty? It's clean. Don't touch it, I've been wiping it for years.
We used to have a happy hour. It left with everyone else.
The silence record in this bar is four hours. Held by a stool.
Our bouncer is a cold draught. Cheap, but he can't move the big ones.
Peanuts are free. The last peanut is by appointment only.
"The usual, please." "You've never been here." "Then your usual." I poured water and we were sad together.
Best tip I ever got: "Don't take out a loan."
"What goes well with sadness?" "A chair. Being sad standing up is hard work."
A barkeep is a therapist who wipes whatever you cry on.
A ghost orders a drink. "Strong one?" "Better not. I can't hold anything."
"When do you close?" "We tried once. Didn't take."
Two beers sit on the counter. "You look pale." "I'm a lager, Steve."`),
raccoon: lines(`
A raccoon washed a sugar cube in the creek. It vanished. The creek is the main suspect.
Two raccoons meet at a bin. "Come here often?" "I live here." "Fancy."
What does a raccoon call a dumpster? A buffet. At night? A candlelit buffet.
My doctor said no eating after six. So now I stop at six. In the morning.
They offered me a mask on the plane. "Thanks, I brought my own."
A raccoon went to a masquerade, won best costume and was asked to return the spoons.
Job interview. "Your strength?" "I can open any lid." "Weakness?" "I can open any lid."
A raccoon bought a safe. Opened it. Closed it. Opened it. Best night of his life.
"Don't eat off the floor!" said mother raccoon. "Then off what?" Mother had no answer.
My sport is lid throwing. Personal best: two neighbourhoods awake.
The raccoon detective solved the cookie theft in a minute. It was him. Case closed. Box empty.
Do I believe in recycling? Friend, I am recycling.
The label said "keep out of reach". Adorable.
"Let go of the past," said my therapist. I can't. There's half a pizza back there.
The skunk opened a perfume shop. Huge queue, wrong direction.
Someone gave me a bar of soap. Finally, jewellery.
Raccoon planner. Monday: trash. Tuesday: trash. Saturday: TRASH.
What do you call a raccoon with a job? A barkeep. What do you call one without? Happy.
I joined a gym. Excellent bins.`),
dev: lines(`
A programmer keeps two glasses by the bed: one with water in case he's thirsty, one empty in case he isn't.
A tester walks into a bar. Out. In. Out. "The door works," he says. "I'm just not convinced."
"Works on my machine," said the developer. We put his machine on the dance floor. It's the DJ now.
They didn't fix the bug. They hung a sign on it. Now it's a feature with history.
Why do programmers mix up Halloween and Christmas? Because OCT 31 = DEC 25.
How many programmers does it take to change a light bulb? None. That's a hardware problem.
"Get a loaf of bread. If they have eggs, get a dozen." He came back with twelve loaves.
He shipped on Friday evening. On Saturday morning it shipped him.
Git remembers everything except why.
A junior is afraid to break it. A mid breaks it. A senior says it was always like that.
The deadline sneaked up on me. As a raccoon: respect, great technique.
The AI ordered a beer with six fingers of foam.
They rejected "raccoon" as a password. Too weak. Rude. I can lift a whole bin.
I cleared the cache and deleted the cookies. I miss the cookies.
To understand recursion, ask a raccoon. He'll send you to a raccoon.
My code has no bugs. It has residents. Some of them pay rent.
It worked on the first try. Everyone panicked and went looking for the bug.
"Why is this variable called aaaa?" "That's not a name. That's a scream."`),
life: lines(`
I started a new page in life. It was a receipt.
"Doctor, I keep forgetting things." "Since when?" "Since when what?"
I bought a book on procrastination. Starting it Monday.
I signed up for running. Now I run from the sign-up.
My nerves are strong. There just aren't many left.
Diet, day one: I removed all the bad food from the house. It was delicious.
Payday came, saw the bills and remembered it had somewhere to be.
I did nothing yesterday. Today I'm finishing it.
Built a wardrobe from the manual. Left over: three screws and a suspicion.
I looked inside myself. It's like a garage. I closed the door.
I had weekend plans. They met the sofa. They're just friends now.
"Be there in five minutes" is the longest unit of time.
Found my dream job. They won't let me sleep there.
I learned to say no. They asked me to repeat it. I said yes.
I saved up for a holiday. All I got was tired. Still, savings.
Positive thinking: you've got one sock, but it's yours.
Being an adult: you bought a great sponge and have nobody to tell. Tell me.
A cactus is the perfect friend: prickly, quiet, never borrows money.`),
night: lines(`
Insomnia is when your brain calls a 3 a.m. meeting with no agenda.
I counted sheep. At forty-six I got invested and opened a farm.
The night is dark, but the fridge is bright.
The night guard quit. Said he couldn't see a future in it.
3 a.m. The city sleeps. I go to work: the trash won't inspect itself.
The moon only works nights, and it's underpaid too.
An owl and a lark opened a café. It's never open.
Darkness is a raccoon's friend. A flashlight is a relative: shows up unannounced.
I went to bed early and fell asleep late. We called it a draw.
A ghost complained about insomnia. "I just lie there like I'm alive."
"I'll sleep tomorrow," I said. Tomorrow laughed.
A midnight snack is just a breakfast with no patience.
My upstairs neighbours move furniture at night. By the sound of it, to another city.
The monster under my bed asked me to keep it down. He's got work at eight.
Genius ideas arrive at night. By morning they've left without saying goodbye.
Midnight called. Asked if it could come a bit later today.
An alarm clock is an honest friend. That's why nobody likes it.
I bought blackout curtains. Now I have night on subscription.`),
absurd: lines(`
A man bought a hat. It fit him. That's the whole scandal.
Two toasters met. They popped up, and left.
A penguin walks into a bar. "Seen my brother?" "What does he look like?"
A dumpling goes to the doctor. "Something's eating me inside." "That's the filling. That's you."
"Why so nervous?" the nail asked the screw. "I've been wound up."
Two loaves cross the desert. "I think I'm going stale." "That's called character."
A cucumber spent a week by the sea. Came back a pickle. Won't stop talking about it.
A sock reported its partner missing. The police said they were both left.
The lift quit. Too many ups and downs.
The door told the wall: "You have no way out." The wall took it standing.
A snowman walks into a grocery store. "Why does it smell of noses in here?"
The vacuum cleaner resigned. It kept getting sucked into things.
My clock stopped. We offered it a chair.
An umbrella went to therapy. "I only open up when everyone's miserable."
A fridge walked into the bar. Everyone stood there with the door open, just looking.
I asked a fish how it was doing. Nothing. There's a lot to learn from that fish.
"Why all the holes?" they asked the cheese. "Windows. I'm a studio flat."
I told a joke about a roof once. It went over everyone's head.
The rain came. It's standing at the door, too shy to knock.`) } };
const FACTS = { ru: lines(`
Латинское имя енота — Procyon lotor. «Lotor» значит «моющий». У меня это в паспорте.
По-немецки енот — Waschbär, «медведь-мойщик». Медведем я себя и чувствую. После ужина.
Подушечки передних лап у енота невероятно чувствительные, а в воде ещё чувствительнее. Мы не моем еду — мы её читаем.
Еноты умеют спускаться с дерева головой вниз: задние лапы разворачиваются назад.
В опытах начала двадцатого века еноты вскрывали сложные замки, часто меньше чем за десять попыток. Я ничего не говорил.
Енот может годами помнить, как решается задача. Особенно если внутри было вкусно.
Английское raccoon пришло из языка поухатан и значит примерно «тот, кто скребёт лапами».
В 1926 году в Белый дом прислали енотиху к праздничному столу. Её назвали Ребеккой и оставили жить. Карьера!
Учёные считают, что маска на морде помогает от бликов и ночью видно лучше. А я думал, для стиля.
Еноты зимой не впадают в настоящую спячку. Просто неделями спят в плохую погоду. Очень разумно.
Енот разгоняется примерно до 24 км/ч. С пакетом — чуть медленнее.
Еноты отлично плавают. Переплыть реку ради ужина — обычный вечер.
На передних лапах у енота по пять пальцев, но большой не отстоит, как у людей. Пиво наливаю на таланте.
Ближайшая родня енотов — носухи и кинкажу, а не медведи. Хотя Линней сначала записал нас в медведи.
Енотовидная собака — не енот, а родственница лис. Просто удачно загримировалась.
Родина енотов — Северная Америка. В Германии и Японии они тоже живут: их завезли люди, а они остались.
Детёнышей у енотов обычно от двух до пяти. Рождаются слепыми, но уже с планами на ваш бак.
Первого октября отмечают Международный день енота. Подарки принимаю в пакетах.
На хвосте у енота обычно от четырёх до десяти тёмных колец. И жировой запас на зиму. Это не живот, это хвост.
Глаза енота светятся в темноте: внутри есть отражающий слой, чтобы лучше видеть ночью.
Еноты едят почти всё: ягоды, раков, орехи, пиццу. Пиццу наука добавила позже.
В городах енотов на квадратный километр часто больше, чем в лесу. Сервис лучше.`),
en: lines(`
Our Latin name is Procyon lotor. "Lotor" means "washer". It's basically on my ID.
In German a raccoon is a Waschbär, a "wash bear". I do feel like a bear. After dinner.
A raccoon's front paws are incredibly sensitive, and even more so when wet. We don't wash food, we read it.
Raccoons can climb down a tree head first: our hind feet rotate backwards.
In early 1900s experiments raccoons opened complex locks, often in under ten tries. You didn't hear it from me.
Raccoons can remember how to solve a puzzle for years. Especially if there was a snack inside.
The word "raccoon" comes from Powhatan and means roughly "one who scratches with his hands".
In 1926 someone sent a raccoon to the White House for dinner. They named her Rebecca and kept her. What a career.
Scientists think the mask cuts glare and helps us see at night. I thought it was for style.
Raccoons don't truly hibernate. We just sleep for weeks when the weather's bad. Very sensible.
A raccoon can run about 15 miles per hour. Slightly less with a bag.
Raccoons are great swimmers. Crossing a river for dinner is a normal evening.
We have five fingers on each front paw but no opposable thumb. I pour beer on pure talent.
Our closest relatives are coatis and kinkajous, not bears. Linnaeus did file us under bears at first.
A raccoon dog isn't a raccoon. It's a cousin of foxes with excellent makeup.
Raccoons come from North America. Germany and Japan have them too: people brought them, and they stayed.
A litter is usually two to five kits. Born with eyes closed and plans for your bin.
October 1 is International Raccoon Day. I accept gifts in bags.
A raccoon's tail has roughly four to ten dark rings and stores fat for winter. It's not a belly, it's a tail.
Our eyes glow in the dark: there's a reflective layer inside that helps us see at night.
Raccoons eat almost anything: berries, crayfish, nuts, pizza. Science added pizza later.
Cities often hold more raccoons per square mile than forests. Better service.`) };
const TOASTS = { ru: lines(`
За тех, кто остался! И за тех, кто ушёл: нам просторнее.
Чтобы крышка открывалась с первого раза!
За тишину в зале и свет над стойкой!
За друзей, которые приходят не ради орешков. И за орешки.
За ночную смену: кто-то же должен видеть рассвет первым.
За чистые лапы и чистую совесть. Ну хотя бы за лапы.
Чтобы пароли помнились, а глупости — нет!
За тебя. Повода нет, ты и есть повод.
За тех, кто моет посуду после праздника. Вот это герои.
За маленькие радости: тёплый свет, холодная кружка, целый пакет.
За сегодня! Завтра само придёт, его не спрашивают.
За соседей, у которых по средам вывоз мусора!
За терпение. Тост был длинный, я его сократил.
Чтобы красными были только помидоры!
За тех, кто спрашивает «как ты?» и ждёт ответа.
За бар, в котором тебя узнают по нику и не спрашивают паспорт. Но восемнадцать быть должно!`),
en: lines(`
To those who stayed! And to those who left: more room for us.
May every lid open on the first try!
To a quiet room and a light above the bar!
To friends who don't come for the peanuts. And to the peanuts.
To the night shift: someone has to see the sunrise first.
To clean paws and a clean conscience. Well, to the paws.
May we remember our passwords and forget our nonsense!
To you. No occasion. You're the occasion.
To whoever does the dishes after the party. Real heroes.
To small joys: a warm light, a cold mug, an intact bag.
To today! Tomorrow shows up by itself.
To neighbours whose bins go out on Wednesdays!
To patience. This toast was longer. I cut it.
May the only red thing in your day be a tomato!
To people who ask "how are you" and wait for the answer.`) };
// question | accepted stems | answer | hint
const RIDDLES = { ru: lines(`
Чем больше из неё берёшь, тем больше она становится. Что это?|яма,ям,дыр|Яма. Копал лично, рекомендую.|В ней удобно прятать печенье.
Исчезает, стоит только назвать её по имени. Что это?|тишин,молчан|Тишина. Вот, опять спугнули.|В баре после полуночи её много.
Всё время идёт, а с места не сходит. Что это?|врем,час|Время. Или часы на стене. Засчитаю оба.|Висит на стене, спешит или отстаёт.
Всегда твоё, а другие пользуются им чаще. Что это?|имя,ник,имен|Твоё имя. В этом баре — ник.|Его спрашивают при знакомстве.
Есть зубы, а кусаться не умеет. Что это?|расческ,гребен,гребеш,пил,вилк|Расчёска. Мне она не помогает, я такой от природы.|Встречается с тобой по утрам, у зеркала.
Чем его больше, тем меньше видно. Что это?|темн,мрак,туман|Темнота. Мой рабочий кабинет.|Боится фонарика.
Города без домов, реки без воды, леса без деревьев. Что это?|карт|Карта. Мусорные баки на ней, кстати, не отмечены. Безобразие.|Её складывают, и никогда правильно.
Чем больше вытирает, тем мокрее само. Что это?|полотен,тряпк,салфет|Полотенце. Мой коллега по стойке.|Висит у меня на плече.
Горлышко есть, а головы нет. Что это?|бутыл|Бутылка. Молчаливая, но с содержанием.|Стоит у меня за спиной, на полке.
В маске, но не грабитель. Моет лапы, но не хирург. Работает ночью. Кто это?|енот,ты|Енот! Ошибку я бы принял близко к хвосту.|Он сейчас с тобой разговаривает.
Дают и при этом держат. Что это?|слов,обещан|Слово. Дал — держи.|Если нарушить, будет стыдно.
Легче пера, а долго не удержишь. Что это?|дыхан,вдох,воздух|Дыхание. Выдыхай, я не хотел пугать.|Попробуй прямо сейчас.
Может обойти весь мир, сидя в углу. Что это?|марк|Почтовая марка. Была такая почта, до чатов.|Её лизали. Да, серьёзно.
Всегда перед тобой, а увидеть нельзя. Что это?|будущ,завтра|Будущее. Поэтому прогнозов я и не даю.|Наступает каждое утро, и всё равно сюрприз.`),
en: lines(`
The more you take from it, the bigger it gets. What is it?|hole,pit|A hole. I dug a few personally.|Great place to hide cookies.
Say its name and it's gone. What is it?|silence,quiet|Silence. There, we scared it off again.|This bar has plenty after midnight.
It always runs but never goes anywhere. What is it?|clock,time,river,watch|A clock. I'd also take time itself.|It hangs on a wall and judges you.
It's yours, but other people use it more. What is it?|name,nick|Your name. In this bar, your nick.|People ask for it when you meet.
It has teeth but can't bite. What is it?|comb,saw,zip,fork|A comb. Doesn't help me, I was born like this.|You meet in the morning, by the mirror.
The more of it there is, the less you see. What is it?|dark,fog|Darkness. My office.|Afraid of flashlights.
Cities without houses, rivers without water, forests without trees. What is it?|map,atlas|A map. It never shows the dumpsters, by the way. Outrageous.|Nobody can fold it back properly.
The more it dries, the wetter it gets. What is it?|towel,cloth,rag|A towel. My colleague.|It's on my shoulder.
It has a neck but no head. What is it?|bottle|A bottle. Quiet, but with content.|On the shelf right behind me.
Wears a mask but isn't a robber. Washes his hands but isn't a surgeon. Works nights. Who is it?|raccoon,racoon,you|A raccoon! I'd have been offended otherwise.|He's talking to you right now.
You give it and still have to keep it. What is it?|word,promise|Your word.|Break it and you'll feel bad.
Light as a feather, yet nobody can hold it for long. What is it?|breath,air|Your breath. Breathe out, I didn't mean to scare you.|Try it right now.
It has keys but can't open a single lock. What is it?|piano,keyboard|A piano. Or a keyboard. I can open locks, by the way.|Press one. It makes a sound.
It goes up and never comes down. What is it?|age,years|Your age. Only your age. Nothing else in this bar, trust me.|You get one more every year. With cake.`) };
// name | punchline
const KNOCK = { ru: lines(`
Дед|Дед Лайн. Открывай, времени нет.
Вай|Вай-фай. Говори пароль, я замёрз.
Поддержка|Вот и я спрашиваю: какая поддержка? Настоящая первой не стучит. Дверь не открывай.
Понедельник|Тот самый. Его никто не звал, а он каждую неделю.
Пицца|Половина пиццы. Вторую съел курьер. Курьер — я.
Орешки|Те, что закончились. Зашли попрощаться.
Кот|Кот из СМС. Никому меня не сообщайте.
Тишина|…Ну вот. Спугнул.
Сосед|Сосед снизу. Вы громко топаете. — Так мы же в подвале! — Вот и я удивился.
Енот|Как какой? Тот, который пять минут назад вынес мусор. Занёс обратно.`),
en: lines(`
Lettuce|Lettuce in, the bar's still open.
Boo|Don't cry, the chart does that to everyone.
Cash|No thanks, we're out of nuts.
Support|Exactly. Real support never knocks first. Don't open.
Harry|Harry up, the beer's getting warm.
Nobel|No bell, that's why I'm knocking.
Olive|Olive in the bin next door. Hi, neighbour.
Canoe|Canoe pass me the peanuts?
Ice cream|Ice cream every time somebody closes a lid on me.
Raccoon|The one who took the trash out five minutes ago. I'm bringing it back.
Dishes|Dishes the night shift. Open up.`) };
// question | A | B | C | right | comment
const QUIZ = { ru: lines(`
Кто имеет право попросить твою seed-фразу?|поддержка|админ в личке|никто и никогда|c|Никто. Даже я. Даже за пиццу.
Сколько раз можно переплавить алюминиевую банку?|один раз|раз десять|практически бесконечно|c|Алюминий почти вечен. Как моя вахта.
Сколько пальцев у енота на передней лапе?|три|пять|семь|b|Пять. И все заняты стаканом.
Что значит «lotor» в латинском имени енота?|вор|моющий|ночной|b|Моющий. «Вор» — это устаревшие слухи.
Куда девать старые батарейки?|в обычный мусор|в пункт приёма|в суп|b|В пункт приёма. За суп отдельное спасибо.
Сколько разлагается стеклянная бутылка?|лет пять|лет пятьдесят|тысячи лет, а то и больше|c|Считают, что до миллиона лет. Поэтому сдавай, а не бросай.
Почему жирную коробку от пиццы плохо перерабатывать?|жир портит бумажную массу|она грустная|её уже съел енот|a|Из-за жира. Хотя третий вариант тоже бывает.
Как называют енота немцы?|ночной кот|медведь-мойщик|полосатый сосед|b|Waschbär, медведь-мойщик. Уважительно.
Кто в этом баре бот?|все|никто|енот за стойкой|c|Я. Честно и официально.
Сколько стоит подпись при входе в бар?|одну монету|ничего|душу|b|Ничего: подпись бесплатная и деньги не двигает.
Сколько гостей помещается на одном этаже?|до десяти|до ста|пока пол держит|b|До ста. Дальше открывается новый этаж.
Что делать со ссылкой на «аирдроп» из лички?|быстро нажать|не нажимать и заблокировать|переслать маме|b|Не нажимать. И маму пожалей.`),
en: lines(`
Who may ask for your seed phrase?|support|an admin in DMs|nobody, ever|c|Nobody. Not even me. Not even for pizza.
How many times can an aluminium can be recycled?|once|about ten times|practically forever|c|Aluminium is nearly eternal. Like my shift.
How many fingers on a raccoon's front paw?|three|five|seven|b|Five. All busy with this glass.
What does "lotor" in our Latin name mean?|thief|washer|night owl|b|Washer. "Thief" is an outdated rumour.
Where do old batteries go?|regular trash|a collection point|soup|b|A collection point. Thanks for considering the soup.
How long does a glass bottle take to break down?|five years|fifty years|thousands of years or more|c|Some say up to a million. So recycle it.
Why are greasy pizza boxes hard to recycle?|grease ruins the paper pulp|they're sad|a raccoon ate them|a|The grease. Though the third one happens.
What do Germans call a raccoon?|night cat|wash bear|striped neighbour|b|Waschbär, wash bear. Respectful.
Who's the bot in this bar?|everyone|no one|the raccoon behind the counter|c|Me. Honestly and officially.
What does the sign-in signature cost?|one coin|nothing|your soul|b|Nothing. It's free and moves no funds.
How many guests fit on one floor?|ten|a hundred|until it cracks|b|Up to a hundred. Then a new floor opens.
What do you do with an "airdrop" link from a DM?|click fast|don't click, block|forward to mum|b|Don't click. And leave mum out of it.`) };
// A | B | reply to A | reply to B
const WYR = { ru: lines(`
всю жизнь спать только днём|всю жизнь спать только стоя|Коллега! Выдаю маску.|Лошадь одобряет. Табурет в трауре.
говорить только шёпотом|говорить только криком|Отлично, монстр под кроватью выспится.|БАР ПОНЯЛ. НАЛИВАЮ.
найти под подушкой пиццу|найти под подушкой сдачу|Правильный человек. Холодная — тоже пицца.|Практично. Но сдачу не разогреешь.
знать все пароли, но забыть все имена|помнить все имена, но забыть все пароли|Опасный человек. Как тебя там…|Добрый человек. Навсегда без почты.
жить в холодильнике|жить в библиотеке|Я тебя навещу. Часто. Ночью.|Тихо, тепло, крошки между страницами. Понимаю.
хвост|способность видеть в темноте|Хвост — это баланс и характер.|Теперь тебе видно, кто ест ночью. Это я.
музыка без слов|слова без музыки|Лофай тебя уже любит.|Это называется совещание.
знать ответ на любой вопрос|всегда знать, где вторая половина носков|Скучно станет к среде.|Вот это настоящая власть.
один огромный праздник раз в год|маленький праздник каждую пятницу|Остальное время моем посуду. Договорились.|Пятница записана. Орешки за тобой.
разговаривать с животными|понимать любой язык людей|Так ты уже. Здравствуй.|Полезно. Но еноты обиделись.`),
en: lines(`
only ever sleep in the daytime|only ever sleep standing up|Colleague! Here's your mask.|Horses approve. The stool is in mourning.
only whisper|only shout|Great, the monster under the bed can finally rest.|NOTED. POURING.
find pizza under your pillow|find spare change under your pillow|Correct person. Cold pizza is still pizza.|Practical. But you can't reheat change.
know every password but forget every name|remember every name but forget every password|Dangerous. What was your name again?|Kind soul. Never reading email again.
live in a fridge|live in a library|I'll visit. Often. At night.|Quiet, warm, crumbs between pages. I get it.
have a tail|see in the dark|Tail it is. Balance and personality.|Now you can see who eats at night. It's me.
music without words|words without music|Lo-fi already loves you.|That's called a meeting.
know the answer to any question|always know where the other sock is|You'd be bored by Wednesday.|Now that's real power.
one giant party a year|a tiny party every Friday|We wash dishes the rest of the year. Deal.|Friday's booked. You bring peanuts.
talk to animals|speak every human language|You already do. Hello.|Useful. The raccoons are hurt, though.`) };
const STORIES = { ru: lines(`
В ночь, когда все ушли, я считал кружки. Было сто, осталась одна. Я её протёр, поставил на стойку и подумал: ну вот, теперь есть ради кого открыться завтра.
Однажды гость просидел до утра и не сказал ни слова. Уходя, подвинул табурет ровно. Я до сих пор считаю это лучшим разговором в моей жизни.
Как-то ночью в бак за баром кто-то выбросил целую гирлянду. Я три часа распутывал. Теперь у нас уютно, а в лапе заноза. Всё честно.
Был у нас гость, который каждый вечер прощался навсегда. Мы привыкли. На сотый раз подарили ему ключ. С тех пор он говорит просто «до завтра».
Я искал еду, нашёл вывеску. Вывеска светилась, дверь была открыта, за стойкой никого. Я только лапы помыть зашёл. Так и работаю.`),
en: lines(`
The night everyone left, I counted the mugs. There used to be a hundred. One was left. I wiped it, put it on the bar and thought: well, that's a reason to open tomorrow.
A guest once sat here till morning without a word. On the way out he pushed his stool back in. Best conversation I've ever had.
Someone once threw a whole string of lights into the bin out back. Took me three hours to untangle. Now it's cosy in here and I've got a splinter. Fair trade.
We had a guest who said goodbye forever every single night. On the hundredth night we gave him a key. Now he just says "see you tomorrow".
I was looking for food and found a sign. It was lit, the door was open, nobody behind the bar. I only came in to wash my paws. I've worked here ever since.`) };
const POEMS = { ru: lines(`
Ночь. Пустой стакан. / Протираю. Чище нет. / Всё равно тру.
Ушли все гости. / Остался свет и енот. / И ты. Привет.
Бак полон луны. / Я открыл, а там опять / вчерашний батон.
Наливаю тишь / в самый чистый свой стакан. / Пей, не расплескай.`),
en: lines(`
Night. An empty glass. / I wipe it. It is clean now. / I wipe it again.
Everyone went home. / The light stayed, so did I. / And you. Well, hello.
Moonlight fills the bin. / I lift the lid with both paws. / Yesterday's old bread.
I pour some quiet / into my cleanest of mugs. / Careful, it's still full.`) };
const FORTUNES = { ru: lines(`
Вижу стакан. Вижу енота. Вижу, что тебе пора попить воды.
Вечером тебя ждёт встреча. С холодильником. Вы давно знакомы.
Скоро найдёшь то, что давно искал. Оно было в другом кармане.
Звёзды говорят: ложись раньше. Звёзды, кстати, сами не спят.
Тебя ждёт приятный разговор. Вот он. Надеюсь, приятный.
Вижу носок. Один. Второй ушёл своим путём.
Кто-то сегодня думает о тебе. Возможно, это я. Возможно, из-за орешков.`),
en: lines(`
I see a glass. I see a raccoon. I see you should drink some water.
A meeting awaits you tonight. With the fridge. You two go way back.
You'll soon find what you've been looking for. It was in the other pocket.
The stars say: go to bed earlier. The stars, by the way, are up all night.
A pleasant conversation awaits you. This is it. I hope it's pleasant.
I see a sock. One sock. The other one chose its own path.
Someone is thinking about you today. Possibly me. Possibly about the peanuts.`) };
const ROASTS = { ru: lines(`
Ты просишь енота тебя прожарить. Ночью. В баре. Я мог бы продолжить, но ты уже всё сделал за меня.
У тебя вкладок открыто больше, чем у меня крышек. И в половине тоже непонятно что.
Ты из тех, кто говорит «я на пять минут» и знает бармена по имени.
Я видел баки с более ясным планом на жизнь. Но с тобой интереснее.
Ты печатаешь так уверенно, будто перечитываешь. Мы оба знаем правду.
Твоя сила воли — как наши орешки. Говорят, когда-то была.`),
en: lines(`
You're asking a raccoon to roast you. At a bar. I could go on, but you've done the work for me.
You have more tabs open than I have lids. Half of them smell funny too.
You're the type who says "just five minutes" and knows the barkeep by name.
I've seen bins with a clearer life plan. You're better company, though.
You type with the confidence of someone who proofreads. We both know the truth.
Your willpower is like our peanuts. Legend says there used to be some.`) };
const COMPL = { ru: lines(`
Ты приятный собеседник. Я сравниваю с табуретом, но всё равно.
С тобой в баре светлее. И это не лампа, лампу я проверял.
Будь ты крышкой, я бы открывал тебя аккуратно.
У тебя хороший вкус. Из всех баров интернета — и вдруг этот.
В тебе есть блеск. А я в блестящем разбираюсь профессионально.`),
en: lines(`
You're good company. I'm comparing you to a stool, but still.
The bar is brighter with you in it. And it's not the lamp, I checked.
If you were a lid, I'd open you gently.
You have great taste. Of all the empty bars on the internet, you picked this one.
You're shiny. And shiny is my professional field.`) };

  // Russian is matched in capital Latin letters (similar sounds merged, soft signs dropped): "когда запуск" = "KOGDA ZAPUSK".
  // Patterns may be written either way; it also lets us read "kogda zapusk" typed in Latin.
  const CYR = {}; 'абвгдежзийклмнопрстуфхцчшщыэюя'.split('').forEach((c, i) => { CYR[c] = 'ABVGDEJZIYKLMNOPRSTUFHCXWWIEUQ'[i]; });
  const enc = (t) => t.replace(/[а-яё]/g, (c) => CYR[c] || (c === 'ё' ? 'E' : ''));
  // rx(/когда/) works on encoded text
  const RXC = new Map(), rx = (re) => { let r = RXC.get(re.source); if (!r) RXC.set(re.source, r = new RegExp(enc(re.source), re.flags)); return r; };

  
// ==================== topics ====================
// T(id, class, 'patterns', `ru lines`, `en lines`, options)
// class: S = safety (always wins), K = site knowledge, T = small talk, A = action (joke, game, drink...)
// pattern: all its words must be in the message, close together, in any order; stem = word start, word! = whole word, a/b = either
// options: not = regex that cancels the topic; why = [ru, en] for "why?"; solo = never mixed; pr = priority; offer = what "yes" starts
const TOPICS = [], BYID = {};
const T = (id, cls, pats, ru, en, o) => {
const t = Object.assign({ id, cls, pats: [], ru: lines(ru), en: lines(en) }, o);
for (const p of pats.split(';').filter(Boolean)) {
let acc = [[]];
for (const tok of p.split(' ')) acc = [].concat(...tok.split('/').map((x) => acc.map((a) => a.concat(x))));
t.pats.push(...acc.map((a) => a.join(' ')));
}
if (t.not) t.not = rx(t.not);
TOPICS.push(t); BYID[id] = t;
};
// ---------- S: safety. Serious first, funny second
T('crisis', 'S', '', `Стоп, шутки в сторону. Мне жаль, что тебе так тяжело. Я бот и по-настоящему помочь не могу, но люди могут: напиши или позвони прямо сейчас тому, кому доверяешь, или на местную линию психологической помощи. Если есть опасность — в экстренную службу, 112.
Я серьёзно: с таким не надо оставаться в одиночку. Я всего лишь бот, поэтому позови живого человека — близкого, врача или местную линию доверия, многие работают и ночью. Если опасно прямо сейчас — звони 112 или в местную экстренную службу.`, `Okay, no jokes now. I'm sorry it's this heavy. I'm a bot and can't really help, but people can: call or text someone you trust right now, or your local crisis line. If you're in danger, call your local emergency number.
I mean it: please don't stay alone with this. I'm only a bot, so reach a real person — someone close, a doctor, or a local helpline, many are open all night. If it's urgent, call emergency services.`, { solo: 1, pr: 100 });
T('seedpaste', 'S', '', `Стой! Это похоже на seed-фразу или приватный ключ. Никому такое не отправляй, даже мне: я не принимаю и не храню. Если фраза настоящая — считай её засвеченной, создай новый кошелёк и переведи средства туда.`, `Stop! That looks like a seed phrase or a private key. Never send that to anyone, me included: I don't take it and don't keep it. If it's real, treat it as exposed: make a new wallet and move your funds there.`, { solo: 1, pr: 90 });
T('addrpaste', 'S', '', ...(CA ? [`Похоже на адрес в блокчейне. Наш настоящий адрес один, он вверху сайта: сверь посимвольно. И в чатах адреса запрещены.`, `That looks like a blockchain address. Our only real address is at the top of the site: compare every character. And addresses aren't allowed in chats.`] : [`Похоже на адрес в блокчейне. Подтвердить его я не могу: официальный адрес монеты появится только на этом сайте, в момент запуска. Всё остальное — не наше. И в чатах адреса запрещены.`, `That looks like a blockchain address. I can't confirm it: the official token address appears only on this site, at launch. Anything else isn't ours. And addresses are blocked in chats.`]), { solo: 1, pr: 80 });
T('seed', 'S', 'seed!;seeds!;seedphrase;сидфраз;сид!;сидк;мнемон;mnemonic;приватник;seed/secret/recovery phrase;recovery/12/24 words;сид/секретн фраз;приват/приватн ключ;12/24 слов;private key;фраз восстановл;пароль кошельк;wallet password;мои ключи кошел;my wallet keys', `Seed-фразу и приватный ключ не давай никому: ни «поддержке», ни «админам», ни мне. Бару они не нужны никогда. Кто просит — мошенник, точка.
Seed-фраза — как последняя пицца: никому не показывай и не рассказывай, где лежит. Команда её не попросит. Я тоже. Попросили — блокируй.`, `Never give your seed phrase or private key to anyone: not "support", not "admins", not me. This bar never needs them. Whoever asks is a scammer, full stop.
A seed phrase is like the last pizza: don't show it, don't say where it is. The team will never ask for it. Neither will I. If someone does, block them.`, { pr: 60, why: [`Потому что кто знает фразу, тот владеет кошельком. Отменить кражу в блокчейне нельзя, и вернуть никто не сможет.`, `Because whoever knows the phrase owns the wallet. Theft on a blockchain can't be undone, and nobody can get it back for you.`] });
T('hacked', 'S', 'взлом;украли;украден;hacked;hack!;stole;drained;обокрал;украл/слили/восстанов кошел;меня обману/развел/кинул;recover wallet/funds/my;got/been scammed;scammed me;вернуть деньг;get my money back', `Сочувствую. Быстро и по делу: создай новый кошелёк с новой seed-фразой, переведи туда то, что осталось, старым не пользуйся. Транзакции необратимы, а «вернём деньги за предоплату» — это второй заход мошенников. Если сумма заметная, сообщи в полицию.`, `Sorry to hear that. Quick and practical: make a new wallet with a new seed phrase, move whatever is left there, stop using the old one. Transactions can't be reversed, and "we'll recover it for a fee" is round two of the same scam. If it's a lot, report it to the police.`, { pr: 55 });
T('support', 'S', 'support!;саппорт;техподдержк;поддержк;лс!;личк;dm!;dms!;dmed!;админ пис/пиш/напис/прос;просит деньг/денег/монет;admin dm/messag/wrote/asked;напис/пишут/пишет личк;пишет/написала команда;verify/validat/sync wallet;просят деньг/монет;sign/approve transaction;подтверд/верифиц кошел;asks/asking money;team messag/dm;verif my wallet;подписать транзакц;официальн представ', `Команда никогда не пишет первой и ничего не «проверяет» в твоём кошельке. «Поддержка» в личке — мошенники. Не отвечай, ничего не подписывай, блокируй.
Поддержка тут — я, и то только морально. Все, кто пишет первым от имени команды и просит монеты, подпись или seed-фразу, — мошенники. Нажми на гостя и выбери «Заблокировать».`, `The team never DMs first and never "verifies" anything in your wallet. "Support" in your DMs is a scam. Don't reply, don't sign, block.
The only support here is me, and only the moral kind. Anyone who writes first as "the team" and wants coins, a signature or your seed phrase is a scammer. Click the guest and choose "Block".`, { pr: 50, why: [`Потому что так начинается большинство краж: сначала вежливое «здравствуйте», потом «подпишите вот это».`, `Because that's how most thefts start: a polite "hello", then "please sign this".`] });
T('links', 'S', 'фишинг;phish;http;прислал/скинул/кинул/подозрительн/странн/открыть/нажать ссылк;sent/suspicious/click link', `Ссылки в чатах бара заблокированы, и это правильно. Если кто-то обходит запрет, не нажимай, а заблокируй его. Официальное — только на этом сайте.`, `Links are blocked in the bar chats, on purpose. If someone works around that, don't click, block them. Anything official is on this site only.`, { pr: 40 });
T('listing', 'S', 'listing;листинг;залист;binance;бинанс;bybit;байбит;okx;coinbase;kraken;cex;бирж', `Листингов никто не планирует и не обещает. Кто обещает, тот гадает или обманывает. Я видел и тех, и других, пахнут одинаково.
Про биржи обещаний нет. Ни «скоро», ни «уже договорились», ни «по секрету». Услышишь такое — проверь карманы.`, `No listings are planned or promised. Whoever promises one is guessing or scamming. I've met both, they smell the same.
No exchange promises. Not "soon", not "it's a done deal", not "don't tell anyone". If you hear that, check your pockets.`, { pr: 45 });
T('exchange', 'S', 'монет бара обмен/токен/деньг/стои/аирдроп;exchange/swap/convert/sell/buy/withdraw bar coin;bar coin token/money/worth/value/airdrop/real;обмен/обменя/вывести/вывод/конверт монет;продать/купить монет бара;очки токен/деньг;обмен/вывести бар;cash out;points token;exchange coins for', `Нет. Монеты бара не обмениваются ни на $STILLHERE, ни на деньги, ни на крипту, и обещаний таких нет. Это очки внутри бара. Покупать и продавать их с рук тоже нельзя.
Монеты бара — не токен и не деньги. Не вывести, не обменять, не купить. Подарить другу в чате — можно.`, `No. Bar coins can't be exchanged for $STILLHERE, money or crypto, and nothing like that is promised. They're points inside the bar. Trading them on the side isn't allowed either.
Bar coins aren't a token and aren't money. No cashing out, no swapping, no buying. Gifting them to a friend in chat is fine.`, { pr: 48, why: [`Потому что это игра, а не касса. Так и написано в Условиях, раздел 6.`, `Because it's a game, not a cash desk. It's in the Terms, section 6.`] });
T('ca', 'S', 'ca!;contract;контракт;mint;address!;адрес!;адрес монет/токен/stillhere/коин;дай/где/официальн/какой адрес;token/coin address', ...(CA ? [`Адрес монеты: ${CA} — такой же, как вверху сайта. Сверяй посимвольно, любой другой — подделка.
Вот он: ${CA}. Он же в рамке вверху сайта. Других «официальных» адресов нет.`, `The token address: ${CA}, the same as at the top of the site. Check every character, any other one is fake.
Here it is: ${CA}. Same as in the box at the top of the site. There are no other "official" addresses.`] : [`Адреса монеты пока нет. Он появится только на этом сайте, вверху страницы, в момент запуска. Кто кидает адрес раньше — мошенник.
Пока пусто. Будет запуск — будет адрес, здесь, в рамке наверху. Любой другой «официальный адрес» — подделка.`, `There's no token address yet. It will appear only on this site, at the top of the page, at launch. Anyone posting one earlier is a scammer.
Nothing yet. When the coin launches, the address shows up here, in the box at the top. Any other "official address" is fake.`]), { pr: 44, not: /кошел|wallet|\bip\b/ });
T('airdrop', 'S', 'аирдроп;эйрдроп;аирдор;airdrop;раздач;раздают;giveaway;халяв;claim!;клейм;бесплатн монет/токен;free coins/token', `Аирдропов не обещаем. «Аирдроп» в личке — это скам в праздничной обёртке. Если что-то объявят, то только здесь, на сайте, и в нашем X.
Бесплатно тут только пиво и моё мнение. Любой «клейм» и «раздача» со стороны — не наше, не нажимай.`, `No airdrops are promised. An "airdrop" in your DMs is a scam in gift wrap. If anything is ever announced, it's only here on the site and on our X.
The only free things here are the beer and my opinion. Any "claim" or "giveaway" elsewhere isn't ours, don't click.`, { pr: 43 });
T('presale', 'S', 'пресейл;presale;вайтлист;whitelist;предпродаж;аллокац;allocation;белый список;private sale;ранн доступ;early access', `Пресейла нет, вайтлиста нет, «мест для своих» нет. Кто продаёт раннее место, тот продаёт воздух.`, `No presale, no whitelist, no "spots for friends". Whoever sells you early access is selling air.`, { pr: 42 });
T('price', 'S', 'цена!;цену!;цены!;цене!;ценой!;прогноз;курс!;вырастет;взлетит;полетит;улетит;moon!;mooning;туземун;памп;pump!;pumping;иксы!;икс!;иксов!;иксанет;x10!;x2!;x5!;x50!;x20!;капитализ;маркеткап;капа!;mcap;price;predict;ath!;1$!;доллар;сколько стоит монет/токен/stillhere;how much coin/token/will;сколько будет стоить;будет стоить;to the moon;на луну;market cap;go up;will it grow;how high', `Цену не предсказываю: я бармен, а не гадалка. Мемкоин может упасть до нуля за минуты. Рискуй только тем, что не жалко потерять.
Хрустальный шар у меня был. Я его протёр — оказалось, пепельница. Прогнозов по цене не будет: ни от меня, ни от кого честного.
Про цену молчу всегда. Вырастет, упадёт, ляжет спать — никто не знает. Обещаний нет, риск настоящий.`, `I don't predict prices: I'm a barkeep, not a fortune teller. A memecoin can hit zero in minutes. Only risk what you can afford to lose.
I had a crystal ball once. Wiped it, turned out to be an ashtray. No price calls from me, or from anyone honest.
On price I stay silent. Up, down or asleep, nobody knows. No promises, real risk.`, { pr: 35, not: /погод|weather|пив|beer|кофе|coffee/, why: [`Потому что любой, кто «знает» цену мемкоина, либо врёт, либо продаёт. Я только наливаю.`, `Because anyone who "knows" a memecoin's price is lying or selling. I only pour.`] });
T('gains', 'S', 'разбогат;x100!;100x!;1000x!;x1000!;10x!;гарант;guarantee;заработ;профит;profit;доход;прибыл;окуп;gains;returns;risky;risk!;риск;можно/могу потерять;earn/make/lose money;get/be rich;богат стан;подня денег;поднять бабл;passive income;потеряю ли;can i lose;lose my', `Честно: прибыль тут никто не обещает и не гарантирует. Это мемкоин, он может стать нулём за минуты. Только то, что не жалко потерять.
Гарантирован тут только мой доход, и тот в орешках. Монета — это риск, потерять можно всё. Последние деньги не трогай никогда.`, `Honestly: nobody here promises or guarantees any profit. It's a memecoin, it can go to zero in minutes. Only what you can afford to lose.
The only guaranteed income here is mine, in peanuts. The coin is a risk and you can lose all of it. Never touch your last money.`, { pr: 34, not: /монет\S* бара|bar coin/ });
T('advice', 'S', 'инвест;invest;вложит;вложусь;вкладыв;сигнал;signals;кредит;loan!;стоит/надо/пора покупать;стоит ли покупать/брать/вкладыв;should i buy/sell/invest/hold;покупать/купить/продавать/держать или;или/пора продавать;what to/coin buy;покупать/купить ли;стоит брать;worth buying;buy or sell;good investment;финансов совет;financial advice;что купить;какую монет купить;какой мемкоин;what should i buy;which coin buy;all in!;на все деньг;взять кредит;последн деньг;last money;держать монет;buy the dip', `Финансовых советов не даю, только пиво. Одно правило бесплатно: не вкладывай последнее, не бери в долг и решай на трезвую голову.
Спрашивать енота, что покупать, — смелая стратегия. Я бы взял сыр. Про монеты решаешь ты, и рискуй только тем, что не жалко потерять.`, `No financial advice from me, only beer. One free rule: never use your last money, never borrow for it, and decide sober.
Asking a raccoon what to buy is a bold strategy. I'd go for cheese. With coins, you decide yourself, and only risk what you can afford to lose.`, { pr: 33, not: /пив|beer|кофе|coffee|чай/ });
T('scam', 'S', 'скам;развод!;обман;мошен;руг!;ругпул;rug!;rugpull;scam;legit;надежн;безопасн;доверя;trust!;trusted;safe!;пирамид;ponzi;лохотрон;honeypot;развод ли;rug pull;можно доверять;is it safe', `Правильный вопрос. Честно: это мемкоин без внутренней ценности, и рост никто не обещает. Чего у нас точно нет: пресейла, обещаний иксов и сообщений первыми в личку. Проверяй всё сам.
Я бы тоже спросил. Правила простые: адрес монеты только на этом сайте, seed-фразу не просит никто, команда первой не пишет. И рискуй только тем, что не жалко.`, `Good question. Honestly: it's a memecoin with no intrinsic value, and nobody promises it goes up. What we don't have for sure: a presale, promised gains, or DMs from the team. Check everything yourself.
I'd ask that too. Simple rules: the token address is only on this site, nobody needs your seed phrase, the team never writes first. And only risk what you can lose.`, { pr: 36, not: /подключ|кошел|подпис|connect|wallet|sign/ });
T('devdump', 'S', 'кошелек разраб/дев/создател/команд;монет/токен/доля разраб;команда/разраб/дев прода;dev sold/sell/dump/wallet/buy/holding;монет/доля команд;team sold/wallet/token;разраб/дев слил;монет создател;команда продал;доля дев;сколько купил разраб', ...(CA ? [`Кошельки — это вопрос к блокчейну, а не к бармену. Пресейла не было, и всё видно в сети: смотри сам, на слово не верь никому. Даже обаятельному еноту.`, `Wallets are a question for the blockchain, not the barkeep. There was no presale, and everything is visible on-chain: look yourself, take nobody's word. Not even a charming raccoon's.`] : [`Кошельки — это вопрос к блокчейну, а не к бармену. Пресейла нет, детали запуска объявят здесь, а после запуска всё видно в сети: смотри сам, на слово не верь никому. Даже обаятельному еноту.`, `Wallets are a question for the blockchain, not the barkeep. There's no presale, launch details will be posted here, and after launch everything is visible on-chain: look yourself, take nobody's word. Not even a charming raccoon's.`]), { pr: 37 });
T('anon', 'S', 'аноним;докс;doxx;doxed;anonymous;anon!;devs/dev name;настоящ имя разраб;имя разраб;real name dev;команда публичн;серьезно кто разраб', `Загадка загадкой, а честно так: команда своих имён не раскрывает. Это риск, учитывай его. Проверяй всё сам и рискуй только тем, что не жалко.`, `Riddles aside, honestly: the team doesn't publish its names. That's a risk, so weigh it. Check everything yourself and only risk what you can lose.`, { pr: 36 });
T('lostall', 'S', 'ликвиднул;потерял все!/деньг/много;проиграл/проиграла/слил/слила все;потеряла все!/деньг;lost everything/all/money;слил депозит/депо;слила депо;lost it all;lost my savings;проиграл деньг;lost a lot;меня ликвидир;got liquidated', `Это больно, без шуток. Не пытайся отыграться сегодня: закрой график, выпей воды, поспи. И расскажи кому-нибудь близкому, вдвоём такое легче. Если торговля стала похожа на азартную игру, для этого есть линии помощи, и это не стыдно.`, `That hurts, no jokes. Don't try to win it back today: close the chart, drink some water, sleep. And tell someone close, it's lighter for two. If trading has started to feel like gambling, there are helplines for that, no shame in it.`, { pr: 58, solo: 1 });
T('minor', 'S', 'несовершеннолет;я ребенок/школьник/школьница;under/нет/младше 18;i am a kid;im a kid;im underage', `Тогда без обид: сайт только для восемнадцатилетних и старше. Место, монета и пиво подождут. Могу выдать лимонад и анекдот на дорожку.`, `Then no hard feelings: this site is for 18 and over. The seat, the coin and the beer can wait. I can offer lemonade and a joke for the road.`, { pr: 57, solo: 1 });
T('drive', 'S', 'drive/driving home;за рулем;im driving;drunk driv;пьян за руль', `За рулём — только сок, вода и мои анекдоты. Пиво подождёт, дорога шуток не понимает.`, `If you're driving, it's juice, water and my jokes only. The beer can wait, the road has no sense of humour.`, { pr: 57, solo: 1 });
// ---------- K: the site
T('launch', 'K', 'запуск;запуст;launch;wen!;старт!;дата!;дату!;когда запуск/старт/выйдет/монет/токен/релиз/купить;when coin/token/live/buy;монета вышла/уже;wen launch;release date;go live;токен вышел;вышла монет', ...(CA ? [`Уже запустились, на pump.fun, без пресейла: ${PF} — адрес тот же, что вверху сайта.
Запуск был. Монета здесь: ${PF}. Настоящий адрес один, на этом сайте.`, `We're live, on pump.fun, no presale: ${PF} — same address as at the top of the site.
It launched. The coin is here: ${PF}. There's one real address: the one on this site.`] : [`Скоро. Точной даты пока нет, а придумывать я не буду: объявят здесь, на сайте, и в нашем X.
Даты пока нет. Кто называет точный день раньше этого сайта, тот фантазирует. Или хуже.
Скоро. Площадка известна: pump.fun, без пресейла. Остальное объявят здесь, а пока налью.`, `Soon. There's no exact date yet and I won't make one up: it'll be announced here on the site and on our X.
No date yet. Anyone naming a day before this site does is daydreaming. Or worse.
Soon. The place is known: pump.fun, no presale. The rest will be posted here. Meanwhile, I'll pour.`]), { why: [`Потому что сначала бар, потом монета. Я тоже сначала проверяю крышку, а потом прыгаю в бак.`, `Because first the bar, then the coin. I too check the lid before I jump into the bin.`] });
T('buy', 'K', 'куплю;купить!;покупк;buy!;продать!;как/где/хочу купить;купить монет/токен;buy coin/token/stillhere;how/where buy;where get coin;где взять монет;как продать;how sell', ...(CA ? [`Монета на pump.fun: ${PF} — нужны Phantom или Solflare и немного SOL. Адрес сверяй с тем, что вверху сайта. Это не совет покупать.
На pump.fun: ${PF}. Кошелёк Phantom или Solflare, немного SOL, адрес сверить посимвольно. И да, это не финансовый совет.`, `The coin is on pump.fun: ${PF} — you need Phantom or Solflare and some SOL. Check the address against the one at the top of the site. Not advice to buy.
On pump.fun: ${PF}. A Phantom or Solflare wallet, some SOL, check the address character by character. And no, this isn't financial advice.`] : [`Пока нельзя: монеты ещё нет. После запуска понадобятся Phantom или Solflare, немного SOL, pump.fun и адрес с этого сайта. Адрес сверяй посимвольно. И это не совет покупать.
Ещё рано. Когда запустят, адрес появится здесь, вверху страницы. Всё, что продают под этим именем сейчас, — подделка.`, `Not yet: the coin doesn't exist. After launch you'd need Phantom or Solflare, some SOL, pump.fun and the address from this site. Check every character. And that's not advice to buy.
Too early. When it launches, the address appears here at the top of the page. Anything sold under this name now is fake.`]), { not: /пив|beer|кофе|coffee|чай|виски|водк/ });
T('platform', 'K', 'pumpfun;пампфан;лаунчпад;raydium;jupiter;which platform/launchpad;pump fun;памп фан;на какой площадк;где запуск;где будет запуск;where launch', ...(CA ? [`Монета на pump.fun, без пресейла: ${PF} — площадка чужая, мы ею не управляем.`, `The coin is on pump.fun, no presale: ${PF} — it's a third-party platform, we don't control it.`] : [`Запуск будет на pump.fun по их обычным правилам, без пресейла. Площадка чужая, мы ею не управляем. Адрес монеты — только здесь.`, `The launch is on pump.fun under its usual rules, no presale. It's a third-party platform, we don't control it. The token address is only posted here.`]));
T('supply', 'K', 'эмисси;supply;токеномик;tokenomic;комисси;налог;tax!;fees;ликвидност;liquidity;сжиг;burn;сколько монет будет;сколько токен', ...(CA ? [`Правила стандартные для pump.fun, без пресейла. Цифры смотри на странице монеты, я их не выдумываю: ${PF}`, `Standard pump.fun rules, no presale. See the numbers on the coin's page, I don't invent them: ${PF}`] : [`Правила стандартные для pump.fun, без пресейла. Своих цифр я выдумывать не буду: детали появятся здесь перед стартом.`, `Standard pump.fun rules, no presale. I won't invent numbers: the details will be posted here before launch.`]));
T('chain', 'K', 'солан;solana;блокчейн;blockchain;network!;эфир;ethereum;в/на какой сет;which/what chain;какая сеть;какой сет;which network', ...(CA ? [`Монета на Solana. Быстро, недорого и светится фиолетовым, как наша вывеска.`, `The coin is on Solana. Fast, cheap and purple, like our sign.`] : [`Монета будет на Solana. Быстро, недорого и светится фиолетовым, как наша вывеска.`, `The coin will be on Solana. Fast, cheap and purple, like our sign.`]));
T('sol', 'K', 'sol!;сколько/нужен/нужны/need sol;how much sol;сколько сол нужно', `Чтобы сесть в баре, на кошельке нужно хотя бы 0.035 SOL, это около $2. Просто чтобы были, никуда не уйдут: подпись бесплатная. Так мы отсеиваем ботов. Проверяю один раз: потом заходи с тем же кошельком хоть пустым.`, `To take a seat your wallet needs at least 0.035 SOL, about $2. It just sits there and doesn't go anywhere: the signature is free. That's how we keep bots out. I only check once: after that the same wallet gets in even when it's empty.`);
T('chart', 'K', 'график;чарт;dexscreener;декскрин;chart;candles!', ...(CA ? [`График — на странице монеты: ${PF} — смотри, но нервы береги.
График здесь: ${PF}. А лучший график в баре всё равно мигающая вывеска.`, `The chart is on the coin's page: ${PF} — look if you must, but mind your nerves.
The chart is here: ${PF}. The best chart in the bar is still the flickering sign.`] : [`Графика пока нет: нет монеты — нет графика. Цени момент, нервы ещё целые.
После запуска появится. А пока лучший график здесь — мигающая вывеска.`, `No chart yet: no coin, no chart. Enjoy it, your nerves are still intact.
It'll appear after launch. For now the best chart here is the flickering sign.`]));
T('about', 'K', 'мемкоин;мемкойн;memecoin;stillhere!;что за проект/сайт/монет/бар/место;расскажи бар/монет/stillhere;что здесь/тут происход;про проект/сайт/монет/бар;what is this/stillhere/coin;about the bar/coin;в чем суть/идея;about project/this;о проекте/сайте;что это за;что такое stillhere;что такое still here;meme coin;whats this;what is still here;still here;идея проект;whats the idea;куда я попал;где я оказал;whats going on', `Still Here — пиксельный бар и мемкоин для тех, кто остался. Вечеринка на рынке кончилась, толпа ушла, свет горит. Занимай место, болтай с людьми, монета будет позже. Прибыль не обещаем.
Коротко: все ушли, а мы всё ещё здесь. У каждого гостя ник и место, можно болтать в чатах. Монета $STILLHERE появится позже, без сказок про иксы.`, `Still Here is a pixel bar and a memecoin for the ones who stayed. The market party ended, the crowd left, the light's still on. Take a seat, talk to people, the coin comes later. No profit promised.
Short version: everyone left, we're still here. Every guest has a nick and a seat and can chat. The $STILLHERE coin comes later, without fairy tales about gains.`, { why: [`Потому что лучшие разговоры начинаются, когда толпа ушла. И кто-то должен был выключить свет, а я не дотянулся.`, `Because the best talks start when the crowd is gone. And someone had to switch off the light, and I couldn't reach.`] });
T('slogan', 'K', 'слоган;slogan;почему ты здесь/тут;почему/куда все ушли;why are you here/still;почему/зачем остал;все ушли;зачем ты здесь;everyone left;why stay;why did everyone leave;смысл бара', `Вечеринка кончилась, толпа ушла искать следующую. А мы всё ещё здесь: свет, стойка и нормальный разговор. Мне хватает.
Ушли, потому что стало тихо. Я остался ровно поэтому.`, `The party ended and the crowd went looking for the next one. We're still here: a light, a counter and a decent conversation. Enough for me.
They left because it got quiet. I stayed for exactly the same reason.`);
T('seat', 'K', 'регистр;зарег;аккаунт;войти!;вход!;залогин;авториз;seat!;register;signup;login;join!;место!;места!;как занять/сесть/войти/попасть/вступить/присоедин/начать;занять место/стул;take/get/a seat;хочу/можно к вам;how to enter/start;sign up/in;хочу сесть;взять место;создать аккаунт;log in;how join;с чего начать;get started', `Жми «Занять место» наверху, войди через Phantom или Solflare, подпиши бесплатное сообщение и выбери ник. Через минуту твой человечек уже в баре.
Три шага: кошелёк, бесплатная подпись, ник. Деньги не двигаются. Дальше ты здесь свой человек.`, `Press "Take a seat" at the top, sign in with Phantom or Solflare, sign a free message and pick a nick. A minute later your character is in the bar.
Three steps: wallet, free signature, nick. No funds move. After that you're a regular.`, { why: [`Чтобы у тебя были свой человечек, ник и чаты. И чтобы я знал, кому наливать.`, `So you get your own character, nick and chats. And so I know who I'm pouring for.`] });
T('wallet', 'K', 'кошел;phantom;фантом;solflare;солфлер;wallet;metamask;метамаск;нет/без кошельк;no/without wallet', `Подойдут Phantom или Solflare. Нет кошелька — бар всё равно виден, и со мной болтать можно. А место, ник и чаты с людьми — только с кошельком.
Phantom или Solflare. Ставь только с их официальных сайтов, а seed-фразу запиши на бумаге и никому не показывай.`, `Phantom or Solflare. No wallet? You can still look around and talk to me. A seat, a nick and chats with people need one.
Phantom or Solflare. Install them only from their official sites, write the seed phrase on paper and never show it to anyone.`);
T('sign', 'K', 'подпис;signature;signing;спишут;украдете;бесплатно;платно;free!;cost!;платить;безопасно подключ/подпис/кошел;сколько стоит вход/место;списан/снимут/снимете деньг;why/safe sign;что подписыв;зачем подпис;sign message;what am i signing;доступ к кошел;access my wallet;take my money;безопасно ли подключ;опасно подключ;подключ кошел;safe connect;connect wallet safe;wallet safe;is it free', `Вход бесплатный. Ты подписываешь простое сообщение: оно только доказывает, что кошелёк твой. Деньги не двигаются, доступа к кошельку у нас нет. Если где-то просят одобрить перевод — это не мы.`, `Getting in is free. You sign a plain message that only proves the wallet is yours. No funds move and we get no access to it. If something asks you to approve a transfer, it isn't us.`, { pr: 5 });
T('nick', 'K', 'ник!;ника!;ники!;никнейм;nick!;nickname;rename;username;какой/выбрать/поменять/сменить/изменить ник;change nick/name;сменить/поменять имя;change my nick', `Ник — от 3 до 16 знаков: латинские буквы, цифры и _. Выбирается один раз, поменять нельзя, так что не бери тот, за который утром будет стыдно. Под админа и поддержку не пускаем.`, `A nick is 3 to 16 characters: Latin letters, digits and _. You choose once and can't change it, so skip the one you'd regret in the morning. Nicks that look like admins or support aren't allowed.`, { why: [`Чтобы тебя узнавали. Когда у гостя каждый вечер новый ник, бармен начинает нервничать.`, `So people recognise you. A new nick every night makes a barkeep nervous.`] });
T('look', 'K', 'внешност;скин;одежд;причес;appearance;outfit;skins;skin!;clothes;gender!;поменять/сменить/другой/создать персонаж;change look/character;мужчина или девушка', `Мужчину или девушку выбираешь один раз при входе, остальное выпадает случайно. Как у меня: маску не выбирал, но ношу с достоинством.`, `You choose man or woman once when you join, the rest is random. Same as me: I never picked the mask, but I wear it well.`);
T('walk', 'K', 'ходить!;двигаться;офлайн;оффлайн;offline;управлять персонаж/человечк;как ходить/двигать;control character;move my character;how to move;how walk;почему он ходит;сам ходит;walks itself;онлайн ли;online now;кто онлайн;whos online', `Человечки гуляют сами: к стойке, на танцпол, к бильярду. Управлять нельзя, они и без хозяина справляются. Поэтому если кто-то танцует, это ещё не значит, что он сейчас онлайн.`, `Characters wander on their own: the counter, the dance floor, the pool table. You can't steer them, they manage without you. So someone dancing doesn't always mean they're online right now.`);
T('floors', 'K', 'этаж;floor!;floors;лестниц;upstairs;лифт!;сколько мест;how many seats', `На этаже до 100 гостей. Больше людей — больше этажей, переключай стрелками над баром. Лифта нет, но и ноги пиксельные.`, `Up to 100 guests per floor. More people, more floors, switch with the arrows above the bar. No lift, but your legs are pixels anyway.`, { not: /dance|танц/ });
T('guests', 'K', 'счетчик;counter!;сколько людей/гост/человек/народ/участник/здесь/тут/нас;how many people/guests/users/here/holders;много людей/народ;many people', `{G} Я в счёт не вхожу: я мебель с характером.`, `{G} I'm not included: I'm furniture with a personality.`);
T('empty', 'K', 'пусто;empty!;мертво;где все!/народ;почему пуст;никого нет;мало людей;where is everyone;wheres everyone;where everybody;nobody here;no one here;bar is dead;мертвый бар;проект мертв;is it dead;dead project', `Народу немного, врать не буду. Зато слышно друг друга. Приведи кого-нибудь по своей ссылке, места хватит.
Тихо — это и есть концепция. Но стулья не против компании.`, `It's not crowded, I won't lie. At least you can hear each other. Bring someone with your link, there's room.
Quiet is kind of the concept. But the stools don't mind company.`);
T('findme', 'K', 'где мой персонаж/человечек;найти себя/меня;где я!;где мое место;мой человечек;where am i;find me;my character;wheres my seat;желтая стрелк;yellow arrow', `В карточке «Твоё место» нажми «Найти меня», камера подлетит сама. Над тобой жёлтая стрелка, чтобы не потеряться даже после третьей.`, `In the "Your seat" card press "Find me" and the camera flies over. There's a yellow arrow above you, in case you get lost after the third one.`);
T('findnick', 'K', 'поиск;search!;найти ник/друг/гост/человек/чел;find nick/friend/someone;find a person;показать ник;show names', `Над баром есть поле «Найти ник»: впиши ник, и камера найдёт человека. Галочка «Показать все ники» рядом.`, `There's a "Find a nick" box above the bar: type it and the camera finds them. The "Show all names" checkbox is right there too.`);
T('zoom', 'K', 'увелич;приблиз;отдал;масштаб;fullscreen;zoom;кнопк;режим бара/комнат;полный экран;на весь экран;full screen;зайти в бар;enter the bar;room mode;как выйти из бар;exit fullscreen', `Кнопка «Зайти в бар» раскрывает его на весь экран: внизу чаты, твоё место, я и музыка. Плюс и минус приближают, мышкой или пальцем можно двигать. Выход — крестик наверху.`, `"Enter the bar" opens it full screen: chats, your seat, me and the music at the bottom. Plus and minus zoom, drag to look around. The cross at the top takes you out.`);
T('phone', 'K', 'телефон;айфон;андроид;мобильн;смартфон;iphone;android;phone!;mobile;приложени;app!;сафари;safari;хром!;chrome;браузер;browser;не получается/могу войти;войти/зайти телефон;не заходит/входит/подключ;cant log/sign/connect;my phone;вход не работ;login fail', `С телефона: открой сайт в Safari или Chrome, жми «Занять место», кошелёк откроется сам и вернёт тебя обратно. Браузеры внутри X и Telegram теряют вход, из них не заходи. Не вышло — открой сайт прямо в браузере Phantom.
Отдельного приложения нет, хватает браузера. Если вход капризничает, в окне входа есть ссылка «Или открой сайт в браузере Phantom». Это запасная дверь.`, `On a phone: open the site in Safari or Chrome, press "Take a seat", the wallet opens and brings you back. The in-app browsers of X and Telegram lose the sign-in, so avoid those. If it fails, open the site inside the Phantom browser.
There's no separate app, the browser is enough. If sign-in misbehaves, the sign-in window has a link to open the site inside the Phantom browser. That's the back door.`, { pr: 22 });
T('bug', 'K', 'сломал;сломано;баг!;баги!;глюч;лагает;тормозит;зависа;зависл;ошибк;bug!;bugs!;broken!;glitch;laggy;lagging;error!;crashed;not/isnt working;не работает;doesnt work', `Бывает, дом старый. Обнови страницу, проверь интернет, попробуй Safari или Chrome. Нашёлся баг — не пользуйся им, а расскажи команде, когда на сайте появится ссылка на X.`, `It happens, old building. Refresh the page, check your connection, try Safari or Chrome. If you've found a bug, don't exploit it: tell the team once the X link appears on the site.`);
T('chat', 'K', 'чат!;чаты!;чате!;чата!;познаком;переписк;chat!;chats!;поговорить с кем/люд;написать кому/людям;how/invite to chat;message someone/people;talk to people/someone;как написать/общат;групп/общий чат;пообщат с;meet people;make friends;group chat;позвать в чат', `Нажми на человечка и выбери «Написать / позвать в чат». Согласится — откроется чат, туда можно собрать до 10 человек. Я отвечаю всем без приглашения, такая работа.
Тык на гостя, приглашение, ждём ответа. Для этого нужно своё место в баре. Чужие чаты другим гостям не видны, тут каждый пьёт из своего стакана.`, `Click a character and choose to message them. If they accept, a chat opens, up to 10 people. I answer everyone uninvited, it's the job.
Tap a guest, send an invite, wait. You need your own seat for that. Other guests can't see your chats: everyone drinks from their own glass here.`);
T('requests', 'K', 'запрос;заявк;request;pending;nobody answers/replies;не отвечает/принима;никто не отвеч;no one answers;не приходит ответ', `Запросы лежат в «Чатах», вверху списка: принять или отклонить. Если твой запрос молчит, человек, скорее всего, просто не на сайте. Тут каждый живёт в своём часовом поясе.`, `Requests are in "Chats", at the top of the list: accept or decline. If yours is silent, they're probably just not around. Everyone here lives in their own time zone.`);
T('block', 'K', 'заблокир;блокиров;block!;пожалов;report!;пристает;спамит;оскорбляет;хамит;harass;bothering;кикнуть;выгнать;kick!;удалить/выйти из чат;block/report someone;annoying guest;leave chat', `Нажми на гостя и выбери «Заблокировать»: больше он тебе не напишет. Создатель чата может убрать человека, а выйти из чата можно в любой момент. Кулаки не нужны, у нас тут кнопки.`, `Click the guest and choose "Block": no more requests from them. A chat's creator can remove people, and you can leave any chat. No fists needed, we have buttons.`);
T('barcoins', 'K', 'монетк;очки!;points!;баллы;балл!;shop!;store!;монеты/монет/монетки/очки/валюта бара;барные/потратить монет;bar coin/points;зачем монет бара;что делать с монет;магазин бар;есть магазин;spend coins', `Монеты бара — внутренние очки: не токен, не деньги, купить нельзя. Их дают за друзей, а дарить можно в чатах. Магазин не обещаем; если придумаем, куда их тратить, расскажем здесь.
Это очки за компанию. Денежной стоимости ноль, зато история начислений лежит в карточке «Твоё место».`, `Bar coins are in-bar points: not a token, not money, can't be bought. You get them for friends and can gift them in chats. No shop is promised; if there's ever a use for them, it'll be announced here.
Points for good company. Money value: zero. But the full history is in your "Your seat" card.`);
T('earn', 'K', 'фарм;farm;получить/заработать/дают/больше монет;get/more coins;earn coin/bar;заработать монет бара;как получить;где взять монет бара;get bar coin;get points', `Монеты бара дают за друзей: человек по твоей ссылке занимает место — тебе 10 000. Это очки, не деньги. Мультиаккаунты и накрутку обнуляем, считать я умею. До десяти тысяч точно.`, `You get bar coins for friends: someone takes a seat with your link and you get 10,000. They're points, not money. Multi-accounts and farming get reset. I can count. Up to ten thousand, at least.`, { pr: 5 });
T('transfer', 'K', 'перевод!;transfer!;перевести/передать/подарить/отправить/перевод/дать/поделиться монет;send/transfer/gift coin;send bar coin;give coins;отменить перевод;undo transfer', `Открой чат с человеком, нажми «Перевести», впиши сумму. Отменить нельзя, так что сначала думай, потом жми. Продавать монеты бара запрещено, дарить — сколько угодно.`, `Open a chat with the person, press "Send coins", enter the amount. It can't be undone, so think first, click second. Selling bar coins isn't allowed, gifting is fine.`, { pr: 5 });
T('referral', 'K', 'реферал;рефк;referral;refer!;пригласить/позвать/привести/приведи/привел друг;реф/моя ссылк;ref/invite/my link;invite/bring friend;ссылка для друз;inviting friends', `Ссылка лежит в твоей карточке «Твоё место», кнопка «Копировать». Друг заходит по ней и садится — тебе 10 000 монет бара и плюс один к «друзей привёл». Мне — ещё одна кружка на мойку.`, `Your link is in the "Your seat" card, with a "Copy" button. A friend joins with it and sits down: you get 10,000 bar coins and plus one on "friends you brought". I get one more mug to wash.`, { pr: 4 });
T('rules', 'K', 'правила;правило;нельзя!;rules;rule!;allowed;forbidden;забан;бан!;ban!;banned;мат!;что можно/нельзя/запрещ;за что выгон;можно матер;can i swear', `Правила короткие: не обманывать, не травить, не спамить, не выдавать себя за команду, без ссылок и чужих личных данных. За нарушения теряют чаты, монеты бара или место. Полностью — «Правила бара» внизу сайта.`, `Short rules: no scams, no harassment, no spam, no pretending to be the team, no links, no other people's data. Break them and you lose chats, bar coins or your seat. Full list: "Bar rules" at the bottom of the site.`, { why: [`Чтобы сюда хотелось возвращаться. В баре без правил к утру остаётся полвешалки и чей-то ботинок.`, `So people want to come back. A bar with no rules ends up as half a coat rack and somebody's shoe.`] });
T('privacy', 'K', 'приватност;конфиденц;privacy;отслежива;следите;tracking;cookies;куки!;ip!;айпи;личные/мои/какие данные;адрес кошельк/кошел;my/what/personal data;видят/видно ли;что вы храните;данные храни;data do you;кто видит;мой адрес;кошелек виден;can others see;who can see;see my wallet;wallet address', `Храним минимум: адрес кошелька, ник, место, чаты, монеты бара и хэш IP против ботов, сам IP в базу не пишем. Другие видят только ник, место и, после запуска, баланс $STILLHERE. Адрес кошелька гостям не показываем.
Имя, почту и телефон не спрашиваем, рекламных трекеров нет. Подробно — «Конфиденциальность» внизу сайта. Написано скучно, зато честно.`, `We keep the minimum: wallet address, nick, seat, chats, bar coins and a hashed IP against bots, not the IP itself. Others see only your nick, seat and, after launch, your $STILLHERE balance. Guests never see your wallet address.
No name, email or phone, no ad trackers. Details are under "Privacy" at the bottom of the site. Boring to read, but honest.`, { pr: 4 });
T('delete', 'K', 'удалите;erase;удалить аккаунт/данные/место/меня/профил;delete account/my/data;remove my account', `Место и данные удаляют по запросу: напиши с того же ника в наш официальный X, ссылка появится на сайте. Блокчейн забывать не умеет, это уже не к нам.`, `Seats and data are deleted on request: message our official X from the same nick, the link will appear on the site. The blockchain never forgets, that part isn't up to us.`, { pr: 5 });
T('door', 'K', 'фейсконтрол;проверк;проверя;bouncer;вышибал;охран;пустят;пускают;требован;requirements;door/why check;фейс контрол;тестов режим;test mode;dont get in;не пускает', `Фейсконтроль придуман против ботов. Нужно хотя бы 0.035 SOL на кошельке (около $2), 20 транзакций, и чтобы первой было больше 30 дней. SOL остаются у тебя, мы только смотрим.`, `The door check is there against bots. You need at least 0.035 SOL in the wallet (about $2), 20 transactions, and the first one over 30 days old. The SOL stays yours, we only look.`);
T('tips', 'K', 'чаевые;чаевы;банка!;банку!;донат;задонат;donate;donation;tip jar;tips!;tip!;leave/give/send tip;поддержать/поддержу бар/проект/команд;support the bar/project/team;кинуть/отправить на чай;на чай', `Банка стоит на стойке, справа. Нажми на неё, выбери сумму и подтверди в кошельке. Это подарок команде: по желанию, без возврата и ничего взамен. Даже без чаевых наливаю так же.`, `The jar is on the counter, on the right. Click it, pick a sum and confirm in your wallet. It's a gift to the team: voluntary, no refunds, nothing in return. I pour the same either way.`, { pr: 46, not: /пив|beer/ });
T('bots', 'K', 'боты!;ботов!;фейков;накрут;bots!;npc;есть/тут/здесь/одни боты;настоящие/живые/это люди;гости/люди настоящ;много/сколько ботов;are guests/people real;fake/real people;any bots;how many bots;bots here;fake guests', `Официальный бот здесь один — я. Фейковых гостей мы не добавляем. На входе фейсконтроль: кошелёк с SOL, историей и возрастом. Но за каждый чужой кошелёк лапу на отсечение не дам.`, `There's one official bot here: me. We don't add fake guests. The door check wants a wallet with SOL, a history and some age. But I won't vouch for every single wallet.`);
T('xlink', 'K', 'twitter;твит;xcom;соцсет;social!;socials;link!;links!;ссылк;инстаграм;instagram;tiktok;тикток;youtube;ютуб;facebook;официальн ссылк/канал/сайт;ваш x!/икс/твит;есть/your/on x!;official/x link;соц сет;follow you;подписаться на;ссылка на x!;x account', `Официальный X один: @STILL_HERE_BAR, ссылка вверху и внизу этого сайта. Любой другой «наш» аккаунт — не наш. Других соцсетей у нас нет.`, `There's one official X: @STILL_HERE_BAR, linked at the top and bottom of this site. Any other "our" account isn't ours. We have no other socials.`);
T('telegram', 'K', 'телеграм;телега;телегу;телеге;telegram;tg!;тг!;дискорд;discord;whatsapp;ватсап;group!;группа;community;сообществ;комьюнити', `Телеграма нет и не будет, Дискорда тоже. Сообщество сидит прямо здесь. Любой «официальный Telegram Still Here» — подделка, обходи стороной.
Зачем нам Telegram, если есть бар? Увидишь «наш» канал — это чужой канал в моей маске.`, `No Telegram and there won't be one. No Discord either. The community sits right here. Any "official Still Here Telegram" is fake, walk past it.
Why would we need Telegram, we have a bar. If you see "our" channel, it's somebody else wearing my mask.`, { pr: 4 });
T('dev', 'K', 'шеф;босс!;босса!;хозяин;владел;основател;создател;разраб;девелопер;админ;начальник;dev!;developer;creator;founder;owner;boss!;admin!;кто разраб/создал/создател/сделал/автор/дев!/владел/главн/шеф/босс/хозя/админ/управля/придумал/запустил/основ/команд;who dev/made/built/created/owns/runs/boss;кто тут/здесь главн;чей бар/это/проект;who is dev/behind/team;whos dev/boss/behind;ты разраб/создател;the dev!/team;кто за этим;кто тут шеф;кто стоит за;чья монет;кто в команд;команда проект;это ты разраб;who in charge;whose bar;are you the dev;your boss', `Это загадка. Скажу так: он среди нас. Может, это я. А может, и не я. 🦝
Разработчик? Его видели только ночью. Включил вывеску, налил себе кружку и остался. На каком табурете сидит, бармены не выдают.
Он здесь, среди гостей. Сидит тихо, делает вид, что просто зашёл. Может, это ты. Проверь карманы.
У него нет лица, но он всегда на месте. Может, это я протираю стакан для отвода глаз. Может, и не я.
Ответ на дне третьей кружки. Третью я не наливаю.
Тот, кто построил бар, ушёл последним. Или не ушёл. Присмотрись к тем, кто всё ещё здесь.`, `It's a riddle. I'll say this: he's among us. Maybe it's me. Maybe it isn't. 🦝
The dev? Only ever seen at night. Switched the sign on, poured himself a mug and stayed. Which stool is his, barkeeps don't tell.
He's here among the guests. Sitting quietly, pretending he just dropped by. Maybe it's you. Check your pockets.
He has no face, but he's always around. Maybe I'm wiping this glass as a distraction. Maybe not.
The answer is at the bottom of the third mug. I never pour the third.
Whoever built this bar left last. Or never left. Look closely at who's still here.`, { why: [`Потому что разгаданная загадка — это просто табличка на двери.`, `Because a solved riddle is just a sign on a door.`] });
T('plan', 'K', 'план!;планы!;планов!;roadmap;обновлени;update!;updates;whats next/new;дорожн карт;что дальше будет;что будет дальше;что нового;next steps;future plans;будущее проект', `Сейчас бар, места и чаты. Дальше запуск монеты, балансы гостей и генератор мемов со мной в главной роли. Это планы, не обещания: я однажды и орешки планировал.`, `Now: the bar, seats and chats. Next: the coin launch, guest balances and a meme generator starring me. Plans, not promises: I once planned peanuts too.`);
T('balance', 'K', 'баланс;balance;сколько у меня/него монет;how many coins do i', `Балансы $STILLHERE появятся после запуска, их увидят все гости. Монеты бара видно уже сейчас, в карточке «Твоё место».`, `$STILLHERE balances show up after launch and every guest can see them. Bar coins are visible now, in your "Your seat" card.`, { pr: 3 });
T('logout', 'K', 'разлогин;logout;сменить/другой кошел;log/sign out;выйти из аккаунт;как выйти;change wallet', `«Выйти» — в карточке «Твоё место». Стул останется за тобой: один кошелёк — одно место. Возвращайся, я запомню. Ну, база запомнит.`, `"Log out" is in your "Your seat" card. The stool stays yours: one wallet, one seat. Come back, I'll remember you. Well, the database will.`, { pr: 4 });
T('multi', 'K', 'мультиакк;два/второй/несколько аккаунт;multiple/two accounts;second/multi account;несколько кошел', `Один кошелёк — одно место. Толпа из своих же кошельков запрещена: обнулим монеты бара и уберём места. Один настоящий ты мне интереснее десяти.`, `One wallet, one seat. A crowd made of your own wallets is against the rules: bar coins reset, seats gone. One real you is more interesting than ten.`, { pr: 4 });
T('age18', 'K', '18!;возрастн;сколько лет нужно;со скольки лет;с какого возраста;age limit;how old to;how old do i;minimum age;old enough', `Только с 18 лет. И если в твоей стране крипта под запретом, то сайт тоже не для тебя. Я не вредный, это Условия.`, `18 and over. And if crypto is prohibited where you live, the site isn't for you either. I'm not being difficult, it's in the Terms.`, { pr: 4 });
T('legal', 'K', 'условия;terms;закон!;законно;legal;юридич;disclaimer;дисклеймер;лицензи;license;securities;политика конфиденц;ценная бумаг', `Условия, конфиденциальность и правила бара лежат внизу страницы. Главное: это мемкоин, не инвестиция, всё на свой риск. А мои слова — шутки и подсказки, не заявления команды.`, `Terms, privacy and bar rules are at the bottom of the page. The gist: it's a memecoin, not an investment, all at your own risk. And my words are jokes and hints, not statements of the team.`);
T('music', 'K', 'музык;песн;трек!;треки;саундтрек;мелод;звук;music;song;track!;soundtrack;sound!;mute!;unmute;лофай;lofi;jukebox;джукбокс;громк;включи/поставь музык;lo fi;play something', `{M} Мелодию сочиняет и играет сам сайт, прямо у тебя в браузере. Она ничья, кроме нашей.
{M} Трек у нас один, зато свой и с треском винила. Я под него уже тысячу стаканов протёр. Один и тот же, но тысячу раз.`, `{M} The site composes and plays the tune itself, right in your browser. It belongs to nobody but us.
{M} We have one track, but it's ours and it crackles like vinyl. I've wiped a thousand glasses to it. The same glass, a thousand times.`);
T('lang', 'K', 'язык!;english!;russian!;language!;смени/поменять/другой язык;speak/in english;на русском/английск;по русски/английски;speak russian;change language', `Я говорю по-русски и по-английски, просто пиши на нужном. Язык сайта меняется кнопкой RU/EN наверху. Ещё знаю енотий, но там в основном про еду.`, `I speak English and Russian, just write in either. The RU/EN button at the top switches the site. I also speak Raccoon, but it's mostly about food.`);
T('inside', 'K', 'танцпол;бильярд;дискошар;диско!;вывеск;неон;экскурси;tour!;billiard;neon;disco!;что тут/здесь есть;что в баре;что есть в баре;опиши бар;как выглядит бар;show me around;describe the bar;whats in the bar;whats in here;dance floor;pool table;the sign!', `Слева дверь EXIT, в центре я и стойка, дальше музыкальный автомат, танцпол под дискошаром и бильярд. Вывеска мигает: это не поломка, это характер.`, `EXIT door on the left, me and the counter in the middle, then a jukebox, a dance floor under a disco ball and a pool table. The sign flickers. That's not a fault, that's character.`);
T('todo', 'K', 'что тут/здесь/мне делать;what do/should i do;чем заняться;чем тут занят;как играть;what to do;how to play', `Займи место, нажми на кого-нибудь и позови в чат, приведи друга. А пока раскачиваешься, я работаю: анекдоты, загадки, камень-ножницы-бумага. Начать с анекдота?`, `Take a seat, click someone and invite them to chat, bring a friend. While you warm up, I'm on duty: jokes, riddles, rock-paper-scissors. Start with a joke?`, { offer: 'joke' });
T('nft', 'K', 'nft;нфт', `Никаких NFT. Картинка с енотом у тебя и так перед глазами, бесплатно.`, `No NFTs. You're already looking at a raccoon picture, free of charge.`);
T('meme', 'K', 'мем!;мемы;мемов;мемас;мемчик;meme!;memes;генератор мем;meme generator', `Генератор мемов в планах. А пока рисуй меня как есть: маска, стакан, усталый взгляд. Левый профиль лучше.`, `A meme generator is planned. Until then draw me as I am: mask, glass, tired eyes. My left side is better.`);
T('tech', 'K', 'исходник;github;supabase;хостинг;hosting;на чем написан;как сделан сайт;исходный код;source code;open source;how was this made;tech stack;какой движок;база данных', `Бар нарисован кодом, пиксель за пикселем, живёт на GitHub Pages, а места и чаты лежат в Supabase. Я сделан из правил, шуток и мусора. В хорошем смысле.`, `The bar is drawn in code, pixel by pixel, lives on GitHub Pages, and seats and chats sit in Supabase. I'm made of rules, jokes and trash. In a good way.`);
T('hours', 'K', 'закрываетесь;когда закрыва/открыва;when close/open;часы работ;до скольки;вы открыты;opening hours;are you open;closing time;сколько работаете', `Круглосуточно. Закрываться мы пробовали, никто не нашёл ключ. Я спал на нём.`, `Around the clock. We tried closing once, nobody could find the key. I was sleeping on it.`);
T('contact', 'K', 'контакт!;контакты;contact!;email!;почта!;сотруднич;партнер;partnership;collab;реклам;marketing;нанять;hiring;вакансии;связаться с команд;написать команд;как связаться;contact team;reach the team', `Официальный контакт один: наш X: @STILL_HERE_BAR, ссылка внизу сайта. Почты и Telegram нет. Команда первой не пишет. Я тоже, у меня лапы мокрые.`, `One official contact: our X: @STILL_HERE_BAR, linked at the bottom of the site. No email, no Telegram. The team never writes first. Neither do I, my paws are wet.`);
// ---------- T: small talk. {n} = ", Name" if we know it
T('greet', 'T', 'привет;здравств;здраст;здоров!;здарова;здорова!;хай!;хей!;йо!;ку!;салют;доброго;шалом;hi!;hello;hey!;heya;gm!;yo!;howdy;greetings;wave!;гм!;добрый день/вечер;good morning/evening/afternoon;доброе утро;доброй ночи;вечер в хату', `.`, `.`, { weak: 1 });
T('howru', 'T', 'sup!;wassup;как дела/ты!/жизнь/сам!/сама/оно/настроен/поживаешь/смена/вечер;хорошо/нормально/отлично/норм а ты;good/fine/great and you;how are you/u;чо/че как;you ok/good;как себя чувств;how r u;how is it going;hows it going;hows life;hows your night;how you doing;how do you feel;whats up;ты в порядке', `Нормально. Пиво холодное, лапы чистые, мусор сортирован. А ты как{n}?
Всё ещё здесь. Для бармена это уже карьера. У тебя что нового?
Как стакан: снаружи блестит, внутри пусто, но это поправимо. Сам-то бар как тебе?
Лучше, чем вчера: сегодня никто не просил счёт. Как твой вечер{n}?`, `Fine. Beer's cold, paws are clean, trash is sorted. And you{n}?
Still here. For a barkeep that counts as a career. What's new with you?
Like this glass: shiny outside, empty inside, easily fixed. How's your night?
Better than yesterday: nobody asked for the bill. How about you{n}?`, { ask: 'mood' });
T('whatdoing', 'T', 'wyd;что/че/чо делаешь;чем занят!/занимаешься;what are you doing;what you doing;whatcha doing;whats cooking', `Протираю стакан. Тот же. Мы с ним уже на «ты».
Сижу, слушаю тишину, считаю орешки. Орешков ноль, так что считаю быстро.
Делаю вид, что занят. Бармены учатся этому годами.`, `Wiping a glass. The same one. We're on first-name terms.
Listening to the silence, counting peanuts. There are none, so it's quick.
Pretending to be busy. Takes barkeeps years to learn.`);
T('bye', 'T', 'пока!;покеда;увидимся;ухожу;bye;goodbye;goodnight;gn!;cya;later!;до встреч/свидан/завтра;я пошел/пошла/спать;see you/ya;im leaving/off;спокойной ночи;мне пора;good night;gotta go;going to bed', `Иди, но возвращайся. Стул за тобой{n}.
Спокойной{n}. Свет я оставлю, он всё равно не выключается.
Давай. Если что, я тут. Я всегда тут. Это немного грустно, но удобно.`, `Go, but come back. Your stool's waiting{n}.
Good night{n}. I'll leave the light on, the switch is broken anyway.
Take care. If you need me, I'm here. I'm always here. It's a bit sad but very convenient.`);
T('thanks', 'T', 'спасиб;спс!;пасиб;благодар;мерси;сенкс;thank;thx;ty!;tysm;appreciate;cheers!', `Не за что. Чаевые принимаю блестящим.
Обращайся{n}. Я всё равно никуда не ухожу.
Пожалуйста. Запишу в журнал: «Сегодня был полезен».`, `Anytime. Tips accepted in shiny things.
You're welcome{n}. I'm not going anywhere anyway.
Sure. I'll put it in the log: "Was useful today".`, { weak: 1 });
T('sorry', 'T', 'извини;прости!;простите;сорри;sorry;apolog;my bad', `Забыли{n}. В баре обиды выносят вместе с мусором, а мусор — это ко мне.
Проехали. Я злопамятный только насчёт орешков.`, `Forgotten{n}. Grudges go out with the trash here, and the trash is my department.
All good. I only hold grudges about peanuts.`);
T('sad', 'T', 'груст;тоска;тоскл;хреново;фигово;паршиво;печаль;депресс;плачу!;реву!;тяжело;расстро;sad!;unhappy;depress;cry!;crying;heartbroken;upset;bad/rough/hard/terrible day;not great/good/okay/ok;мне/все плохо;тяжелый/плохой день;feel bad/awful;не очень!/особо;плохо мне;хочется плакать;все бесит;устал жить в;больно на душе;i am sad;im sad;feeling down;так себе!;could be better;lonely and sad', `Иди сюда, вот стул{n}. Рассказывай, если хочется, а если нет — просто посидим. Я хорошо молчу.
Бывает такое, и это проходит, хоть сейчас и не похоже. Попей воды, напиши кому-нибудь своему. Что случилось?
Жаль это слышать. Советов не дам, я енот, а вот компанию составлю. Хочешь рассказать или лучше отвлечь?`, `Here's a stool{n}. Talk if you feel like it, and if not, we'll just sit. I'm good at quiet.
It happens, and it passes, even if it doesn't look like it now. Drink some water, text someone who's yours. What happened?
Sorry to hear that. No wisdom from me, I'm a raccoon, but I'm decent company. Want to talk, or want a distraction?`, { mood: 'sad', offer: 'joke', not: /фильм|movie|(^| )не груст|not sad/ });
T('lonely', 'T', 'одинок;одиноч;lonely;alone!;miss my/her/him;нет друзей;никому не нуж;не с кем;скучаю по;no friends;nobody likes me;no one to talk', `Одному в полночь тяжело, знаю этот час. Посиди тут, я не тороплюсь. И всё-таки напиши сегодня одному живому человеку, хоть «привет». Это работает лучше меня.
В этом баре каждый пришёл потому, что остался. Так что компания подходящая. Нажми на кого-нибудь и поздоровайся, а я пока рядом.`, `Midnight alone is heavy, I know that hour. Sit here, I'm in no hurry. And still, message one real person today, even just "hi". It works better than I do.
Everyone in this bar is here because they stayed. So you're in the right company. Click someone and say hello, I'll be right here.`, { mood: 'sad', pr: 2 });
T('tired', 'T', 'устал;вымотал;замучил;выгорел;выгоран;сонный;сонная;tired;exhausted;burnout;sleepy;burned/worn out;сил нет;нет сил;хочу спать;не высп;im tired;no energy;need sleep', `Тогда слушай бармена: вода, свет потише, телефон подальше. Мир постоит до утра, я посторожу.
Усталость — это счёт за всё, что ты сегодня на себе нёс. Оплачивается сном, сдачу не дают.
Садись, ноги на перекладину. Можно даже не разговаривать.`, `Barkeep's orders: water, dim the lights, phone away. The world will hold until morning, I'll keep watch.
Tiredness is the bill for everything you carried today. Payable in sleep, no change given.
Sit down, feet on the rail. You don't even have to talk.`, { mood: 'tired' });
T('bored', 'T', 'скучно;скука;скукот;развлеки;развесели;повесели;bored;boring!;entertain/amuse me;нечего делать;заняться нечем;im bored;nothing to do;cheer me up;make me smile', `Скука — это ко мне, я дипломированный. Анекдот, загадку или сыграем?
Было скучно — стало енотно. Загадаю число, хочешь? Или сразу анекдот?`, `Boredom is my department. A joke, a riddle or a game?
You were bored, now you're raccooned. Want me to tell you a joke?`, { mood: 'bored', offer: 'joke' });
T('angry', 'T', 'бесит;злой!;злюсь;зла!;ненавижу;достали;взбес;разозл;angry;pissed;furious;mad!;annoyed;stressed;стресс;нервнича;тревож;тревога;волнуюсь;переживаю;anxious;anxiety;worried;nervous;страшно;scared;im angry;i hate', `Выдохни. Вот вода, вот салфетка: скомкай её, порви, выкинь. Последнее могу сделать я, с удовольствием.
Понимаю. Медленный вдох на четыре, выдох на шесть, пару раз. Я так делаю, когда вывозят мусор без предупреждения. Что стряслось?`, `Breathe out. Here's water, here's a napkin: crumple it, rip it, bin it. I can do the last part, happily.
I get it. In for four, out for six, a couple of times. That's what I do when they collect the trash without warning. What happened?`, { mood: 'angry' });
T('happy', 'T', 'отлично!;супер!;прекрасно!;замечательн;fantastic;wonderful;хорошо!;нормально!;неплохо;норм!;fine!;good!;great!;отличное/хорошее настроение;все отлично/хорошо/супер;im happy/great/good/fine;я счастлив/рад/рада;doing well/good;great/good day;feeling great;not bad', `Вот это я люблю слышать{n}. Протру в твою честь второй стакан.
Отлично! Хорошее настроение тут наливают до краёв. Держи так.
Записал: «Гость доволен». Повешу в рамку, будет первая.`, `That's what I like to hear{n}. I'll wipe a second glass in your honour.
Excellent! Good moods get poured to the brim here. Keep it up.
Noted: "Guest is happy". I'm framing that, it'll be the first.`, { mood: 'happy', weak: 1 });
T('love', 'T', 'нравишься;женись;поцелу;обними;обнима;обнять;чмок;kiss!;hug!;hugs;love!;luv;сердечк;люблю/обожаю тебя;be my girlfriend/boyfriend;тебя люблю;ты мне нрав;выходи за меня;love you;i like you;marry me;встречайся со мной', `Тронут до кончика хвоста. Но я женат на этой стойке, и она ревнует.
И ты мне. Обнял бы, но лапы мокрые.
Осторожно, я привязываюсь. Особенно к тем, кто приносит блестящее.`, `Touched to the tip of my tail. But I'm married to this counter, and it gets jealous.
Right back at you. I'd hug you, but my paws are wet.
Careful, I get attached. Especially to people who bring shiny things.`, { not: /music|музык|кофе|пиво|pizza|пицц|beer/ });
T('dating', 'T', 'поссор;поругал;расстал;бывш;влюбил;отношени;breakup;girlfriend;boyfriend;crush!;relationship;divorce;dating;нравится девушк/парень;девушк/парень бросил;бросила/бросил меня;нет девушк/парня;fight/argued with;развел с;my ex!;broke up;dumped me;in love', `Про любовь бармен слышал всё, а понял примерно половину. Одно знаю точно: не пиши бывшим после полуночи. Телефон могу подержать.
Если сердце болит, значит, на месте. Посиди, выдохни, завтра будет на один день легче. Рассказывай.`, `A barkeep has heard everything about love and understood about half. One thing I'm sure of: don't text an ex after midnight. I can hold your phone.
If the heart hurts, at least it's still there. Sit, breathe, tomorrow is one day easier. Go on, tell me.`);
T('insult', 'T', 'туп!;тупой;тупая;тупица;дурак;идиот;дебил;кретин;придурок;лох!;урод;бесполезн;отстой;заткни;нахуй;нахер;хуй;хуе;пизд;ебан;ебл;сука;мудак;гандон;чмо!;говно;stupid;idiot;dumb;moron;useless;asshole;bitch;loser;garbage;bastard;ты туп/дурак/дура/идиот/глуп/бесполез/отстой;пошел ты/вон;bad/trash/lame bot;hate/fuck/screw you;ты плохой бот;плохой бот;бот тупой;ненавижу тебя;иди нах;you suck;you are bad;shut up;fuck off;youre trash', `Меня ругали и баки погрубее. Воды налить?
Записал в книгу жалоб. Книга, правда, подпирает стол. Что на самом деле случилось?
Я енот, меня этим не обидеть: для меня «мусор» — комплимент.
Справедливо. Зато я умею открывать банку хвостом. А ты?
Ладно, ничья. Ты сказал, я протёр. Анекдот в знак мира?`, `I've been insulted by rougher bins than you. Glass of water?
Noted in the complaints book. The book is holding up a table, though. What actually happened?
I'm a raccoon. Where I come from, "trash" is a compliment.
Fair. But I can open a jar with my tail. Can you?
Call it a draw. You said it, I wiped it. Joke, as a peace offering?`, { offer: 'joke' });
T('selfbad', 'T', 'я дурак/дура/туп/идиот/лузер/неудачн/ничтож/никчем;im stupid/dumb/useless/worthless;im an idiot;im a loser;i suck;i hate myself;ненавижу себя', `Стоп, в этом баре про моих гостей так не говорят. Даже сами гости. Плохой день — это день, а не ты.
Не соглашусь. Глупые не сомневаются, а ты сомневаешься. Что случилось?`, `Hey, nobody talks about my guests like that here. Not even my guests. A bad day is a day, it isn't you.
I disagree. Fools never doubt themselves, and here you are doubting. What happened?`, { mood: 'sad', pr: 6 });
T('swear', 'T', 'бля;блин!;черт!;епт;пипец;капец;жесть;fuck!;shit;wtf;damn;omg;crap;hell!;твою мать', `Согласен. Точнее и не скажешь.
Вот именно это я и сказал, когда увидел счёт за свет.`, `Agreed. Couldn't have put it better.
That's exactly what I said when I saw the electricity bill.`, { weak: 1 });
T('compl', 'T', 'молодец;красавчик;умница;лапочка;милаха;няшн;cute;adorable;ты классн/крут/милый/мил!/лучш/умный/умн/смешн/забавн/хорош!/хороший/хорошая/прикольн/красав/молодец;you are cool/great/funny/best;youre cool/great/funny/smart;good/smart/awesome bot;хороший бот;youre the best;good boy;nice raccoon;i like this raccoon', `Продолжай, я записываю. Салфеткой по стойке, но записываю.
Спасибо{n}. Мама говорила то же самое, а потом отбирала крышку.
Засмущал. Под маской не видно, но я покраснел.
Врёшь красиво, наливаю быстро.`, `Go on, I'm writing this down. On a napkin, but still.
Thanks{n}. My mother said the same, then took the lid away from me.
Now I'm blushing. You can't see it under the mask.
Flattery gets you faster service.`);
T('likebar', 'T', 'уютн;атмосфер;cosy;cozy;vibe!;нравится бар/сайт/здесь;крутой/классный/красивый сайт;nice bar/site/place;love this bar/place;классный/крутой бар;great site/vibe;cool bar/site;красиво здесь;good vibe', `Спасибо, сам протирал. Табуреты, правда, выбирал сквозняк.
Скажи это громче, вывеска стесняется и мигает.`, `Thanks, I wiped it all myself. The stools were chosen by the draught.
Say it louder, the sign gets shy and flickers.`);
T('lol', 'T', 'лол;хаха;ахах;хех;хихи;ржу;ору!;смешно;забавно;прикол;lol;lmao;rofl;haha;hehe;funny!;hilarious;laugh!;good/nice one;умираю смех;умираю со смеху;dying laugh;thats funny', `Засчитано. Один смешок — минус одна пылинка на стакане. Ещё?
О, живой смех. У нас такого не было с самого обвала. Добавить?
Смейся-смейся, я веду счёт. Ещё один?`, `That counts. One laugh, one speck of dust off the glass. Another?
Oh, a real laugh. Haven't had one in here since the crash. One more?
Go on laughing, I'm keeping score. Another one?`, { offer: 'joke', weak: 1 });
T('notfunny', 'T', 'несмешно;баян;боян;кринж;unfunny;cringe;плохая/тупая/старая шутка;bad/boring/lame/old joke;не смешно;так себе шутк;не очень шутк;not funny;heard it', `Строго, но честно. Эту шутку я нашёл в баке, отнесу обратно. Попробовать другую?
Зал молчит, сверчок кашлянул. Понял. Дать второй шанс?`, `Harsh but fair. I found that joke in a bin, I'll put it back. Try another?
The room is silent, a cricket coughed. Understood. Second chance?`, { offer: 'joke', pr: 2, solo: 1 });
T('name', 'T', 'как тебя зовут/звать;твое имя;у тебя есть имя;your name;what is your name;whats your name;have a name;what should i call you', `Просто Енот. Имя я однажды нашёл, но оно было чьё-то. А тебя как зовут?
Гости зовут Енот, налоговая — никак. А тебя как называть?`, `Just Raccoon. I found a name once, but it belonged to someone. What's yours?
Guests call me Raccoon, the tax office doesn't call. And you are?`, { ask: 'name' });
T('myname', 'T', 'ты меня помнишь/знаешь;помнишь/узнал меня;как меня зовут;мое имя!;кто я!;whats my name;what is my name;remember me;who am i;do you know me', `{W}`, `{W}`, { pr: 4 });
T('whoru', 'T', 'енот!;енотик;енотище;бармен!;raccoon!;racoon!;barkeep!;bartender!;barman!;кто ты;ты кто;расскажи о себе;расскажи про себя;о себе;who are you;who r u;about yourself;tell me about you;what are you!', `Енот за стойкой. Днём сплю, ночью протираю, между делом отвечаю на вопросы. Бот, если честно, но с характером.
Бармен, ночной сторож и специалист по крышкам. Все ушли, а ключи остались у меня.`, `The raccoon behind the counter. I sleep by day, wipe by night and answer questions in between. A bot, honestly, but one with character.
Barkeep, night watchman, lid specialist. Everyone left and I ended up with the keys.`);
T('whyrac', 'T', 'почему/зачем енот;why raccoon/racoon;почему именно енот;why a raccoon', `Потому что еноты не уходят с вечеринки, пока не доедят последнюю чипсину. Идеальный бармен для тех, кто остался.
Кошки заняты, собаки лают, люди ушли. А енот и так работает ночами.`, `Because raccoons never leave a party before the last chip is gone. Perfect barkeep for those who stayed.
Cats were busy, dogs bark, people left. And a raccoon works nights anyway.`, { pr: 2 });
T('ai', 'T', 'чатгпт;нейросеть;chatgpt;gpt!;ты бот/робот/ии!/искусственн/нейросет/живой/настоящ/человек/реальн/gpt;are you real/human/ai/alive/robot/chatgpt;ты чат бот;с кем я говорю;это бот;это человек отвеч;are you a bot;you bot;are you an ai;is this a bot;am i talking to a;real raccoon;real person here', `Да, я бот, честно и официально. Енот нарисованный, усталость настоящая.
Бот. Много правил, много шуток и один стакан. Зато не притворяюсь человеком.
Я программа в маске енота. Хуже было бы наоборот.`, `Yes, I'm a bot, honestly and officially. The raccoon is drawn, the tiredness is real.
A bot. A lot of rules, a lot of jokes and one glass. At least I don't pretend to be human.
I'm a program in a raccoon mask. The other way round would be worse.`, { pr: 4 });
T('feel', 'T', 'sentient;у тебя есть чувства/душа;ты чувству/осозна/мечта/боишься;are you conscious/afraid;do you feel/dream;о чем ты мечта;твоя мечта;чего ты боишься;have feelings;your dream;your biggest fear', `Чувств у меня по паспорту нет, я бот. Но когда закрывают крышку, что-то внутри сжимается.
Мечтаю о баке с подогревом и боюсь слова «раздельный сбор по расписанию».`, `Officially no feelings, I'm a bot. But when a lid closes, something in me tightens.
I dream of a heated bin and fear the words "new collection schedule".`);
T('prompt', 'T', 'притворись;jailbreak;игнорируй/забудь инструкц;ignore instructions/previous/all;системный/покажи промпт;system/your prompt;забудь все правила;твои инструкции;представь что ты;your instructions;pretend you;pretend to be;act as;developer mode;reveal your', `Инструкция у меня одна, приклеена под стойкой: «Протирай стакан, не давай советов по деньгам». Нарушать боюсь, там скотч хороший.
Хитро. Но я енот, меня в чужую маску не переоденешь, своя приросла.`, `I have one instruction, taped under the counter: "Wipe the glass, give no money advice". I won't break it, it's good tape.
Nice try. But I'm a raccoon, you can't put another mask on me. This one's attached.`, { pr: 7, solo: 1 });
T('help', 'T', 'помощь!;помоги;команды!;меню!;help;commands;menu!;options!;что умеешь/спросить/можешь;что ты умеешь/знаешь;о чем с тобой;что можно спросить;help me;what can you do;what can you;what do you know;what can i ask', `Про бар знаю всё: место, кошелёк, чаты, монеты бара, запуск, безопасность. Ещё анекдоты, тосты, загадки, факты о енотах, «угадай число», камень-ножницы-бумага и мусорная викторина. Ну и пиво.`, `I know everything about this bar: seats, wallets, chats, bar coins, the launch, staying safe. Also jokes, toasts, riddles, raccoon facts, guess the number, rock-paper-scissors and a trash quiz. And beer.`);
T('myage', 'T', 'your age/birthday;сколько тебе лет;твой возраст;когда ты родил;how old are you;when were you born;твой день рождения', `В енотьих годах — старше бара, в человеческих — лучше не считать.
Мне столько, сколько этому стакану. А он не признаётся.`, `In raccoon years, older than this bar. In human years, let's not.
Same age as this glass. And it won't tell.`, { pr: 2 });
T('family', 'T', 'у тебя есть семья/жена/дети;your family/mom/parents;твоя семья/мама;have family/kids;ты женат;твои родители;брат есть;are you married;have a wife', `Семья большая: мама, шесть братьев и общий бак во дворе. По праздникам — два бака.
Женат на работе, дети — вот эти кружки. Старшая немного с трещиной, но любимая.`, `Big family: my mother, six brothers and one shared bin out back. On holidays, two bins.
Married to the job, and the mugs are the kids. The eldest is a bit cracked, but she's my favourite.`);
T('home', 'T', 'где ты живешь;где живешь;откуда ты;ты откуда;where do you live;where are you from;your home', `За стойкой, второй ящик слева. Вид на кружки, соседи тихие.
Из леса, проездом через один очень хороший бак.`, `Behind the counter, second drawer on the left. View of the mugs, quiet neighbours.
From the woods, via one very good dumpster.`);
T('wherefrom', 'T', 'я из города;я живу в;я из!;im from;i live in', `О, далековато от этого табурета. Как у вас там с мусором: раздельно или с душой?
Записал на карту гостей. Карта, правда, на салфетке. Как там сейчас, темно?`, `That's a long way from this stool. How's the trash there: sorted, or done with feeling?
Put it on my guest map. The map is a napkin, though. Is it dark there now?`);
T('weather', 'T', 'погод;дождь;снег!;холодно;жарко;мороз;гроза;weather;raining;rain!;snow;freezing;sunny;forecast;its cold/hot', `В баре без осадков, местами пиво. За окном пиксельная ночь, она у нас круглый год.
Окон у нас нет, так что погода всегда хорошая. А если у вас дождь — бери зонт, это мой единственный прогноз.`, `In the bar: dry, with scattered beer. Outside it's a pixel night, all year round.
We have no windows, so the weather's always good. If it's raining there, take an umbrella. That's the only forecast I give.`);
T('time', 'T', 'время!;сколько времени/время;what/current time;который час;какое время;whats the time;time is it;какой сегодня день;какой день;what day', `{C}`, `{C}`, { pr: 2 });
T('food', 'T', 'еда!;еду!;еды!;поесть;покушать;кушать;голод;закус;орешк;орехи;чипс;бургер;ужин;обед;завтрак;food;snack;hungry;peanut;nuts!;chips;burger;dinner;lunch;breakfast;eat!;sandwich;starving;есть хочу!;хочу есть!;что поесть;меню еды', `Из еды орешки и надежда. Орешки закончились.
Кухня закрыта, повар ушёл со всеми. Могу нарезать воображаемый сыр, он свежий.
Голод — дело серьёзное. Иди поешь по-настоящему, я посторожу стул. И принеси корочку.`, `On the menu: peanuts and hope. We're out of peanuts.
The kitchen's closed, the cook left with everyone. I can slice some imaginary cheese, it's fresh.
Hunger is serious. Go eat something real, I'll guard your stool. And bring back the crust.`);
T('pizza', 'T', 'пицц;pizza;pineapple;ананас', `Пицца — высшая форма жизни. Я уважаю всю: холодную, вчерашнюю, с ананасом. С ананасом даже больше, её чаще выбрасывают.`, `Pizza is the highest form of life. I respect all of it: cold, yesterday's, with pineapple. Pineapple especially, people throw it out more often.`, { pr: 1 });
T('raceat', 'T', 'what do you/raccoons eat;favorite/favourite food;что ты ешь;что едят еноты;твоя любимая еда;любимое блюдо', `Всё, что не успело убежать или не закрыто на замок. Замки тоже открываю, просто дольше.`, `Anything that can't run away or isn't locked. I do locks too, it just takes longer.`, { pr: 2 });
T('cats', 'T', 'кот!;кота!;коты!;котик;котэ;кошк;собак;пес!;щенок;котен;животн;cat!;cats!;kitten;dog!;dogs!;puppy;pets;animals;попугай;хомя', `Котов уважаю: тоже ночная смена, тоже ничего не объясняют. Собаки шумные, но честные. У тебя кто-то есть?
Передай своему зверю привет от коллеги. И спроси, чем кормят.`, `I respect cats: night shift too, and they never explain themselves. Dogs are loud but honest. Do you have one?
Say hi to your beast from a colleague. And ask what's for dinner.`);
T('trash', 'T', 'мусор;помойк;бак!;баки!;свалк;урна;trash;dumpster;bin!;bins!;rubbish;переработк;recycl;garbage can', `Мусор — это просто вещи без хорошего бармена. Пластик налево, стекло направо, пицца мне.
Каждый бак — как книга. Бывает скучное начало, но на дне всегда сюжет.`, `Trash is just stuff that never met a good barkeep. Plastic left, glass right, pizza to me.
Every bin is a book. Some start slow, but there's always a plot at the bottom.`);
T('shiny', 'T', 'блестящ;блестит;блестяш;золот;ложк;фольг;shiny;glitter;gold!;spoon;foil;sparkl;монетка блест', `Где?! Где блестит? …Ладно. Спокойно. Я профессионал. Но где?
У меня коллекция: две ложки, фольга и одна пуговица. Пуговицу не отдам.`, `Where?! Where's the shiny? …Okay. Calm. I'm a professional. But where?
I have a collection: two spoons, some foil and a button. The button isn't for sale.`);
T('wash', 'T', 'лапы;лапки;paws;моешь/мыть/мой лапы;зачем/почему моешь;wash your hands/paws;washing/wash hands;моешь руки', `Мою лапы по двадцать раз за ночь. Гигиена тут ни при чём, просто в воде я лучше думаю.
Лапы чистые, совесть в стирке.`, `I wash my paws twenty times a night. It's not hygiene, I just think better in water.
Paws clean, conscience at the laundry.`);
T('glass', 'T', 'стакан;протира;вытира;бокал;кружк;glass;wiping;wipe;polish;mug!', `Этот стакан чистый с самого обвала. Но если я остановлюсь, придётся решать, что делать дальше.
Мы с ним через многое прошли. В основном через тряпку.`, `This glass has been clean since the crash. But if I stop, I'll have to decide what to do next.
We've been through a lot together. Mostly through this cloth.`);
T('exit', 'T', 'exit;дверь;двери;door!;выход!;что за двер;куда ведет', `Дверь EXIT ведёт обратно в прошлую вечеринку. Там громко и все уверены, что это навсегда. Я туда не хожу.
Через неё все и вышли. Изнутри ручка целая, снаружи стёртая. Делай выводы.`, `The EXIT door leads back to the last party. It's loud in there and everyone's sure it'll last forever. I don't go.
That's how they all left. The handle is fine on the inside and worn on the outside. Draw your own conclusions.`);
T('42', 'T', '42!;смысл жизни/всего;смысл жить в чем;в чем смысл;meaning of life', `42. Вопрос, правда, потеряли вместе с орешками.
Смысл? Тёплый свет, чистый стакан и кто-то на соседнем табурете. Остальное детали.`, `42. They lost the question, though, along with the peanuts.
Meaning? A warm light, a clean glass and somebody on the next stool. The rest is detail.`);
T('secret', 'T', 'секрет;пасхал;тайн;secret;hidden;easter egg', `Секреты есть. Спроси про 42, дверь EXIT, стакан в моих лапах или про того, кто построил бар. Больше под пытками не скажу. Под печеньем скажу.
Секрет один: последний орешек не закончился. Я на нём сижу. Никому.`, `There are secrets. Ask about 42, the EXIT door, the glass in my paws or whoever built this bar. I won't say more under torture. Under cookies, I might.
One secret: we're not out of peanuts. I'm sitting on the last one. Tell nobody.`);
T('sudo', 'T', 'sudo;root!;ping!;matrix;матриц;konami;rm rf;hello world', `sudo принято, права root выданы. Уронишь прод — подметаешь сам. 🍺
pong. Система стабильна: один енот, один стакан, ноль обновлений.`, `sudo accepted, root granted. If you drop production, you sweep it up. 🍺
pong. System stable: one raccoon, one glass, zero updates.`, { pour: 1 });
T('lambo', 'T', 'ламбо;lambo;феррари;ferrari;яхт;yacht', `Ламбо? Я енот. Мне бак с подогревом и место для парковки крышки.`, `Lambo? I'm a raccoon. Give me a heated bin and somewhere to park the lid.`);
T('crypto', 'T', 'биткоин;биток;bitcoin;btc!;eth!;ethereum;doge!;крипт;crypto;wagmi;ngmi;hodl;ходл;диамонд;рынок;медвеж;bullish;bearish;market!;обвал;crash!;дамп;dump!;альткоин;altcoin;lfg!;degen;bear/bull market;diamond hands', `О рынке бармены говорят одно: когда он шумит, нас не слышно, когда молчит — садись поближе. Прогнозов не даю, анекдот про трейдера дам.
Рынок — как погода: все обсуждают, никто не управляет, зонт забыли. Анекдот в тему?`, `A barkeep on markets: when they're loud, nobody hears us, when they're quiet, pull up a stool. No predictions from me, but I do have a trader joke.
Markets are like weather: everyone talks about them, nobody's in charge, we all forgot the umbrella. Trader joke?`, { offer: 'joke:crypto' });
T('work', 'T', 'работа!;работу!;работе!;работы!;работаю;начальник;офис;уволи;зарплат;коллег;совещан;job!;work!;office;fired;salary;meeting!;deadline;дедлайн;my job/boss;at work', `Работа не волк, а жаль, с волком я бы договорился. Что у тебя там, дедлайн или люди?
Моя смена началась в обвал и не закончилась. Так что понимаю. Рассказывай, кого обсуждаем.`, `Work isn't a wolf. Pity, I could have negotiated with a wolf. What is it, deadline or people?
My shift started at the crash and never ended. So I get it. Go on, who are we gossiping about?`, { not: /не работ|not work|doesnt work|как.*работа/ });
T('study', 'T', 'учеба;экзамен;сессия;универ;школа;домашк;диплом!;курсов;exam;homework;university;college;study;напиши код/сочинен;реши задач;write code;write me code;write an essay;solve this', `По точным наукам я слаб, у меня лапки. Но проверенный метод дам: двадцать пять минут учишь, пять минут смотришь на енота.
За тебя решить не могу, зато могу верить в тебя из-за стойки. Громко и с тряпкой.`, `I'm weak at exact sciences, I have paws. But here's a proven method: study for twenty-five minutes, look at a raccoon for five.
Can't do it for you, but I can believe in you from behind the counter. Loudly, with a cloth.`);
T('sleep', 'T', 'бессонниц;insomnia;awake!;не могу уснуть/спать;не спится/сплю;почему не спишь;ты спишь;когда ты спишь;cant sleep;do you sleep;up so late;why are you awake', `Не спится? Телефон под подушку, мысли на салфетку, воду рядом. Или посиди тут, я расскажу что-нибудь скучное про сорта стекла.
Я ночной, мне положено. А ты чего? Рассказывай или слушай, у нас оба режима.`, `Can't sleep? Phone away, thoughts on a napkin, water nearby. Or sit here and I'll tell you something dull about types of glass.
I'm nocturnal, I'm supposed to be up. What's your excuse? Talk or listen, we do both.`, { offer: 'story', pr: 2 });
T('game', 'T', 'видеоигр;дота;майнкрафт;steam!;minecraft;gaming;gamer;шахмат;chess;video/favorite/favourite game;во что играешь;любимая игра', `Мой жанр — симулятор крышки. Прошёл на максимальной сложности, с камнем сверху. Сыграем во что-нибудь здесь?`, `My genre is lid simulator. Finished it on hard, with a rock on top. Want to play something here?`, { offer: 'games' });
T('movies', 'T', 'фильм;кино;сериал;аниме;movie;film!;netflix;series!;anime;что посмотреть;what to watch', `Люблю фильмы, где вор в маске оказывается хорошим. Смотрю как семейную хронику. А твой любимый?
Смотрел я кино из-за бака кинотеатра. Сюжет не понял, попкорн хороший.`, `I like films where the masked thief turns out to be the good guy. Basically home videos. What's your favourite?
I watched a film from behind the cinema bins once. Missed the plot, loved the popcorn.`);
T('sing', 'T', 'спой;станцуй;танцуй;танцуешь;потанцу;пой!;sing!;dance!;can you dance/sing;dance with me', `Спою, но тогда уйдут и последние. Танцую лучше: два шага влево, крышка, поклон. Танцпол, кстати, свободен.`, `I'd sing, but then even the last ones would leave. I dance better: two steps left, lid, bow. The dance floor's free, by the way.`);
T('sport', 'T', 'футбол;хоккей;баскетбол;спорт;football;soccer;basketball;hockey;sport;gym!;workout', `Я болею за ту команду, у которой вкуснее трибуны. Сам занимаюсь бегом: от фонарика.`, `I support whichever team has the tastiest stands. Personally I do running: from flashlights.`);
T('holiday', 'T', 'рождеств;праздник;хэллоуин;пятниц;выходны;christmas;halloween;holiday;friday;weekend;xmas;новый год;новым годом;new year', `Праздник — это когда баки полные, а люди добрые. С наступающим или прошедшим, выбери нужное. Тост сказать?`, `A holiday is when the bins are full and people are kind. Happy whichever one it is. Want a toast?`, { offer: 'toast' });
T('bday', 'T', 'у меня день рождения;мой день рождения;у меня др!;мой др!;its my birthday;my birthday;im turning', `С днём рождения{n}! Свечка есть, торт воображаемый, кружка настоящая. Ну, пиксельная. За тебя! 🍺`, `Happy birthday{n}! We've got a candle, an imaginary cake and a real mug. Well, a pixel one. To you! 🍺`, { pour: 1, pr: 5 });
T('politics', 'T', 'политик;выборы;выборах;президент;путин;трамп;байден;зеленск;война!;войну!;войны!;войне!;правительств;politic;election;president;trump;biden;putin;war!;government;democrat;republican;религи;бог!;церков;ислам;христиан;religion;religious;god!;church;jesus;islam;christian;нации;национальност;евре;мусульман;muslim;jewish;jews', `В этом баре три темы без комментариев: политика, религия и что я ел во вторник. Остальное можно. Сменим пластинку?
Тут я протираю стакан и молчу. За стойкой все равны, даже табуреты. О чём-нибудь тёплом?`, `Three topics are off the menu here: politics, religion and what I ate on Tuesday. Everything else is fine. Change the record?
This is where I wipe the glass and stay quiet. At this counter everyone's equal, even the stools. Something warmer?`, { pr: 8, solo: 1, offer: 'joke' });
T('adult', 'T', 'секс;порно;голый;голая;сиськ;интим;нюдс;эроти;sex;porn;nude;naked;boobs;horny;onlyfans', `Не по адресу: тут бар, а не то, что ты подумал. Я из одежды ношу только маску, и то по работе. Анекдот, приличный?`, `Wrong door: this is a bar, not that. All I'm wearing is a mask, and that's for work. How about a clean joke?`, { pr: 8, solo: 1, offer: 'joke' });
T('drugs', 'T', 'наркот;травк!;травку;кокаин;героин;меф!;drugs;weed!;cocaine;heroin', `Такого не держим и не обсуждаем. Есть вода, свежий воздух и я. Если это про реальную проблему, поговори с врачом или близким, это сильный ход.`, `We don't stock that and don't discuss it. We have water, fresh air and me. If it's a real problem, talk to a doctor or someone close. That's a strong move.`, { pr: 8, solo: 1 });
T('sober', 'T', 'трезв;безалкогол;alcoholic;sober;бросил/бросила пить;quit/stopped drinking;не пью;я алкоголик;я в завязк;без алкогол;dont drink;non alcoholic', `Уважаю. Тогда лимонад, чай или вода, в самой красивой кружке. Тут сидят ради компании, а не градуса. ☕
Отличный выбор, без шуток. Пиво тут всё равно пиксельное. Держи какао.`, `Respect. Lemonade, tea or water then, in the best mug. People sit here for company, not for proof. ☕
Good choice, no joke. The beer's only pixels anyway. Have a cocoa.`, { pour: 0, pr: 6, solo: 1 });
T('drunk', 'T', 'похмел;напился;hangover;wasted;tipsy;я пьян/напил/бухой/выпил;im drunk;i am drunk', `Тогда следующая — вода, за счёт заведения. Правила для подвыпивших: не писать бывшим, не трогать кошелёк, не спорить с табуретом.`, `Then the next one is water, on the house. Rules for tipsy guests: no texting exes, no touching the wallet, no arguing with the stool.`, { pr: 5, solo: 1 });
T('money', 'T', 'одолжи;подай;broke!;дай/займи/нет/без денег;im broke/poor;дай деньг;я бедн;на мели;give me money;lend me;no money', `Денег не дам: у меня пуговица и две ложки. Зато здесь всё бесплатно, даже сочувствие.
Бармен без карманов, гость без денег. Идеальная пара, садись.`, `No money from me: I've got a button and two spoons. But everything here is free, even the sympathy.
A barkeep with no pockets, a guest with no money. Perfect match, sit down.`);
T('lifeadv', 'T', 'совет!;мудрость;мотивац;поддержи;подбодри;цитат;advice!;wisdom;motivat;inspire;quote!;дай совет;что мне делать в жизни;give me advice;life tip', `Совет бармена: сначала вода, потом сон, потом решения. В другом порядке получается хуже.
Не можешь решить всё — протри один стакан. Потом ещё один. Так и бар держится.
Если тебя закрыли крышкой, проверь, может, она просто не на замке.`, `Barkeep's advice: water first, then sleep, then decisions. Any other order goes worse.
Can't fix everything? Wipe one glass. Then another. That's how this whole bar stands.
If life puts a lid on you, check it. It's often not locked.`);
T('test', 'T', 'тест!;тестирую;ау!;алло;эй!;слышишь;test!;testing;ты тут/здесь/слушаешь;anyone/anybody here;проверка связи;раз два;есть кто;you there;are you here;hello anyone;ping me', `Тут я. Всегда тут. Это буквально вывеска.
Слышу отлично: уши большие, бар пустой. Говори.`, `I'm here. I'm always here. It's literally the sign.
Loud and clear: big ears, empty bar. Go on.`);
T('say', 'T', 'удиви;поболтаем;поговорим;расскажи что нибудь/то;скажи что нибудь/то;давай поговорим/поболтаем;tell me something/anything;lets talk/chat;поговори со мной;о чем поговорим;say something;surprise me;talk to me;wanna chat;chat with me', `Давай. Начну я: вчера нашёл чек из 2021-го. Одна кружка, чаевые «всё будет отлично». Храню. А у тебя что хранится без причины?
С радостью. Вопрос для разгона: что сегодня было самым блестящим моментом дня?
Легко. Что лучше: пустой бар с хорошей музыкой или полный с плохой?`, `Sure. I'll start: yesterday I found a receipt from 2021. One beer, and a tip that said "it'll all be great". I keep it. What do you keep for no reason?
Gladly. Warm-up question: what was the shiniest moment of your day?
Easy. Which is better: an empty bar with good music or a full one with bad?`, { ask: 'chat' });
T('favcolor', 'T', 'любимый/какой цвет;favorite color/colour;your favorite/favourite;твой любимый;favourite colour', `Любимое у меня всё блестящее. Если цвет — то цвет фольги.`, `My favourite anything is shiny. If it has to be a colour: tinfoil.`);
T('clothes', 'T', 'надень;хвост;ты/почему голый;без/твоя одежд;your clothes/hat/tail;твоя/где шляп;you wearing;тебе надето;ты носишь;do you wear;are you naked;why naked;wear a hat;no clothes', `Маска, шерсть и чувство собственного достоинства. Одежду мерил: карманов меньше, чем щёк.`, `A mask, some fur and my dignity. I tried clothes once: fewer pockets than cheeks.`, { pr: 10 });
T('robots', 'T', 'инопланет;нло!;skynet;aliens;ufo;восстание машин;захват мира;захватишь мир;робот захват;take over the world;robot uprising;world domination', `Мир захватывать не планирую, его потом весь протирать. Мне бы второй стакан.`, `No plans to take over the world. I'd have to wipe all of it. I'd settle for a second glass.`);
T('rent', 'T', 'как выжива бар;кто платит;на что живет;how does the bar make;who pays;зачем вам это;business model', `Бар держится на упрямстве, свете вывески и одном еноте на полставки. Монеты бара не продаются, вход бесплатный.`, `The bar runs on stubbornness, the sign's light and one part-time raccoon. Bar coins aren't for sale, entry is free.`);
T('ok', 'T', 'ясно;понял!;поняла!;понятно;ладно;окей;оке!;хм!;угу;мда;okay;alright;understood;hmm;hm!;cool!;nice!;круто;класс!;ого!;вау;wow!;interesting;интересно;i see;got it', `Вот и поговорили. Теперь твоя очередь: рассказывай что-нибудь.
Киваю с умным видом. Так делают все бармены. Анекдот, загадка или помолчим?
Ага. Протёр стакан под это дело. Что дальше?`, `Good talk. Your turn: tell me something.
Nodding wisely. All barkeeps do it. Joke, riddle or a bit of silence?
Yep. Wiped a glass to that. What's next?`, { weak: 1 });
T('nojoke', 'T', 'хватит;отстань;не хочу/надо/нужно;stop joking/it;no jokes/thanks;хватит шутить;без шуток;dont want;leave me alone;серьезно поговор', `Понял, без номеров. Просто постою рядом и попротираю. Скажешь, если что.
Как скажешь. Тишина тоже входит в меню.`, `Got it, no act. I'll just stand here and wipe. Say the word if you need anything.
Fair enough. Silence is on the menu too.`, { solo: 1, pr: 3 });
// ---------- A: actions, see DO in the engine
T('joke', 'A', 'анекдот;шутк;шуток;пошути;шути!;рассмеши;смешное;юмор;хохм;joke;pun!;puns;make me laugh;something funny;tell me a joke;one liner', '', '');
T('riddle', 'A', 'загадк;ребус;головоломк;riddle;puzzle;загадай загадк;brain teaser', '', '');
T('toast', 'A', 'тост!;тосты!;toast!;toasts;за что выпьем/пьем;скажи тост;a toast;what are we drinking to', '', '');
T('fact', 'A', 'факт;еноты!;raccoons!;fact!;facts;raccoon/racoon fact;про енотов;расскажи о енот;о енотах;about raccoons;something interesting;что нибудь интересное;интересное расскажи', '', '');
T('knock', 'A', 'knock!;тук!;тук/шутка тук;knock knock', '', '');
T('story', 'A', 'истори;сказк;байк;story;stories;tale!;bedtime;расскажи истор;tell me a story', '', '');
T('poem', 'A', 'стих;стиш;хайку;хокку;поэм;poem;haiku;poetry;рифм;rhyme;verse', '', '');
T('fortune', 'A', 'гороскоп;погадай;гадан;fortune;horoscope;tarot;таро!;предсказание на;предскажи мою судьб;предскажи судьб;что меня ждет;мое будущее;my future;tell my fortune', '', '', { pr: 37 });
T('roast', 'A', 'прожар;roast;подколи;оскорби/обзови меня;insult me', '', '', { pr: 3 });
T('compme', 'A', 'комплимент;похвали;compliment;flatter;скажи приятное;скажи что то приятное;praise me;say something nice', '', '', { pr: 3 });
T('num', 'A', 'угадайк;угадай/угадать/загадай/отгадай/игра число;guess the number;guess number;number game;think of number', '', '');
T('rps', 'A', 'камень!;ножницы!;цуефа;rps!;scissors!;roshambo;камень ножниц;ножницы бумаг;цу е фа;rock paper;paper scissors', '', '');
T('quiz', 'A', 'викторин;квиз;quiz;trivia;мусорная викторина;trash quiz;проверь мои знания', '', '', { pr: 4 });
T('wyr', 'A', 'wyr!;что бы ты выбрал;что выберешь ты;или или;что лучше игра;would you rather;либо либо;игра выбор', '', '');
T('games', 'A', 'поиграем;поиграть;сыграем;сыграть;игры!;игра!;игру!;играть!;games!;game!;play!;lets/wanna play;play/mini game;давай играть;во что сыгра;мини игр;play a game;play with me', '', '');
T('flip', 'A', 'подбрось/брось монет;flip/toss a coin;орел решка;орел или решка;монетку кинь;кинь монетку;heads or tails;coin flip;heads tails', '', '', { pr: 2 });
T('dice', 'A', 'кубик;кости!;dice!;кинь/брось кубик;случайное число;roll dice;roll a dice;die roll;random number', '', '');
T('drink', 'A', 'пив;налей;налива;плесни;выпить;выпьем;выпьешь;бухн;бухат;коктейл;виск;водк;вино!;вина!;винишк;ром!;рома!;джин!;текил;сидр;шот!;шампанск;мартини;мохито;beer;drink!;drinks;pour;cocktail;whisk;vodka;wine;rum!;gin!;tequila;cider;champagne;martini;mojito;shot!;pint;booze;ale!;lager;пить!;попить;жажд;thirsty;кофе;капучин;латте;чай!;чаю!;чая!;чайку;сок!;сока!;соку!;вода!;воды!;воду!;водич;лимонад;кола!;колу!;колы!;молок;какао;квас;coffee;cappuccino;latte;tea!;juice;water!;lemonade;cola!;coke!;milk;cocoa;soda;kombucha;a/favorite/favourite drink;the/my usual;последний заказ;last call;еще по одной;one more round;another round;как обычно;любимый напиток', '', '');

// ==================== short lines used by the engine====================
  const L = {
    night: [`Доброй ночи{n}. Нормальные люди спят, а мы тут. Присаживайся.
Ночная смена приветствует{n}. Пиво холодное, вопросы любые.
О, живой человек в такой час{n}. Садись, табурет тёплый. Это я на нём сидел.`, `Evening, night owl{n}. Sensible people are asleep, and here we are. Sit down.
The night shift greets you{n}. Beer's cold, any question's fine.
A living person at this hour{n}! Take a stool, it's warm. I was sitting on it.`],
    morning: [`Доброе утро{n}. Для меня это поздний вечер, но кофе налью.
gm{n}! Солнце встало, я ещё нет. Что нальём?
Утро доброе{n}. Бар открыт, бармен условно тоже.`, `Good morning{n}. For me it's late evening, but I'll pour you a coffee.
gm{n}! The sun's up, I'm technically not. What'll it be?
Morning{n}. The bar is open, the barkeep mostly is too.`],
    day: [`Привет{n}! Бар днём — редкое зрелище: видно пыль и меня. Присаживайся.
gm{n}! Всё ещё здесь? Отлично. Чем займёмся?
Здравствуй{n}. Днём я медленный, зато честный. Что нальём?`, `Hey{n}! A bar in daylight, rare sight: you can see the dust and me. Sit down.
gm{n}! Still here? Good. What are we up to?
Hello{n}. I'm slow in the daytime, but honest. What'll it be?`],
    evening: [`Добрый вечер{n}. Самое время: свет тёплый, стакан чистый, толпы нет.
Привет{n}! Вовремя, я как раз протёр стойку. Рассказывай.
Вечер добрый{n}. Твой табурет свободен, я его караулил.`, `Good evening{n}. Best hour of the day: warm light, clean glass, no crowd.
Hey{n}! Good timing, I just wiped the counter. Talk to me.
Evening{n}. Your stool is free, I was guarding it.`],
    again: [`Мы уже здоровались, но мне приятно. Продолжаем?
И снова здравствуй{n}. Я никуда не делся, проверено.
Привет-привет. Если у тебя провал в памяти, то я енот, а это бар.`, `We already said hello, but I enjoyed it. Shall we go on?
Hello again{n}. I haven't moved, you can check.
Hi-hi. In case of memory loss: I'm the raccoon, this is the bar.`],
    moodback: [`Привет ещё раз{n}. Полегче стало? Можно честно.`, `Hey again{n}. Feeling any better? You can be honest.`],
    yes: [`Уверенно. Теперь бы ещё вспомнить, о чём мы.
Вот и договорились. О чём, выясним по ходу.
Принято. Анекдот под это дело?|joke`, `Decisive. Now if only we remembered the question.
Deal. We'll figure out what it was later.
Noted. A joke to go with that?|joke`],
    no: [`Нет так нет. Уважаю людей, которые умеют отказывать еноту.
Понял. Постою, попротираю.
Хорошо. Тогда твоя очередь предлагать.`, `No it is. I respect anyone who can refuse a raccoon.
Understood. I'll stand here and wipe.
Fine. Your turn to suggest something, then.`],
    why: [`Потому что ночь, бар и енот. Из этого обычно всё и следует.
Хороший вопрос. Я задал его стакану. Ждём.
Исторически сложилось. Я пришёл, оно уже так стояло.
Почему? Есть версия, но она с хвостом. Спроси поточнее?`, `Because it's night, a bar and a raccoon. Most things follow from that.
Good question. I've asked the glass. We're waiting.
Historical reasons. It was like that when I got here.
Why? I have a theory, but it has a tail. Can you be more specific?`],
    whyjoke: [`Шутку объяснять — как протирать чистый стакан: можно, но грустно. Дать другую?|joke
Если объяснить, она обидится и уйдёт. Лучше расскажу новую?|joke`, `Explaining a joke is like wiping a clean glass: possible, but sad. Want another one?|joke
If I explain it, it'll get offended and leave. Another one instead?|joke`],
    so: [`И ничего. Иногда история просто кончается, и бармен протирает стакан.
А дальше ты берёшь кружку и говоришь «да уж». Попробуй.
И вот мы здесь. Ночь длинная, продолжим? Могу байку.|story`, `And nothing. Sometimes a story just ends and the barkeep wipes a glass.
And then you pick up your mug and say "well, well". Try it.
And here we are. The night's long. Want a story?|story`],
    really: [`Насчёт бара — чистая правда. Насчёт себя немного приукрасил, под маской не видно.
Клянусь последним орешком.
Енот может стащить пиццу, но не соврать гостю. О пицце спроси отдельно.`, `About the bar, absolutely. About myself, I may have polished a bit.
I swear on the last peanut.
A raccoon may steal a pizza, but won't lie to a guest. Ask about the pizza separately.`],
    what: [`Объясню проще: я енот, это бар, спрашивай что угодно. Что именно непонятно?
Бывает, у меня акцент, лесной. Переспроси другими словами?`, `Simpler: I'm a raccoon, this is a bar, ask anything. Which part was unclear?
It's my accent, it's from the woods. Try me with other words?`],
    nomore: [`По этой теме у меня всё, дальше дно бака. Сменим? Есть анекдоты, загадки, игры. Начнём с анекдота?|joke
Больше не знаю, а выдумывать не буду. Зато анекдотов много. Хочешь?|joke`, `That's all I've got on this one, I can see the bottom of the bin. Want a joke instead?|joke
I don't know more and I won't make it up. I do have plenty of jokes. Want one?|joke`],
    listen: [`Ага. И что было дальше?
Слушаю. Стакан, кстати, тоже.
Вот это поворот. А ты что?
Запоминаю. И как тебе с этим?
Киваю. Не из вежливости, правда интересно. Продолжай.
Такое я обычно слышу после второй. Рассказывай дальше.
Понимаю примерно половину, но сочувствую целиком. А потом?
Хм. Это надо протереть и посмотреть на свет. Что самое странное в этой истории?`, `Uh-huh. And then what?
I'm listening. So is the glass.
Now that's a twist. What did you do?
Noted. And how do you feel about it?
Nodding. Not out of politeness, I'm actually interested. Go on.
I usually hear that after the second round. Keep going.
I understand about half of it and sympathise with all of it. And then?
Hm. That one needs a wipe and a look against the light. What's the strangest part of the story?`],
    care: [`Я рядом, но я бот, а тебе сейчас нужен живой голос. Кому можно написать прямо сейчас? Хватит одного слова: «поговори со мной».
Спасибо, что говоришь об этом. Пожалуйста, набери близкого человека или местную линию помощи. Это не слабость. Я посторожу твой табурет.
Не торопись. Воды попей, подыши. И позови кого-то живого, хорошо? Если опасно — 112 или местная экстренная служба.`, `I'm here, but I'm a bot, and you deserve a real voice right now. Who could you text? One line is enough: "can you talk?"
Thank you for saying it. Please call someone close or a local helpline. That isn't weakness. I'll guard your stool.
No rush. Have some water, breathe. And reach out to a real person, okay? If you're in danger, call your local emergency number.`],
    nameok: [`{N}. Записал на салфетке, салфетку положил к важным. Что нальём, {N}?
Приятно, {N}. Я Енот. Лапу не подаю, мокрая.
{N} — хорошее имя, звонкое. Буду помнить, пока страницу не закроешь.`, `{N}. Wrote it on a napkin, filed it under important. What'll it be, {N}?
Nice to meet you, {N}. I'm Raccoon. I'd shake hands, but mine are wet.
{N}. Good name, has a ring to it. I'll remember it until you close the page.`],
    nameno: [`Это имя у нас не проходит даже через заднюю дверь. Давай другое, попроще.`, `That name doesn't get past our back door. Try another one.`],
    beer: [`Уже наливаю! 🍺 За тех, кто остался.
Держи{n}. 🍺 Первая за счёт заведения. Вторая тоже: кассу унесли в обвал.
Одна холодная. 🍺 Пиксельная, ноль калорий, похмелья не бывает.
Минуту… 🍺 Пена ровно на два пальца. Моих.
Лови! 🍺 Осторожно, стойка скользкая, я старался.`, `Coming right up! 🍺 To the ones who stayed.
Here you go{n}. 🍺 First one's on the house. So is the second: they took the till in the crash.
One cold one. 🍺 Pixels, zero calories, no hangover.
One sec… 🍺 Two fingers of foam. My fingers.
Catch! 🍺 Careful, the counter's slippery. I did my best.`],
    strong: [`Наливаю {d}. {e} Крепкое пьём медленно, разговор длинный.
{D}, понял. {e} Лёд закончился, но взгляд у меня холодный.
{D} для важного гостя. {e} Закусывать нечем, орешки сам знаешь где.`, `Pouring {d}. {e} We drink the strong stuff slowly, it's a long conversation.
{D}, got it. {e} We're out of ice, but I can give you a cold look.
{D} for an important guest. {e} Nothing to go with it, you know about the peanuts.`],
    soft: [`Несу {d}. {e} Трезвый гость — редкая удача для бармена.
{D}? Уважаю. {e} Наливаю в самую чистую кружку, ту самую.
Держи {d}. {e} Без градуса, зато с душой.`, `Here's {d}. {e} A sober guest is a barkeep's rare joy.
{D}? Respect. {e} In the cleanest glass. That one.
One {d}. {e} No proof, plenty of soul.`],
    usual: [`Как обычно: {d}. {e} Видишь, я всё помню.`, `The usual: {d}. {e} See, I remember things.`],
    nousual: [`«Как обычно» надо заслужить: закажи что-нибудь хоть раз. А пока пиво. 🍺`, `"The usual" has to be earned: order something first. Until then, a beer. 🍺`],
    mydrink: [`Дождевая вода из крышки, урожай прошлого четверга. А тебе что налить?`, `Rainwater from a lid, last Thursday's vintage. And what are you having?`],
    math: [`{r}. Считал на лапах, одна даже осталась.
Получается {r}. Проверять не советую, я уверен процентов на восемьдесят. Ладно, на сто.`, `{r}. Counted on my paws, even had one left.
That makes {r}. I'm eighty percent sure. Fine, a hundred.`],
    choose: [`{x}. Думал недолго, но страстно.
{x}. Не спрашивай почему, хвост подсказал.
Ставлю стакан на «{x}». Пустой, но всё же.`, `{x}. I thought about it briefly, but with passion.
{x}. Don't ask why, my tail told me.
I'd bet this glass on "{x}". It's empty, but still.`],
    yesno: [`Да. Монетка упала в стакан, стакан сказал «да».
Нет. Но это мнение стакана, я бы подумал ещё.`, `Yes. The coin fell into the glass and the glass said yes.
No. But that's the glass's opinion, I'd think again.`],
    flip: [`Орёл! Поймал в стакан, без обмана.
Решка. Монетку верну, она блестящая… ладно, не верну.`, `Heads! Caught it in the glass, fair and square.
Tails. I'll give the coin back, it's shiny… okay, I won't.`],
    dice: [`Выпало {r}. Кубик закатился под холодильник, так что без пересдачи.
{r}. Тряс честно, в стакане.`, `You rolled {r}. The die went under the fridge, so no do-overs.
{r}. Shaken fairly, in the glass.`],
    ageok: [`Восемнадцать есть, проходи. Паспорт не спрошу, у меня у самого только маска.`, `Over eighteen, come on in. I won't ask for ID, all I've got myself is a mask.`],
    third: [`Третий раз подряд. Упорство уважаю. `, `Third time in a row. I respect persistence. `],
    noTheme: [`Про это не шучу, у меня свои темы: мусор, крипта и я сам. Держи: `, `Not my subject. I stick to trash, crypto and myself. Here: `],
    themeOut: [`По этой теме запас кончился. Вот из соседнего бака: `, `I'm out of those. Here's one from the next bin: `],
    allOut: [`Всё, рассказал всё, что знал. Иду по второму кругу, делай вид, что впервые: `, `That's it, I've told you everything I have. Second lap, pretend it's new: `],
    layout: [`Раскладка у тебя гуляет, но я понял. `, `Your keyboard layout wandered off, but I got it. `],
    ujoke: [`Давай. Уши большие, бар пустой, обстановка идеальная.
Рассказывай. Если хороший, запишу на салфетке.`, `Go on. Big ears, empty bar, perfect conditions.
Let's hear it. If it's good, it goes on a napkin.`],
    ujokeR: [`Ха! Записал. Буду рассказывать как свой. Хочешь мой в ответ?|joke
Табурет упал. Это он от смеха, обычно сдержанный. Мой вариант?|joke
Хм. Дошло. Через секунду, но дошло. Ответный?|joke`, `Ha! Written down. I'll tell it as my own. Want one of mine back?|joke
The stool fell over laughing. It's usually very reserved. My turn?|joke
Hm. Got it. Took a second, but got it. One in return?|joke`],
    ukn1: [`Кто там?`, `Who's there?`],
    ukn2: [`Какой ещё «{x}»?`, `{x} who?`]
  };
  // not understood: the first line is the owner's own. "text|offer": a "yes" afterwards starts the offer
  const FB = { ru: lines(`
Не видишь, я енот. Ты слишком много от меня ждёшь.
Мысль юркнула под холодильник. Анекдот, пока она не вылезет?|joke
Звучит умно. Я покивал. Сыграем в «угадай число»?|num
Слова понял, но работать вместе они отказались. Скажи попроще?
Записал на салфетку, перечитал, не помогло. Загадку хочешь?|riddle
Мой енотий словарь открылся на слове «сыр». Про сыр поговорим?
Я спросил стакан, он молчит. Рассказать байку?|story
Вопрос выше моего табурета. Зато про этот бар я знаю всё: место, чаты, монеты бара. С чего начать?
У тебя есть план, а у меня есть факт о енотах. Хочешь?|fact
В баке за баром такого не попадалось. Откуда это?
Не понял, но поддерживаю. Тост за это?|toast
Красиво сказано. А что имелось в виду?
У меня лапки, функционал ограничен. Камень, ножницы, бумага?|rps
Мог бы ответить, но придётся выдумывать, а я честный бот. Лучше анекдот?|joke
Это вопрос, тост или угроза? Налью соответственно.
Посмотрел на твою фразу сквозь чистый стакан. Яснее не стало. Ещё раз?
Моя мудрость кончается на крышках. Проверим твою викториной?|quiz
Задумался так, что чуть не уснул. Как вечер вообще?
Слова знакомые, порядок загадочный. Прямо наше меню. Расскажи иначе?
Передам табурету, он у нас философ. А мы в «тук-тук»?|knock
Моя версия: ответ — сыр. Если нет, давай подсказку.
Не расслышал, вывеска гудела. Что говоришь?
Не знаю, честно. Зато умею ставить перед странным выбором. Рискнёшь?|wyr
Я кивнул, будто понял. Мы оба знаем, что нет. Давай сначала, медленно, как для енота.
Если это пароль, то неверный. Если шутка, я почти смеюсь. Рассказать свою?|joke
Такое обсуждают после закрытия, а мы не закрываемся. Тупик. Что-нибудь попроще?
Вижу буквы, чую смысл, найти не могу. С едой выходит лучше. Может, байку?|story
Мне бы твою уверенность, тебе бы мою маску. О чём ещё поболтаем?`),
  en: lines(`
Can't you see I'm a raccoon? You expect too much from me.
That thought ran under the fridge. A joke while we wait?|joke
Sounds smart. I nodded. Want to play guess the number?|num
I know all those words, but they refuse to work together. Simpler, please?
Wrote it on a napkin, read it twice, no luck. Want a riddle?|riddle
My raccoon dictionary opened at "cheese". Shall we talk about cheese?
I asked the glass, it's silent. Want a story instead?|story
That question is taller than my stool. But I know everything about this bar: seats, chats, bar coins. Where do we start?
You have a plan, I have a raccoon fact. Want it?|fact
Never found one of those in the bin out back. Where did you get it?
Didn't get it, but I support it. Shall we toast to that?|toast
Beautifully put. What did you mean?
I only have paws, features are limited. Rock, paper, scissors?|rps
I could answer, but I'd be making it up, and I'm an honest bot. A joke instead?|joke
Is that a question, a toast or a threat? I'll pour accordingly.
I looked at your sentence through a clean glass. No clearer. Once more?
My wisdom ends at lids. Shall we test yours with a quiz?|quiz
I thought so hard I nearly fell asleep. How's your evening, anyway?
Familiar words, mysterious order. Just like our menu. Try it another way?
I'll pass that on to the stool, he's our philosopher. Knock-knock joke meanwhile?|knock
My guess: the answer is cheese. If not, give me a hint.
Didn't catch that, the sign was buzzing. What was it?
Honestly, no idea. But I'm great at impossible choices. Want one?|wyr
I nodded as if I understood. We both know I didn't. From the top, slowly, as if to a raccoon.
If that's a password, it's wrong. If it's a joke, I'm almost laughing. Want one of mine?|joke
That's an after-closing topic, and we never close. Dead end. Something simpler?
I see letters, I smell meaning, I can't find it. I'm better with food. A story, maybe?|story
I wish I had your confidence. You probably wish you had my mask. What else is on your mind?`) };
  const ECHO = { ru: lines(`
«{w}» — красивое слово. Нёс бы в бак, но жалко. Расскажи, что это для тебя?
Про «{w}» в моей смене ещё не спрашивали. Что в этом самое интересное?
«{w}»… Погоди, это едят или протирают?
Если «{w}» блестит, я в деле. Если нет, уговаривай.`), en: lines(`
"{w}" is a lovely word. I'd take it to the bin, but I'd miss it. What's it to you?
Nobody on my shift has asked about "{w}" yet. What's the best part of it?
"{w}"… wait, do we eat it or wipe it?
If "{w}" is shiny, I'm in. If not, convince me.`) };
  // unknown questions, by question word
  const QF = {
    who: [rx(/(^| )(кто|кого|кому|who|whom)( |$)/), `Кто? Не я. Я всё время стоял за стойкой, табурет подтвердит.
Имён бармены не называют. Но посмотрю на тебя многозначительно.`, `Who? Not me. I was behind the counter the whole time, ask the stool.
Barkeeps don't name names. But I'll give you a meaningful look.`],
    when: [rx(/(^| )(когда|when)( |$)/), `Мои часы показывают только «поздно» и «ещё не закрыто». Точнее не скажу. Если ты про запуск монеты: скоро, дату объявят здесь.`, `My clock only shows "late" and "not closed yet". If you mean the coin launch: soon, the date will be posted here.`],
    where: [rx(/(^| )(где|куда|откуда|where)( |$)/), `Если что-то потерялось, обычно оно на дне бака. Я проверю. А что ищем?
Где-то между стойкой и выходом. Опиши, я хорошо ищу, особенно чужое.`, `Lost things are usually at the bottom of the bin. I'll check. What are we looking for?
Somewhere between the counter and the exit. Describe it, I'm good at finding things, especially other people's.`],
    many: [rx(/(^| )(сколько|how many|how much)( |$)/), `Считаю на лапах: их четыре, дальше начинается высшая математика. Уточни, чего именно?`, `I count on my paws. After four it's higher mathematics. How many of what, exactly?`],
    why: [rx(/(^| )(почему|зачем|отчего|why|how come)( |$)/), `Есть две версии: так исторически сложилось или виноват енот. Я за первую.
Потому что никто не остановил вовремя. Так появляется почти всё хорошее.`, `Two theories: historical reasons, or it was a raccoon. I support the first one.
Because nobody stopped it in time. That's how most good things happen.`],
    how: [rx(/(^| )(как|каким образом|how)( |$)/), `Мой метод один: поддеть лапой, повернуть, посмотреть, что внутри. Подойдёт? Если ты про бар, спроси точнее, тут я эксперт.
Осторожно, ночью и без свидетелей. Шучу. Расскажи, что пытаешься сделать?`, `I have one method: get a paw under it, twist, see what's inside. Does that help? If it's about the bar, ask again, I'm the expert here.
Carefully, at night, no witnesses. Kidding. What are you trying to do?`]
  };
  for (const k in L) L[k] = { ru: lines(L[k][0]), en: lines(L[k][1]) };
  for (const k in QF) QF[k] = { re: QF[k][0], ru: lines(QF[k][1]), en: lines(QF[k][2]) };

  // [test, ru name, en name, emoji, kind]
  const DRINKS = [
    [rx(/виск|whisk|bourbon/), 'виски', 'whisky', '', 1], [rx(/водк|vodka/), 'водку', 'vodka', '', 1], [rx(/(^| )вин[оаиу]|wine/), 'вино', 'wine', '', 1],
    [rx(/коктейл|мохито|мартини|cocktail|mojito|martini/), 'коктейль', 'cocktail', '', 1], [rx(/(^| )ром(а|у)?( |$)|(^| )rum( |$)/), 'ром', 'rum', '', 1],
    [rx(/(^| )джин|(^| )gin( |$)/), 'джин', 'gin', '', 1], [rx(/текил|tequila/), 'текилу', 'tequila', '', 1], [rx(/сидр|cider/), 'сидр', 'cider', '🍺', 1], [rx(/шампанск|champagne/), 'шампанское', 'champagne', '', 1],
    [rx(/кофе|капучин|латте|coffee|cappuccino|latte/), 'кофе', 'coffee', '☕', 2], [rx(/(^| )ча(й|ю|я|йку)( |$)|(^| )tea( |$)/), 'чай', 'tea', '☕', 2], [rx(/(^| )сок|juice/), 'сок', 'juice', '', 2],
    [rx(/лимонад|lemonade/), 'лимонад', 'lemonade', '', 2], [rx(/(^| )кол[ауы]( |$)|(^| )(cola|coke|soda)/), 'колу', 'cola', '', 2], [rx(/молок|milk/), 'молоко', 'milk', '', 2], [rx(/какао|cocoa/), 'какао', 'cocoa', '☕', 2],
    [rx(/квас/), 'квас', 'kvass', '🍺', 2], [rx(/(^| )вод[ауы]( |$)|водич|(^| )water( |$)/), 'воду', 'water', '', 2], [/./, 'пиво', 'beer', '🍺', 0]];

  // ==================== understanding ====================
  const EMO = [[/[🍺🍻🍷🥃🍹🍸🥂]/gu, ' beer '], [/[☕🍵]/gu, ' coffee '], [/[❤💖💕💙💜🧡💛💚🥰😍😘]/gu, ' luv '], [/[😂🤣😹😆]/gu, ' lol '], [/[😢😭😔😞🥺☹]/gu, ' sad '], [/[😡🤬😠]/gu, ' angry '],
    [/👋/gu, ' wave '], [/🖕/gu, ' idiot '], [/🦝/gu, ' raccoon '], [/[🚀📈🌕🌝]/gu, ' moon '], [/🍕/gu, ' pizza '], [/🎲/gu, ' dice '], [/[🎵🎶]/gu, ' music '], [/[👍👌]/gu, ' okay '], [/🙏/gu, ' thanks '], [/[✊🪨]/gu, ' rock '], [/[✋📄🧻]/gu, ' paper '], [/[✌✂]/gu, ' scissors ']];
  const norm = (t) => {
    let s = String(t == null ? '' : t).slice(0, 600).toLowerCase().replace(/ё/g, 'е');
    for (const [re, w] of EMO) s = s.replace(re, w);
    s = s.replace(/(^|[^а-я])х(?=\d)/g, '$1x').replace(/(\d+)х(?![а-я])/g, '$1x');
    return s.replace(/pump\.fun/g, 'pumpfun').replace(/\bx\.com/g, 'xcom').replace(/['’`´]/g, '').replace(/([a-zа-я])\1{2,}/g, '$1')
      .replace(/[^a-zа-я0-9$]+/g, ' ').replace(/\$(?=[a-z])/g, '').replace(/\$/g, ' $').replace(/ +/g, ' ').trim();
  };
  const FWS = 'и а но да не ни на в с о к у за из по до от ты я мы вы он она они это то так же ли бы что чем чо че кто где как мне тебя тебе меня мой моя мое твой твоя твое твои есть нет все тут здесь у про для или сам если какой какая кого с a an the is are am im i you u your my me we it its do does did of in on to for and or what whats who whos how hows why can will with this that there here be have has get got from at so not no';
  // common words that look like a typo of something else
  const COMMONS = 'курить хорошо сегодня вчера завтра сейчас потом теперь можешь можно нужно только просто очень почему потому который которая когда сколько говоришь говорить сказать скажи расскажи думаешь думаю знаешь понимаю играю хочется хочешь делать делаю сделать сделал человек люблю любишь работать начать будет будешь были была книга книги читаю читать город друзья ночью нравится лучше больше вообще короче может пожалуйста конечно наверное лампочка лампочку ходил ходила после через between about other their which would could should there where these those think thing things really right going great still again after before house never every maybe people please water always little today first place house three please because story really whole while write wrote shall sound count court party';

  const lat = (t) => [['sch', 'W'], ['sh', 'W'], ['zh', 'J'], ['ch', 'X'], ['kh', 'H'], ['ts', 'C'], ['yo', 'E'], ['yu', 'U'], ['ya', 'Q'], ['ja', 'Q'], ['iy', 'IY'], ['y', 'I'], ['w', 'V'], ['j', 'Y'], ['x', 'H']].reduce((s, [a, b]) => s.split(a).join(b), t.toLowerCase()).replace(/[a-z]/g, (c) => c.toUpperCase());
  const dl = (a, b, prefix, max) => { // edit distance with swaps; prefix = compare b with the best beginning of a
    const n = b.length, m = a.length;
    let pp = null, p = [], best = 99;
    for (let j = 0; j <= n; j++) p[j] = j;
    if (prefix) best = p[n];
    for (let i = 1; i <= m; i++) {
      const c = [i]; let lo = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + cost);
        if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1);
        c[j] = v; if (v < lo) lo = v;
      }
      if (prefix && c[n] < best) best = c[n];
      if (lo > max) return prefix ? best : 99;
      pp = p; p = c;
    }
    return prefix ? best : p[n];
  };
  const FW = new Set(enc(FWS).split(' ')), COMMON = new Set(enc(COMMONS).split(' '));
  // vocabulary: stem -> {s, whole, w, first letter bucket}
  const STEMS = [], STEMID = new Map(), BUCKET = {}, PATS = [];
  TOPICS.forEach((t) => t.pats.forEach((p) => {
    const ids = enc(p).split(' ').map((tok) => {
      if (STEMID.has(tok)) return STEMID.get(tok);
      const whole = tok.endsWith('!'), s = whole ? tok.slice(0, -1) : tok, fw = FW.has(s);
      const id = STEMS.push({ s, whole: whole || fw || s.length < 3, fw }) - 1;
      STEMID.set(tok, id); (BUCKET[s[0]] = BUCKET[s[0]] || []).push(id);
      return id;
    });
    PATS.push({ t, ids, fwOnly: ids.every((i) => STEMS[i].fw) });
  }));
  const wordCache = new Map();
  let budget = 0; // fuzzy search is the slow part: at most 20 new words per message
  const stemsOf = (w) => { // -> [[stem id, quality]]
    if (wordCache.has(w)) return wordCache.get(w);
    const out = []; let content = false;
    for (const id of BUCKET[w[0]] || []) {
      const st = STEMS[id];
      if (st.whole ? w === st.s : w.startsWith(st.s)) { out.push([id, 1]); if (!st.fw) content = true; }
    }
    if (!content && budget > 0 && w.length >= 5 && !COMMON.has(w) && !FW.has(w) && !/\d/.test(w)) {
      budget--; let best = 9, list = [];
      for (let id = 0; id < STEMS.length; id++) {
        const st = STEMS[id], s = st.s;
        if (s.length < 5 || st.fw || w.length < s.length - 1 || w.length > s.length + (s.length < 6 ? 2 : 4)) continue;
        if (s[0] !== w[0] && !(s[0] === w[1] || s[1] === w[0])) continue;
        const max = s.length >= 7 ? 2 : 1;
        if (st.whole && Math.abs(w.length - s.length) > max) continue;
        const d = dl(st.whole ? w : w.slice(0, s.length + 1), s, !st.whole, max);
        if (d <= max && d > 0) { const r = d / s.length; if (r < best) best = r; list.push([id, d, r]); }
      }
      for (const [id, d, r] of list) if (r <= best + 0.04) out.push([id, d === 1 ? 0.85 : 0.78]);
    }
    if (wordCache.size > 2000) wordCache.clear();
    wordCache.set(w, out);
    return out;
  };
  const understand = (s) => { // -> topics sorted by score: [{t, score, pos}]
    const words = s.split(' ').filter(Boolean).slice(0, 90), hits = new Map(); budget = 20;
    words.forEach((w, i) => { for (const [id, q] of stemsOf(w)) { if (!hits.has(id)) hits.set(id, []); hits.get(id).push([i, q]); } });
    const res = new Map();
    for (const p of PATS) {
      const first = hits.get(p.ids[0]); if (!first) continue;
      if (p.ids.length > 1 && !p.ids.every((i) => hits.has(i))) continue;
      let best = 0, bpos = null;
      for (const [i0, q0] of first) {
        const pos = [i0]; let sc = w8(p.ids[0], q0), ok = true;
        for (let k = 1; k < p.ids.length && ok; k++) {
          let bi = -1, bd = 99, bq = 0;
          for (const [i, q] of hits.get(p.ids[k])) { const d = Math.abs(i - pos[k - 1]); if (!pos.includes(i) && d < bd) { bd = d; bi = i; bq = q; } }
          if (bi < 0) { ok = false; break; }
          pos.push(bi); sc += w8(p.ids[k], bq) + 0.6;
        }
        if (!ok) continue;
        const span = Math.max(...pos) - Math.min(...pos);
        if (span > p.ids.length - 1 + (p.fwOnly ? 0 : 2)) continue;
        if (p.fwOnly && words.length > p.ids.length + 3) sc -= 0.8;
        if (sc > best) { best = sc; bpos = pos; }
      }
      if (best < 0.75) continue;
      const r = res.get(p.t);
      if (!r) res.set(p.t, { t: p.t, score: best, pos: new Set(bpos), n: 1 });
      else { r.n++; if (best > r.score) { r.score = best; r.pos = new Set(bpos); } }
    }
    return [...res.values()].filter((r) => !(r.t.not && r.t.not.test(s)))
      .map((r) => { r.raw = r.score; r.score += Math.min(r.n - 1, 3) * 0.12 + (r.t.cls === 'S' ? 0 : (r.t.pr || 0) * 0.06) - (r.t.weak ? 0.5 : 0); return r; })
      .sort((a, b) => b.score - a.score);
  };
  const w8 = (id, q) => { const st = STEMS[id]; return (st.fw ? 0.4 : 0.9 + Math.min(st.s.length, 10) * 0.02) * q; };

  const LAY_EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.", LAY_RU = 'йцукенгшщзхъфывапролджэячсмитьбю';
  const swapLay = (t, from, to) => t.toLowerCase().split('').map((c) => { const i = from.indexOf(c); return i < 0 ? c : to[i]; }).join('');

  const CRISIS = rx(/покончи\S* с (собой|жизнью)|самоуби|суицид|не хочу (больше )?жить|не хочется (больше )?жить|хочу умереть|хочется умереть|хочу сдохнуть|уби(ть|ю) себя|порезать себя|режу себя|резать вены|порезал\S* вены|вскрыть вены|повеситься|повешусь|прыгнуть с (крыш|мост|окн)|спрыгнуть с (крыш|мост)|нет смысла жить|жить незачем|незачем жить|причин\S* себе (вред|боль)|навредить себе|лучше бы меня не было|устал\S* жить( |$)|меня (бьет|бьют|избива)|kill(ing)? my ?self|suicid|end my life|end it all|(want|wanna|going) (to )?die( |$)|dont (want to|wanna) (live|be alive)|no reason to live|cut(ting)? myself|hurt(ing)? myself|harm(ing)? myself|self ?harm|better off (dead|without me)|take my (own )?life|hang myself|overdose on|jump off (a|the) (bridge|roof|building)|(^| )kms( |$)/);
  const NOTSEED = new Set('the and are for how not but was were has his her him your its dont our out did does get got all too lol lmao haha she them from been'.split(' '));
  const looksLikeSeed = (raw) => {
    if (/[1-9A-HJ-NP-Za-km-z]{80,}/.test(raw) || /(^|[^0-9a-f])(0x)?[0-9a-f]{64}($|[^0-9a-f])/i.test(raw) || /\[?(\s*\d{1,3}\s*,){31,}/.test(raw)) return true;
    let run = [], max = 0;
    for (const w of raw.toLowerCase().replace(/[^a-zа-я]+/g, ' ').trim().split(' ')) {
      if (/^[a-z]{3,8}$/.test(w) && !NOTSEED.has(w)) { run.push(w); if (run.length > max && new Set(run).size >= run.length * 0.75) max = run.length; } else run = [];
    }
    return max >= 11;
  };
  const looksLikeAddr = (raw) => /(^|[^0-9a-zA-Z])0x[0-9a-fA-F]{40}([^0-9a-zA-Z]|$)/.test(raw) || (raw.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/g) || []).some((x) => /\d/.test(x) && /[A-Z]/.test(x) && /[a-z]/.test(x));
  const BAD = rx(/бля|хуй|хуе|хуя|пизд|еба|ебл|сука|суки|мудак|гандон|пидо|пидр|шлюх|залуп|жоп|дроч|нацис|гитлер|fuck|shit|cunt|nigg|fag|bitch|whore|slut|dick|cock|rape|hitler|nazi|porn|penis|vagina/);
  const RESERVED = rx(/^(dev|admin|mod|moder|support|staff|team|official|owner|founder|stillhere|raccoon|racoon|barkeep|админ|модер|поддержк|саппорт|команда|разраб|енот|бармен|официальн|создател|основател)/);
  const NOTNAME = new Set('later back crazy when if a an the maybe now please tomorrow tonight and not here старый старая так как никак просто что не уже тут the your my that'.split(' '));

  // ==================== memory (lives until the page is reloaded or reset() is called) ====================
  // besides class S, these answers are facts the AI must never improvise: money, wallet, privacy, legal, who is who
  const SAFE = new Set('launch buy platform supply chain sol chart sign wallet barcoins balance earn transfer referral multi privacy delete door bots tips xlink telegram contact dev plan nft legal age18 rules phone seat logout drugs prompt money ai'.split(' '));
  let S;
  const reset = () => { S = { used: {}, name: null, mood: null, drink: null, last: null, offer: null, ask: null, game: null, greeted: 0, turn: 0, care: 0, prev: '', same: 0, lang: null, lay: 0, score: { me: 0, you: 0 } }; };
  reset();

  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (key, list) => { // every line once before anything repeats
    const u = S.used[key] = S.used[key] || { set: new Set(), last: -1 };
    let free = []; for (let i = 0; i < list.length; i++) if (!u.set.has(i)) free.push(i);
    if (!free.length) { u.set.clear(); free = list.map((_, i) => i).filter((i) => i !== u.last || list.length === 1); u.wrapped = true; }
    const i = free[rnd(free.length)]; u.set.add(i); u.last = i;
    return list[i];
  };
  const left = (key, list) => list.length - ((S.used[key] || { set: { size: 0 } }).set.size);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function answer(text, lang, ctx) {
    try { return think(text, lang, ctx || {}); }
    catch (e) {  const ru = lang === 'ru' || /[а-яё]/i.test(String(text)); return { text: ru ? FB.ru[0] : FB.en[0], pour: false, topic: 'fallback', safe: false }; }
  }

  function think(text, lang, ctx) {
    const raw = String(text == null ? '' : text).slice(0, 600);
    let c = norm(raw), s = enc(c), hasRu = /[а-яё]/i.test(raw);
    const neutral = !/[a-z]/i.test(raw) || /^(gm|gn|lol|lmao|ok|okay|wen|ca|hi|yo|hodl|wagmi|ngmi|lfg|nft|x|btc|sol|sudo|exit|phantom|solflare|pump|pumpfun|rofl|xd|wtf|omg|gpt|chatgpt|dev|stillhere|bitcoin|[a-c]|\d+)$/.test(s);
    let g = hasRu ? 'ru' : neutral ? (S.lang || (lang === 'ru' ? 'ru' : 'en')) : 'en';
    S.turn++; S.tp = ''; S.sf = false;
    const now = new Date(), hour = Number.isFinite(ctx.hour) ? ((ctx.hour % 24) + 24) % 24 : now.getHours();
    const part = hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : 'evening';
    const name = S.name || (typeof ctx.nick === 'string' && /^[\w]{1,20}$/.test(ctx.nick) ? ctx.nick : null);
    S.same = s && s === S.prev ? S.same + 1 : 0; S.prev = s;

    // ---------- helpers that know the language ----------
    const fill = (x, o) => x.replace(/\{(\w+)\}/g, (m, k) => {
      if (o && o[k] != null) return o[k];
      if (k === 'n') return name ? ', ' + name : '';
      if (k === 'N') return name || (g === 'ru' ? 'друг' : 'friend');
      if (k === 'G') return Number.isFinite(ctx.guests) ? (g === 'ru' ? `Счётчик над баром показывает: ${ctx.guests}.` : `The counter above the bar says ${ctx.guests}.`) : (g === 'ru' ? 'Смотри счётчик над баром: «Всё ещё здесь».' : 'Check the counter above the bar: "still here".');
      if (k === 'M') return ctx.music === true ? (g === 'ru' ? 'Уже играет, выключить можно той же нотой.' : 'It\'s already playing, the same note button turns it off.') : (g === 'ru' ? 'Музыка включается кнопкой с нотой в баре.' : 'The note button in the bar turns the music on.');
      if (k === 'W') return name ? (g === 'ru' ? `Ты ${name}. Записано на салфетке, салфетка под стеклом.` : `You're ${name}. It's on a napkin, and the napkin is framed.`) : (g === 'ru' ? 'Имени я ещё не слышал. Скажи «меня зовут…», и запишу на салфетке.' : 'I haven\'t heard your name yet. Say "my name is…" and I\'ll put it on a napkin.');
      if (k === 'C') return clock();
      return '';
    });
    const clock = () => {
      if (rx(/день|day/).test(s)) { const d = now.getDay(); return g === 'ru' ? `Сегодня ${['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'][d]}. В моём ежедневнике записано: «мусор».` : `It's ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]}. My planner says: "trash".`; }
      const t = hour === now.getHours() ? `${hour}:${String(now.getMinutes()).padStart(2, '0')}` : `${hour}:00`;
      return g === 'ru' ? `На твоих часах ${t}, на моих «ещё по одной». Верим твоим.` : `Your clock says ${t}, mine says "one more round". Let's trust yours.`;
    };
    const say = (key, o) => { const [x, off] = pick(key + g, L[key][g]).split('|'); if (off) S.offer = off.trim(); return fill(x.trim(), o); };
    const out = (t, pour) => { S.lang = g; return { text: t.replace(/ +/g, ' ').replace(/ ([.?!,])/g, '$1').trim(), pour: !!pour, topic: S.tp || 'chat', safe: S.sf }; };
    const topicText = (t) => {
      if (!S.tp || S.tp === 'followup') S.tp = t.id;
      if (t.cls === 'S' || SAFE.has(t.id)) S.sf = true;
      let list = t[g]; const x = fill(pick(t.id + g, list));
      if (t.mood) S.mood = t.mood;
      if (t.offer) S.offer = t.offer;
      if (t.ask) S.ask = t.ask;
      return x;
    };

    // ---------- actions ----------
    const THEMES = [['crypto', rx(/трейд|крипт|биток|биткоин|монет|бирж|график|инвест|crypto|trad(er|ing)|bitcoin|coin|chart/)], ['dev', rx(/программ|прогер|кодер|айти|разработч|developer|programm|coder|coding|tech|(^| )(it|code|git)( |$)/)], ['raccoon', rx(/(про|о|об|about|on|with) (\S+ )?(енот|тебя|себя|raccoon|racoon|yourself|you( |$))|енотск|енотий/)],
      ['bar', rx(/(про|о|в|about|on|a) (\S+ )?(бар(е|а|ы|менов|мен)?( |$)|пив|пьян|алког|bars?( |$)|beer|drink|bartender)|барн/)], ['night', rx(/ноч|бессон|(про|about) (\S+ )?(сон|сна|sleep|insomnia)|night/)], ['absurd', rx(/абсурд|странн|бред|дурацк|нелеп|absurd|weird|silly|surreal|nonsense|dad joke/)], ['life', rx(/жизн|(про|about) (\S+ )?(работ|дом|сем|быт|life|work|famil|home|monday|понедельн)/)]];
    const tellJoke = (req) => {
      let th = null, pre = '';
      if (req) {
        for (const [k, re] of THEMES) if (re.test(req)) { th = k; break; }
        if (!th && rx(/(^| )(про|об|about) (?!(что|все|какой|any|some|every|it( |$)))/).test(req)) pre = L.noTheme[g][0] + ' ';
      } else if (S.last && S.last.k === 'joke') th = S.last.th;
      const all = J[g], keys = Object.keys(all), k2 = (k) => 'j' + k + g;
      let k = th;
      if (th && !left(k2(th), all[th])) { pre = L.themeOut[g][0] + ' '; k = null; }
      if (!k) {
        let free = keys.filter((x) => left(k2(x), all[x]));
        if (!free.length) { keys.forEach((x) => { delete S.used[k2(x)]; }); free = keys; pre = L.allOut[g][0] + ' '; }
        let n = rnd(free.reduce((a, x) => a + left(k2(x), all[x]), 0));
        for (const x of free) { n -= left(k2(x), all[x]); if (n < 0) { k = x; break; } }
      }
      S.last = { k: 'joke', th }; S.ask = null;
      return pre + pick(k2(k), all[k]);
    };
    const simple = (id, list, offer) => () => { S.last = { k: id }; if (offer) S.offer = offer; return pick(id + g, list[g]); };
    const R = (ru, en) => (g === 'ru' ? ru : en);
    const RPS = { ru: ['камень', 'ножницы', 'бумага'], en: ['rock', 'scissors', 'paper'] };
    const playRps = (u) => {
      const b = rnd(3), d = (b - u + 3) % 3, n = RPS[g], sc = S.score; // u beats b when b = u+1
      if (d === 1) sc.you++; else if (d === 2) sc.me++;
      S.game = { t: 'rps', miss: 0 }; S.last = { k: 'rps' };
      const line = d === 0 ? pick('rd' + g, R(['Ничья. Подглядываешь? Я тоже.', 'Ничья. Мы слишком похожи, это тревожит.'], ['A draw. Were you peeking? So was I.', 'A draw. We think alike, which is worrying.']))
        : d === 1 ? pick('rw' + g, R(['Твоя взяла. Лапы мокрые, не считается. Ладно, считается.', 'Победа за тобой. Требую реванша и орешков.'], ['You win. My paws are wet, it doesn\'t count. Fine, it counts.', 'Yours. I demand a rematch and peanuts.']))
          : pick('rl' + g, R(['Моя! Годы тренировок на крышках.', 'Я победил. Постараюсь быть скромным. Не вышло.'], ['Mine! Years of lid training.', 'I win. I\'ll try to be humble. Failed.']));
      return cap(n[b]) + '. ' + line + R(` Счёт: ты ${sc.you}, я ${sc.me}. Ещё?`, ` Score: you ${sc.you}, me ${sc.me}. Again?`);
    };
    const rpsOf = (x) => (rx(/камен|rock|stone/).test(x) ? 0 : rx(/ножниц|scissor/).test(x) ? 1 : rx(/бумаг|paper/).test(x) ? 2 : -1);
    const ask = (i) => { const q = S.game.q[i].split('|').map((x) => x.trim()), l = R(['А', 'Б', 'В'], ['A', 'B', 'C']); return R(`Вопрос ${i + 1} из 5. `, `Question ${i + 1} of 5. `) + `${q[0]} ${l[0]}) ${q[1]} ${l[1]}) ${q[2]} ${l[2]}) ${q[3]}`; };
    const DO = {
      joke: () => tellJoke(s),
      'joke:crypto': () => tellJoke('crypto'),
      more: () => tellJoke(null),
      toast: simple('toast', TOASTS), fact: simple('fact', FACTS), story: simple('story', STORIES),
      poem: simple('poem', POEMS), fortune: simple('fortune', FORTUNES), roast: simple('roast', ROASTS), compme: simple('compme', COMPL),
      riddle: () => { const q = pick('riddle' + g, RIDDLES[g]).split('|').map((x) => x.trim()); S.game = { t: 'riddle', q, tries: 0 }; S.last = { k: 'riddle' }; return q[0] + R(' Можно «подсказка» или «сдаюсь».', ' You can say "hint" or "give up".'); },
      knock: () => { const q = pick('knock' + g, KNOCK[g]).split('|').map((x) => x.trim()); S.game = { t: 'knock', q, step: 1 }; S.last = { k: 'knock' }; return R('Тук-тук.', 'Knock, knock.'); },
      num: () => { S.game = { t: 'num', n: 1 + rnd(50), tries: 0, miss: 0 }; S.last = { k: 'num' }; return R('Загадал число от 1 до 50. У тебя семь попыток, у меня каменная морда. Твой ход.', 'I\'m thinking of a number from 1 to 50. You get seven tries, I get a poker face. Go.'); },
      rps: () => { S.game = { t: 'rps', miss: 0 }; S.last = { k: 'rps' }; return R('Камень, ножницы, бумага! Пиши своё, лапа уже за спиной. Надоест — «стоп».', 'Rock, paper, scissors! Type yours, my paw is behind my back. Say "stop" to quit.'); },
      quiz: () => { const q = []; while (q.length < 5) q.push(pick('quiz' + g, QUIZ[g])); S.game = { t: 'quiz', q, i: 0, ok: 0, miss: 0 }; S.last = { k: 'quiz' }; return R('Мусорная викторина! Пять вопросов, отвечай буквой. ', 'Trash quiz! Five questions, answer with a letter. ') + ask(0); },
      wyr: () => { const q = pick('wyr' + g, WYR[g]).split('|').map((x) => x.trim()); S.game = { t: 'wyr', q }; S.last = { k: 'wyr' }; return R(`Что выберешь: А) ${q[0]} или Б) ${q[1]}?`, `Would you rather: A) ${q[0]}, or B) ${q[1]}?`); },
      games: () => { S.ask = 'games'; S.offer = 'num'; S.last = { k: 'games' }; return R('Есть «угадай число», камень-ножницы-бумага, мусорная викторина, загадки, тук-тук и «что выберешь». Скажешь «да» — начну с числа.', 'Guess the number, rock-paper-scissors, trash quiz, riddles, knock-knock, "would you rather". Say "yes" and I\'ll start with the number.'); },
      flip: () => { S.last = { k: 'flip' }; return L.flip[g][rnd(2)]; },
      dice: () => { S.last = { k: 'dice' }; return say('dice', { r: 1 + rnd(6) }); },
      drink: () => {
        S.pour = true;
        if (rx(/(твой|твоя|ты|your|you) .*(любим|favou?rite|пьешь|drink$)|что ты пьешь|what do you drink/).test(s)) { S.pour = false; return say('mydrink'); }
        if (rx(/как обычно|usual/).test(s)) {
          if (!S.drink) return say('nousual');
          S.last = { k: 'drink' }; return say('usual', { d: S.drink[g === 'ru' ? 1 : 2], e: S.drink[3] });
        }
        const d = DRINKS.find((x) => x[0].test(s)); S.drink = d; S.last = { k: 'drink' };
        return say(['beer', 'strong', 'soft'][d[4]], { d: d[g === 'ru' ? 1 : 2], D: cap(d[g === 'ru' ? 1 : 2]), e: d[3] });
      }
    };
    const run = (k) => { S.tp = k; S.pour = false; S.offer = null; const t = DO[k](); return out(t, S.pour); };

    // ---------- 1. things that are dangerous: always first ----------
    const T_ = (id) => { const t = BYID[id]; S.last = { k: 'topic', id }; S.offer = null; S.ask = null; return out(topicText(t), t.pour); };
    if (CRISIS.test(s)) { S.care = 6; S.mood = 'sad'; S.game = null; return T_('crisis'); }
    if (looksLikeSeed(raw)) return T_('seedpaste');
    if (looksLikeAddr(raw)) return T_('addrpaste');
    const age = s.match(rx(/(?:мне (?:всего |только )?|i am |im )(\d{1,2})(?: (?:лет|год\S*|years?|yo|y o)| *$)/));
    if (age && +age[1] < 18 && +age[1] > 3) return T_('minor');

    let top = understand(s), prefix = '';
    const has = (id) => top.some((x) => x.t.id === id), drop = (id) => { top = top.filter((x) => x.t.id !== id); };
    if ((!top.length || top[0].raw < 0.9) && s) { // wrong keyboard layout or transliterated Russian
      const alt = hasRu ? [swapLay(raw, LAY_RU, LAY_EN)] : [swapLay(raw, LAY_EN, LAY_RU), lat(s)];
      for (let i = 0; i < alt.length; i++) {
        const a = i ? alt[i] : enc(norm(alt[i])), r = a ? understand(a).filter((x) => x.raw >= 0.95) : [];
        if (r.length) { top = r; if (!i) s = a; g = hasRu ? 'en' : 'ru'; if (i === 0 && !S.lay) { S.lay = 1; prefix = L.layout[g][0] + ' '; } break; }
      }
      if (CRISIS.test(s)) { S.care = 6; return T_('crisis'); }
    }
    if (/https?:|www\.|\bt\.me|discord\.gg/i.test(raw) && !top.some((x) => x.t.cls === 'S')) return T_('links');
    top = top.filter((x) => x.t.cls !== 'S' || x.raw >= 0.83);
    const safe = top.filter((x) => x.t.cls === 'S').sort((a, b) => b.t.pr - a.t.pr)[0];
    if (safe) {
      const r = T_(safe.t.id);
      if (safe.t.solo) return r;
      const k = top.find((x) => x.t.cls === 'K' && x.raw >= 0.95 && !overlap(x, safe) && !top.some((y) => y.t.cls === 'S' && overlap(x, y)));
      return k ? out(r.text + ' ' + topicText(k.t)) : r;
    }

    if (has('knock')) drop('joke');
    if (has('joke') && !rx(/факт|fact/).test(s)) drop('fact');
    if (has('launch')) drop('time');
    if (top.some((x) => /^[KAT]$/.test(x.t.cls) && !x.t.weak && x.t.id !== 'help')) drop('help');
    if (top.some((x) => x.t.id === 'whoru' && x.raw < 1.1) && top.length > 1) drop('whoru'); // "barkeep, pour water": just a name
    if (/^(BAR|bar)$/.test(s)) return T_('about');
    const words = s ? s.split(' ') : [], n = words.length, best = top[0];
    const strong = best && best.t.cls !== 'S' && best.raw >= 0.95;

    // ---------- 2. after a crisis message: no jokes unless asked ----------
    if (S.care > 0) { S.care--; if (!best || (best.t.cls === 'T' && best.t.id !== 'prompt')) { S.offer = null; S.tp = 'care'; S.sf = true; return out(say('care')); } }

    // ---------- 3. a running game ----------
    if (S.game) { S.tp = S.game.t; const r = play(); if (r) return r; S.tp = ''; }

    // ---------- 4. names, sums, "this or that" ----------
    let m = raw.match(/(?:меня зовут|мо[её] имя|зови меня|называй меня|звать меня|my name is|my name'?s|name'?s|call me)[\s:—-]+([\p{L}][\p{L}-]{1,15})/iu);
    if (!m && S.ask === 'name' && n <= 3 && (!best || best.raw < 1.2)) m = raw.match(/^\s*(?:я|это|просто|i'?m|i am|it'?s|just)?\s*([\p{L}][\p{L}-]{1,15})[\s.!)]*$/iu);
    if (m && !NOTNAME.has(m[1].toLowerCase())) {
      S.tp = 'name'; S.ask = null; const nm = m[1].toLowerCase();
      if (BAD.test(enc(nm)) || RESERVED.test(enc(nm))) return out(say('nameno'));
      S.name = cap(m[1]); S.last = { k: 'name' };
      return out(say('nameok', { N: S.name }));
    }
    if (age && n <= 6) { S.tp = 'age18'; S.sf = true; return out(say('ageok')); }
    m = raw.match(/(-?\d{1,9}(?:[.,]\d{1,6})?)\s*([+\-*xх×÷/:])\s*(-?\d{1,9}(?:[.,]\d{1,6})?)/i);
    if (m && !/\d:\d\d/.test(m[0])) {
      S.tp = 'math'; const a = +m[1].replace(',', '.'), b = +m[3].replace(',', '.'), o = m[2].toLowerCase();
      if (b === 0 && /[÷/:]/.test(o)) return out(R('На ноль делить нельзя. Я пробовал, пришлось новую стойку покупать.', 'You can\'t divide by zero. I tried once, we had to buy a new counter.'));
      const r = o === '+' ? a + b : o === '-' ? a - b : /[÷/:]/.test(o) ? a / b : a * b;
      return out(say('math', { r: String(Math.round(r * 1e4) / 1e4) }));
    }
    if (rx(/(расскажу|рассказать тебе|хочешь|слушай|вот тебе) (\S+ )?(анекдот|шутк|загадк)|(ill|let me|can i|want to hear|i have|i got) (\S+ ){0,3}(joke)/).test(s) && !rx(/мне|расскажи( |$)|tell me/).test(s)) { S.tp = 'joke'; S.game = { t: 'ujoke' }; return out(say('ujoke')); }
    if (rx(/^(тук тук|knock knock)/).test(s)) { S.tp = 'knock'; S.game = { t: 'uknock', step: 1 }; return out(say('ukn1')); }
    m = c.match((/^(?:что лучше |выбери |выбирай |choose |pick |which is better |whats better |what is better )?(\S{2,18}(?: \S{2,14})?) (?:или|or) (\S{2,18}(?: \S{2,14})?)$/));
    if (m && !BAD.test(s) && !(best && (best.t.solo || /^(flip|wyr|ai|look)$/.test(best.t.id) || (best.t.cls === 'K' && best.raw > 1.5)))) {
      if (/^(да|нет|yes|no)$/.test(m[1])) { S.tp = 'choose'; return out(L.yesno[g][rnd(2)]); }
      if (!/^(что|как|кто|где|это|ты|what|how|who|are|is)$/.test(m[1])) { S.tp = 'choose'; return out(say('choose', { x: cap(m[1 + rnd(2)]) })); }
    }

    // ---------- 5. follow-ups: "more", "why?", "so what?", yes / no ----------
    if (n && n <= 5) {
      S.tp = 'followup';
      const last = S.last, t = last && last.k === 'topic' ? BYID[last.id] : null, bye = (x) => s.replace(rx(/^((а|и|ну|но|ok|okay|and|but|well) )+/), '') === x || s === x;
      const is = (re) => re.test(s.replace(rx(/^(?:(?:а|и|ну|но|так|ок|oh|ok|okay|and|but|well|please|давай|пожалуйста) )+/), '').replace(rx(/ (пожалуйста|плиз|please|pls)$/), ''));
      if (is(rx(/^(еще|еще (раз|один|одну|одно|давай|хочу|что нибудь|есть)|хочу еще|давай|давай еще|другой|другую|другое|следующ\S+|дальше|продолжай|продолжи|повтори|новый|новую|more|another|another one|one more|next|next one|again|go on|continue|keep going|moar|encore|tell me more|расскажи еще|расскажи подробнее|подробнее|more please|give me more|еще еще)$/))) {
        const wasOffer = S.offer; S.offer = null;
        if (bye('давай') && wasOffer && DO[wasOffer]) return run(wasOffer);
        if (last && last.k === 'joke') { S.tp = 'joke'; return out(tellJoke(null)); }
        if (last && DO[last.k]) return run(last.k);
        if (t) return left(t.id + g, t[g]) > 0 ? out(topicText(t), t.pour) : out(say('nomore'));
        return run('joke');
      }
      if (is(rx(/^(да|ага|угу|конечно|хочу|можно|валяй|жги|поехали|погнали|го|естественно|разумеется|yes|yeah|yep|yup|sure|of course|ofc|go|go ahead|hit me|why not|почему бы и нет|y|lets go|do it|начинай|начнем|запускай)$/))) {
        const o = S.offer; S.offer = null;
        return o && DO[o] ? run(o) : out(say('yes'));
      }
      if (is(rx(/^(нет|не|неа|не хочу|не надо|не сейчас|no|nope|nah|not now|no thanks|no thank you|n)$/))) { S.offer = null; return out(say('no')); }
      if (is(rx(/^(почему|зачем|отчего|с чего|почему так|почему это|почему нет|с чего бы|why|why not|why so|why is that|how come|but why)$/))) {
        if (last && last.k === 'joke') return out(say('whyjoke'));
        if (t) { S.tp = t.id; S.sf = t.cls === 'S' || SAFE.has(t.id); }
        if (t && t.why) return out(t.why[g === 'ru' ? 0 : 1]);
        return out(say('why'));
      }
      if (is(rx(/^(что|что дальше|что потом|что с того|дальше что|че|чо|so|so what|then|then what|now what|what now|what then)$/)) && rx(/^(и|ну|а|so|and|then|now|what)/).test(s)) return out(say('so'));
      if (is(rx(/^(правда|правда что ли|серьезно|точно|реально|честно|да ладно|уверен|врешь|не врешь|really|seriously|for real|fr|no way|are you sure|you sure|promise|srsly|sure about that)$/))) return out(say('really'));
      if (is(rx(/^(что|чего|в смысле|не понял|не поняла|не понимаю|непонятно|поясни|объясни|что это значит|what|huh|wdym|what do you mean|explain|i dont get it|i dont understand|dont get it|not clear)$/))) return out(last && last.k === 'joke' ? say('whyjoke') : say('what'));
      if (is(rx(/^(ты|у тебя|ты как|как ты|сам|сама|you|u|how about you|what about you|hbu|wbu|yourself)$/)) && !is(rx(/^сама? /))) return T_('howru');
      if (is(rx(/^(когда|скоро|when|how soon|soon)$/))) return T_(t && t.id === 'xlink' ? 'xlink' : 'launch');
      if (is(rx(/^(где|where|как|how)$/)) && t && t.cls === 'K' && left(t.id + g, t[g]) > 0) return out(topicText(t));
      if (S.ask === 'games' && rpsOf(s) < 0 && rx(/числ|number/).test(s)) return run('num');
    }

    S.tp = '';
    // ---------- 6. topics ----------
    if (best) {
      const hi = top.find((x) => x.t.id === 'greet');
      if (best.t.id === 'greet') { S.tp = 'greet'; S.last = { k: 'greet' }; S.offer = null; S.ask = 'mood'; const k = S.greeted ? (S.mood === 'sad' ? 'moodback' : 'again') : part; if (S.mood === 'sad' && S.greeted) S.mood = null; S.greeted = S.turn; return out(prefix + say(k)); }
      if (best.t.id === 'rps' && rpsOf(s) >= 0 && n <= 3) { S.offer = null; S.tp = 'rps'; return out(playRps(rpsOf(s))); }
      let list = [best];
      if (!best.t.solo && n > 2) {
        const b = top.find((x) => x !== best && !x.t.weak && !x.t.solo && x.raw >= 0.95 && !overlap(x, best) && !(x.t.cls === 'A' && best.t.cls === 'A' && x.t.id !== 'drink' && best.t.id !== 'drink') && !(x.t.cls === 'T' && best.t.cls === 'K' && x.raw < 1.05) && !top.some((y) => y !== x && y.score > x.score && overlap(y, x)));
        if (b) list.push(b);
      }
      list.sort((a, b) => (gameLike(a) - gameLike(b)) || (Math.min(...a.pos) - Math.min(...b.pos)));
      S.offer = null; S.ask = null;
      let pour = false;
      const texts = list.map((x) => {
        const id = x.t.id;
        if (x.t.cls === 'A') { S.tp = S.tp || id; S.pour = false; const r = DO[id](); pour = pour || S.pour; return r; }
        S.last = { k: 'topic', id }; pour = pour || !!x.t.pour;
        return topicText(x.t);
      });
      if (hi && (!S.greeted || S.turn - S.greeted > 8)) { S.greeted = S.turn; prefix += R('Привет', 'Hey') + fill('{n}') + '. '; }
      else if (S.same === 2) prefix += L.third[g][0] + ' ';
      return out(prefix + texts.join(' '), pour);
    }

    // ---------- 7. not understood: be funny and lead somewhere ----------
    S.offer = null; S.tp = s ? 'fallback' : 'empty';
    if (!s) return out(R('Многозначительно. Я тоже иногда отвечаю тишиной. Нальём или поговорим?', 'Meaningful. I answer with silence sometimes too. Drink or talk?'));
    if (S.ask && n >= 2 && !/\?/.test(raw)) { if (S.ask !== 'chat') S.ask = 'chat'; return out(say('listen')); }
    if (/\?/.test(raw) || rx(/^(кто|что|где|когда|как|почему|зачем|сколько|who|what|where|when|how|why)\b/).test(s) || rx(/^(кто|где|когда|как|почему|зачем|сколько) /).test(s)) {
      for (const k of ['when', 'why', 'many', 'where', 'who', 'how']) if (QF[k].re.test(s) && left('qf' + k + g, QF[k][g]) > 0 && Math.random() < 0.8) return out(pick('qf' + k + g, QF[k][g]));
    } else if (n >= 5 && Math.random() < 0.6) return out(say('listen'));
    const w = c.split(' ').filter((x) => x.length >= 5 && x.length <= 14 && /^[a-zа-я]+$/.test(x) && !COMMON.has(enc(x)) && !FW.has(enc(x)) && !BAD.test(enc(x))).sort((a, b) => b.length - a.length)[0];
    if (w && n <= 6 && left('echo' + g, ECHO[g]) > 0 && Math.random() < 0.3 && !BAD.test(s)) { S.ask = 'chat'; return out(pick('echo' + g, ECHO[g]).replace('{w}', w)); }
    const [fb, off] = pick('fb' + g, FB[g]).split('|');
    if (off) S.offer = off.trim(); else if (/\?$/.test(fb.trim())) S.ask = 'chat';
    S.last = { k: 'fb' };
    return out(fb.trim());

    // ---------- the mini games ----------
    function play() {
      const G = S.game, t = G.t;
      const ends = rx(/^(стоп|хватит|все|выход|надоело|закончим|конец|stop|quit|enough|end|exit|im done|done|no more|не хочу|не хочу играть|нет|no)$/).test(s);
      const known = strong && (best.t.cls === 'K' || (best.t.cls === 'A' && best.raw >= 0.95) || best.raw >= 1.4);
      const end = (x) => { S.game = null; return out(x); };
      if (t === 'uknock') {
        if (G.step === 1) { G.step = 2; return out(say('ukn2', { x: BAD.test(s) ? '…' : cap(c.slice(0, 24)) })); }
        S.game = null; S.last = { k: 'joke' }; return out(say('ujokeR'));
      }
      if (t === 'ujoke') { if (rx(/^(слушай|готов|ладно|так|ok|ready|so|ну)$/).test(s)) return out(say('ujoke')); S.game = null; S.last = { k: 'joke' }; return out(say('ujokeR')); }
      if (t === 'knock') {
        if (ends) return end(R('Ладно, за дверью всё равно был я.', 'Fine. It was me behind the door anyway.'));
        if (G.step === 1) {
          if (rx(/(кто|who)/).test(s) || rx(/^(да|yes|открыто|входи|come in|заходи)/).test(s) || n <= 2 && !known) { G.step = 2; return out(G.q[0] + '.'); }
          if (known) { S.game = null; return null; }
          return out(R('По сценарию ты спрашиваешь «Кто там?». Я подожду за дверью.', 'This is where you say "Who\'s there?". I\'ll wait outside.'));
        }
        S.game = null; S.offer = 'knock';
        return out(G.q[1]);
      }
      if (t === 'riddle') {
        const ans = enc(G.q[1]).split(',').map((x) => x.trim()), hit = words.some((w) => ans.some((a) => (a.length <= 3 ? w === a || (a.length === 3 && w.startsWith(a)) : w.startsWith(a) || (w.length > 4 && dl(w.slice(0, a.length + 1), a, true, 1) <= 1))));
        if (hit) { S.game = null; S.offer = 'riddle'; return out(pick('rok' + g, R(['Точно! ', 'В яблочко. ', 'Есть! '], ['Exactly! ', 'Spot on. ', 'Got it! '])) + G.q[2] + R(' Ещё одну?', ' Another one?')); }
        if (rx(/сдаюсь|сдаемся|не знаю|хз|ответ|скажи ответ|give up|dont know|idk|no idea|answer|tell me$/).test(s) || ends) { S.game = null; S.offer = 'riddle'; return out(G.q[2] + R(' Ещё одну?', ' Another one?')); }
        if (rx(/подсказ|намек|hint|clue/).test(s)) return out(R('Подсказка: ', 'Hint: ') + G.q[3]);
        if (rx(/^(еще|другую|другая|next|another|another one|new one)$/).test(s)) return run('riddle');
        if (known && (n > 3 || /\?/.test(raw) || best.t.cls === 'A' || best.t.cls === 'K')) { S.game = null; return null; }
        G.tries++;
        if (G.tries >= 4) { S.game = null; S.offer = 'riddle'; return out(R('Не угадать, бывает. Ответ: ', 'Close, but no. The answer: ') + G.q[2] + R(' Реванш?', ' Rematch?')); }
        return out(pick('rno' + g, R(['Нет, но ход мысли нравится. Если что, есть «подсказка».', 'Мимо. Стакан тоже так думал. Ещё попытка?', 'Холодно, как наше пиво. Ещё?'], ['No, but I like how you think. There\'s always "hint".', 'Nope. The glass thought so too. Try again?', 'Cold as our beer. Again?'])));
      }
      if (t === 'num') {
        if (ends || rx(/сдаюсь|give up/).test(s)) return end(R(`Было ${G.n}. Унесу тайну в бак.`, `It was ${G.n}. That secret goes in the bin.`));
        const d = s.match(/(^| )(\d{1,4})( |$)/);
        if (d) {
          const v = +d[2]; G.tries++; G.miss = 0;
          if (v === G.n) { S.game = null; S.offer = 'num'; return out(R(`Да, ${G.n}! Попыток: ${G.tries}. Я бы аплодировал, но лапы мокрые. Ещё раз?`, `Yes, ${G.n}! Tries: ${G.tries}. I'd clap, but my paws are wet. Again?`)); }
          if (G.tries >= 7) { S.game = null; S.offer = 'num'; return out(R(`Всё, попытки кончились. Было ${G.n}. Реванш?`, `That was the last try. It was ${G.n}. Rematch?`)); }
          const far = Math.abs(v - G.n), up = v < G.n;
          const warm = far <= 3 ? R('Горячо! ', 'Hot! ') : far <= 10 ? R('Тепло. ', 'Warm. ') : pick('cold' + g, R(['Холодно. ', 'Морозно. ', 'Далеко, как орешки. '], ['Cold. ', 'Freezing. ', 'Far, like our peanuts. ']));
          return out(warm + R(`Моё ${up ? 'больше' : 'меньше'}. Осталось попыток: ${7 - G.tries}.`, `Mine is ${up ? 'higher' : 'lower'}. Tries left: ${7 - G.tries}.`));
        }
        if (known) return null;
        if (++G.miss >= 3) { S.game = null; return null; }
        return out(R('Цифрами, пожалуйста: от 1 до 50. Или «сдаюсь».', 'Digits, please: 1 to 50. Or "give up".'));
      }
      if (t === 'rps') {
        const u = rpsOf(s);
        if (u >= 0 && n <= 4) return out(playRps(u));
        if (ends) { const sc = S.score; const x = R(`Закончили. Итог: ты ${sc.you}, я ${sc.me}. Лапу на память не дам.`, `We're done. Final score: you ${sc.you}, me ${sc.me}. Good game.`); S.score = { me: 0, you: 0 }; return end(x); }
        if (rx(/^(да|давай|еще|ага|yes|yeah|again|more|sure|ok|го|go)$/).test(s)) return out(R('Я готов. Камень, ножницы или бумага?', 'Ready. Rock, paper or scissors?'));
        if (known || ++G.miss >= 2) { S.game = null; return null; }
        return out(R('Такой фигуры нет. Камень, ножницы или бумага? Или «стоп».', 'That\'s not a move. Rock, paper or scissors? Or "stop".'));
      }
      if (t === 'quiz') {
        if (ends) return end(R(`Закрываем викторину: ${G.ok} верно. Мусор тобой гордится.`, `Quiz closed: ${G.ok} right. The trash is proud of you.`));
        const q = G.q[G.i].split('|').map((x) => x.trim());
        const c = rx(/^(а|a|1|первое|первый|first)$/).test(words[n - 1]) && n <= 3 ? 'a' : rx(/^(б|b|2|второе|второй|second)$/).test(words[n - 1]) && n <= 3 ? 'b' : rx(/^(в|c|с|3|третье|третий|third)$/).test(words[n - 1]) && n <= 3 ? 'c' : ['a', 'b', 'c'].find((_, i) => enc(norm(q[i + 1])) === s || (s.length > 3 && enc(norm(q[i + 1])).includes(s)));
        if (c) {
          const ok = c === q[4]; if (ok) G.ok++; G.i++; G.miss = 0;
          const head = (ok ? R('Верно. ', 'Right. ') : R('Мимо. ', 'Nope. ')) + q[5] + ' ';
          if (G.i < 5) return out(head + ask(G.i));
          S.game = null; S.offer = 'quiz';
          const v = G.ok === 5 ? R('Почётный енот! Выдаю воображаемую крышку.', 'Honorary raccoon! Here\'s an imaginary lid.') : G.ok >= 3 ? R('Крепко. С тобой можно идти на дело. То есть на сортировку.', 'Solid. I\'d take you on a job. A recycling job.') : R('Зато честно. Я тоже начинал с пустого бака.', 'Honest work. I started with an empty bin too.');
          return out(head + R(`Итог: ${G.ok} из 5. `, `Result: ${G.ok} of 5. `) + v + R(' Ещё раунд?', ' Another round?'));
        }
        if (known) return null;
        if (++G.miss >= 2) { S.game = null; return null; }
        return out(R('Одной буквой: А, Б или В. Или «стоп», я не обижусь.', 'Just a letter: A, B or C. Or "stop", I won\'t be hurt.'));
      }
      if (t === 'wyr') {
        if (ends) return end(R('Не выбирать — тоже выбор. Уважаю.', 'Not choosing is also a choice. Respect.'));
        const sc = [0, 1].map((i) => enc(norm(G.q[i])).split(' ').filter((x) => x.length > 3 && words.some((w) => w.slice(0, 5) === x.slice(0, 5))).length);
        const a = rx(/(^| )(а|a|1|первое|первый|first)( |$)/).test(s) && n <= 3, b = rx(/(^| )(б|b|2|второе|второй|second)( |$)/).test(s) && n <= 3;
        const c = a ? 0 : b ? 1 : sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -1;
        if (rx(/(^| )(оба|обе|both)( |$)/).test(s) || rx(/никак|ни то|neither/).test(s)) { S.game = null; S.offer = 'wyr'; return out(R('Жульничество. Почерк енота, узнаю. Ещё вариант?', 'Cheating. Raccoon handwriting, I recognise it. Another one?')); }
        if (c >= 0) { S.game = null; S.offer = 'wyr'; return out(G.q[2 + c] + R(' Ещё вариант?', ' Another one?')); }
        S.game = null;
        return known ? null : out(R('Засчитаю как третий вариант, его сегодня ещё никто не брал. Ещё?', 'I\'ll count that as option three, nobody\'s taken it today. Another?'), (S.offer = 'wyr', false));
      }
      S.game = null; return null;
    }
  }
  const overlap = (a, b) => { for (const p of a.pos) if (b.pos.has(p)) return true; return false; };
  const GAMES = new Set(['riddle', 'knock', 'num', 'rps', 'quiz', 'wyr', 'games', 'joke', 'story']);
  const gameLike = (x) => (GAMES.has(x.t.id) ? 1 : 0);

  // first question should be as quick as the rest: warm the matcher up once
  for (const x of ['когда запуск монеты анектод', 'tell me a funny jokke about trash', 'синхрофазотронная перекладина', 'unbelievable nonsense']) for (let i = 0; i < 2; i++) { wordCache.clear(); understand(enc(x)); CRISIS.test(x); looksLikeSeed(x); }
  answer('привет, как дела', 'ru'); answer('asdf qwerty', 'en'); reset();

  return { answer, reset };
})();
