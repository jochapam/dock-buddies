// Barry and Nom on the iPhone Home Screen (a widget in the Claude app): their picture and a short chat that changes
// through the day. The chats come from scene/src/chats.js, plus a few for the hours that had only a couple.
// A chat is "B:Barry's line|N:Nom's line|...".
const PICS = "https://raw.githubusercontent.com/jochapam/dock-buddies/e0f0399b8992a640c85fcbc02c766883b80f0ec2/phone-widget/img/";
const WEB = "https://jochapam.github.io/dock-buddies/";   // a tap on the two of them opens Dock Buddies web (in Safari: iOS opens no Home Screen web app from a link)
const ANY = [
  "B:Why did the coffee call the police?|N:Why?|B:It got mugged.|N:Hahaha! Mugged!",
  "N:Barry… where do Zzzs go?|B:To the Zzz bank. For later.|N:Smart.",
  "B:Barry only drinks coffee on days ending in \"y\".|N:…that's every day.|B:Exactly.|N:Hehehe!",
  "N:Do stars drink coffee?|B:That's how they stay up all night.|N:Ohhh.",
  "B:You're doing great, by the way.|N:The best!",
  "B:What do you call a bear with no teeth?|N:Hmm?|B:A gummy bear!|N:Hehehe!",
  "N:Do you think Greg dreams?|B:Of very small fish, probably.|N:Awww.",
  "N:Were you at the moon landing?!|B:Barry knew Neil. Nice man.|N:WHAT?!",
  "B:Barry told Greg crocodile joke.|N:Did he laugh?|B:Yes, yes, yes... no. Tough crowd. Very snappy.|N:Snappy! Hahaha!",
  "N:If I'm an alien here…|N:are you an alien on my planet?|B:A very cuddly one.",
  "B:How do you throw a party in space?|N:Ooh! How?|B:You planet.|N:Hehe! I love space.",
  "N:Shoulders down… deep breath.|B:Ahhh. Better.",
  "N:How many stars are there?|B:More than all the sand on all the beaches.|N:That's a lot of sand.",
  "B:Barry has bean thinking about decaf.|N:And?|B:Not Barry's cup of tea.|N:Hahaha! Bean!",
  "N:Who's Bernard?|B:Barry thinks it is time for nap.|N:Barry?",
  "B:Barry is reading book on anti-gravity.|N:Is it good?|B:Barry can't put it down!|N:Hehehe!",
  "N:Why is coffee better with a friend?|B:Science can't explain it.",
  "B:Remember to drink some water!|N:…and coffee.|B:Water first.",
  "B:Why don't eggs tell jokes?|N:Why?|B:They'd crack each other up.|N:Hahaha! Like me!",
  "N:What came first, the mug or the coffee?|B:Deep. Very deep.|N:Like my thoughts.",
  "B:What do you call a sleepy dinosaur?|N:What?|B:A dino-snore.|N:Hehehe! Zzz…",
  "N:Barry! You were rich once?!|B:Barry lost it all in Vegas.|N:Again?!|B:Yes, yes, yes.",
  "N:Is a hot dog a sandwich?|B:We don't talk about that.|N:…fair.",
  "B:Why are teddy bears never hungry?|N:Why?|B:They're always stuffed.|N:Hahaha! Barry!",
  "N:Do clouds get tired of floating?|B:That's why it rains. They sit down.|N:Ohhh.",
  "B:What's an alien's favourite drink?|N:Ooh, what?|B:Gravi-tea.|N:Hehehe! Accurate.",
  "N:I counted to infinity once.|B:Really?|N:Twice, actually.",
  "N:Were you in Berlin in 1989?|B:Lots of people. Barry couldn't get taxi.",
  "B:What do you call a lazy kangaroo?|N:What?|B:A pouch potato!|N:Hahaha!",
  "N:Your eyes might like a little rest.|B:Look out a window for a bit?",
  "N:Barry, are we inside a phone?|B:…we're ON one.|N:Whoa.",
  "B:Barry would tell you coffee joke…|N:…but?|B:It might be a latte to handle.|N:Hehe! A latte!",
  "N:Barry, what's the meaning of life?|B:Good coffee and good company.|N:And Greg.|B:And Greg.",
  "B:Why did the biscuit see a doctor?|N:Why?|B:It was feeling crumby.|N:Hahaha!",
  "N:If the universe is expanding…|N:…is my mug getting bigger?|B:Only if you believe.",
  "B:How does the moon cut its hair?|N:How?|B:Eclipse it.|N:Hehehe! Eclipse!",
  "N:We believe in you!|B:Yes, yes, yes.",
  "B:Why did the scarecrow get an award?|N:Why?|B:Outstanding in his field.|N:Hehehe!",
];
const HOURS = {
  morning: ["B:Morning! First coffee of the day.|N:The best one.", "N:Good morning, sunshine!|B:Too early for sunshine.",
    "N:BARRY! It's a new day!|B:Barry noticed.", "B:Barry is awake.|N:Your eyes are closed.|B:Barry is awake inside."],
  arvo: ["B:Ah, the 3 o'clock slump.|N:Coffee to the rescue!", "B:Barry needs nap.|N:You just had one!|B:That was practice."],
  evening: ["N:The sky's going all orange.|B:Best time of the day.", "B:Long day, hey?|N:A good one though.",
    "N:What did you do today?|B:Barry sat.|N:And then?|B:Barry kept sitting.", "N:Cocoa time?|B:Yes, yes, yes.|N:With marshmallows!"],
  late: ["B:Shouldn't we all be asleep?|N:Five more minutes…", "N:It's very late…|B:Bed soon? We'll keep watch.",
    "N:Goodnight, Barry.|B:Goodnight, Nom.|N:Goodnight, Greg.", "N:Does the moon know we're looking?|B:It waves every night.",
    "N:Zzz… pancakes…|B:Zzz… yes, yes, yes…"],
};
const WEEK = { 1: "B:Monday again.|N:Mondays need extra coffee.|B:Agreed.", 3: "N:Is it Wednesday?|B:Yes, yes, yes. Halfway there!", 5: "N:It's Friday!!|B:Weekend mode: loading…",
  6: "N:Why are we up on the weekend?|B:We're not working. Just vibing.", 0: "N:What are we doing this Sunday?|B:Very little.|N:Perfect." };
const FESTIVE = [
  "B:Santa hats in summer.|N:The Aussie way!", "N:What should I get Greg?|B:A tiny Santa hat?|N:PERFECT.",
  "B:Why does Santa have a garden?|N:Why?|B:He loves to hoe, hoe, hoe!|N:Hahaha!", "N:Look at the tree lights!|B:Twinkly.",
  "N:You make a great reindeer!|B:Barry is reindeer.|B:Barry did not agree to this.", "B:What do snowmen eat for breakfast?|N:What?|B:Frosted flakes.|N:Hehehe!",
  "N:What was your best Christmas?|B:1968. Astronauts went round moon.|N:AMAZING!|B:Barry burned turkey.", "B:Nom looks like Santa.|N:Ho ho ho! Have you been good?|B:Mostly.",
  "N:Should we send Bernard a card?|B:Yes, yes, yes... no.|N:Why not?|B:Card has return address.", "N:Santa Nom is here! What do you wish for?|B:Barry wishes for nap.|N:Wish granted!",
];
const BEFORE = ["N:Is it nearly Christmas?|B:Yes, yes, yes. Only a few more sleeps!", "N:What do you want for Christmas?|B:Barry wants quiet year.|N:That's it?|B:And money back from Vegas.",
  "N:Have you ever met Santa?|B:Barry met Santa in 1931.|N:WHAT WAS HE LIKE?!|B:Barry said red suit would suit him."];
const SKY = {
  r: ["N:Is the sky… leaking?|B:It's rain. Perfect cocoa weather.", "B:Hear that rain?|N:Cosy.", "N:BARRY! PUDDLES!|B:Barry will watch from here.", "N:Shall we go outside?|B:Yes, yes, yes... no. Wet.", "B:Did you bring umbrella?|N:I brought Greg.|B:Close enough."],
  h: ["B:Phew. It's a scorcher.|N:Iced coffee?|B:Now you're talking.", "N:Do I look cool in these?|B:Coolest alien in town.", "N:It's SO hot!|B:Barry is wearing bear.", "N:Is Vegas this hot?|B:Barry was mostly indoors.", "B:Barry will not be moving today.|N:Because it's hot?|B:Also because it's hot."],
  c: ["N:Brrr… it's chilly.|B:Good thing we're fluffy.", "N:Do you like my scarf?|B:Very dashing.", "B:Cold outside. Warm mug.|N:Best combination!", "N:Should bears be asleep in winter?|B:Barry has been saying this.", "N:Can we share a blanket?|B:Yes, yes, yes."],
};   // rain, hot (30 or more), cold (12 or less): the same rules as in the app
const DAYS = {
  eve: ["N:Is Santa coming tonight?!|B:Barry left out cookies.|N:For Santa?|B:For Barry. Later."],
  xmas: ["N:Merry Christmas, Barry!|B:Merry Christmas, Nom!", "N:I got you a present!|B:Barry is pleased.|N:It's pancakes!|B:Barry is very pleased."],
  nye: ["B:Any New Year's resolutions?|N:More coffee.|B:Excellent plan."],
  newyear: ["N:Happy New Year!|B:Same coffee, brand new year."],
  halloween: ["N:Barry… the pumpkin is looking at me.|B:It's friendly. Mostly.", "B:What do ghosts drink?|N:What?|B:Boo-berry juice.|N:Hahaha! Boo-berry!", "B:Why are mummies bad at holidays?|N:Why?|B:They can't unwind.|N:Hahaha! Unwind!"],
  lunar: ["N:Happy Lunar New Year!|B:Barry has hung lanterns.|N:They're so red!|B:Red is lucky. Barry needs luck.", "N:Can we do a lion dance?|B:Yes, yes, yes. Barry will be the back half.|N:You're always the back half!"],
  pancake: ["B:It is Pancake Day.|N:Your favourite day!|B:Barry has been training all year.", "N:How many pancakes is too many?|B:Barry has not found out yet.", "B:Barry once flipped pancakes for a king.|N:Which king?|B:He did not say. He liked pancakes."],
  pizza: ["N:It's Pizza Day!|B:Barry senses a pig is coming.", "B:Barry ate pizza in Naples, 1944.|N:Was it good?|B:Yes, yes, yes. Barry still thinks about it."],
  pancakepizza: ["N:Wait. Pancake Day AND Pizza Day?|B:Barry has concerns.|N:Pizza pancakes?|B:Barry has more concerns.", "B:Barry will flip pancakes.|N:And pizza?|B:Barry will not flip pizza.|N:Coward!"],
  valentine: ["B:Barry made Nom a card.|N:Awww! What does it say?|B:\"Barry likes Nom adequately.\"|N:…adequately?|B:More than adequately.", "N:Happy Valentine's Day!|B:Barry has hearts everywhere.|N:That was me!|B:Barry suspected.", "B:Barry's heart goes thump.|N:Because of me?|B:Because of coffee. Also Nom."],
  pig: ["N:It's National Pig Day!|B:Barry has ordered pizza for the guest.", "B:Barry wonders if Puedco knows it is his day.|N:He knows. He always knows."],
  easter: ["B:Barry got Nom bunny ears.|N:I am NOT a bunny.|B:They match.|N:I already HAVE ears!", "N:There are eggs everywhere!|B:Barry hid them.|N:One's on your head.|B:Barry is bad at hiding.", "N:Do bunnies really bring eggs?|B:Barry has never asked one.|N:Don't look at me!"],
  fools: ["N:Barry! Your coffee is decaf!|B:No.|N:April Fools!|B:Barry's heart has stopped.", "N:Barry, there's a spider on you!|B:Where?|N:April Fools!|B:Barry fell for it.", "N:They cancelled naps.|B:Barry will write a letter.|N:April Fools!|B:Barry was halfway through letter."],
  croc: ["N:It's World Crocodile Day!|B:Happy Crocodile Day, Greg.|N:He says thank you.|B:Barry heard nothing.", "N:I made Greg a cake!|B:Greg looks pleased.|N:He always looks pleased.", "B:Barry met real crocodile once.|N:Was it nice like Greg?|B:Yes, yes, yes... no."],
  ufo: ["N:Barry! Is that a UFO?|B:Barry sees it.|N:Do you think it's… family?|B:Barry is your family.", "N:I waved at the UFO.|B:Did it wave back?|N:It went all wobbly.|B:Barry thinks that is a yes.", "B:Is today Nom's day?|N:I don't know! Maybe?|B:Barry will celebrate just in case."],
  chocolate: ["N:It's Chocolate Day!|B:Barry has switched to cocoa.", "B:Barry's favourite chocolate is all of it.|N:Same!", "N:More marshmallows?|B:Barry never says no to marshmallow."],
  teddy: ["N:Happy Teddy Bear Day, Barry!|B:Barry did not know.|N:It's YOUR day!|B:Barry is honoured.", "N:You're the best bear.|B:Barry is only bear.|N:Still the best!|B:Barry is moved."],
  pirate: ["N:Arrr!|B:Arrr.|N:You have to mean it!|B:Barry means everything.", "B:Barry sailed with pirates. Briefly.|N:What happened?|B:Seasick. They left Barry in Tortuga.", "N:Where's the treasure, matey?|B:Barry spent it in Vegas."],
  coffee: ["N:It's Coffee Day!!!|B:Every day is Coffee Day.|N:But today it's OFFICIAL!", "B:Barry made latte art.|N:A heart!|B:It was a bear.|N:Hehe! It's a lovely heart.", "N:How many coffees is this?|B:Barry stopped counting at four.|N:I feel FANTASTIC!"],
  friday13: ["N:A black cat! Is that bad luck?|B:Barry's luck cannot get worse.", "N:It's Friday the 13th…|B:Barry will stay in chair all day.|N:You do that every day!"],
};

// ---- which day it is (the same rules as scene/src/days.js) ----
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const clockOf = ctx => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: ctx.timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", hourCycle: "h23" }).formatToParts(new Date(ctx.now))) p[type] = +value; return { day: dayAt(p.year, p.month, p.day), hour: p.hour % 24 }; };
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const LUNAR = { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12] };
const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
  l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), s = h + l - 7 * m + 114; return dayAt(y, Math.floor(s / 31), s % 31 + 1); };
const FIXED = { "2-14": "valentine", "3-1": "pig", "4-1": "fools", "6-17": "croc", "7-2": "ufo", "7-7": "chocolate", "9-9": "teddy", "9-19": "pirate", "10-1": "coffee", "12-24": "eve", "12-25": "xmas", "12-31": "nye", "1-1": "newyear" };
const specialDay = day => { const { year, month, n, weekday } = partsOf(day), pancake = day === easter(year) - 47, pizza = month === 2 && n === 9, moon = LUNAR[year];
  return pancake && pizza ? "pancakepizza" : pancake ? "pancake" : pizza ? "pizza" : moon && moon[0] === month && moon[1] === n ? "lunar" : day === easter(year) ? "easter"
    : FIXED[month + "-" + n] || (n === 13 && weekday === 5 ? "friday13" : month === 10 && n >= 24 ? "halloween" : null); };

// ---- which chat: the day has 9 parts, and each has its own ----
const STARTS = [0, 7, 9, 11, 13, 15, 17, 19, 22];
const partAt = ctx => { const { day, hour } = clockOf(ctx); return day * 9 + STARTS.filter(h => h <= hour).length - 1; };   // 1 number for the day and its part
const festive = day => { const { month, n } = partsOf(day); return month === 12 || (month === 1 && n <= 6); };
// The forecast is kept by the hour (state.wx: the first hour, and r, h, c or - for each), so 1 check early in the day is good for all of it.
const skyOf = (part, wx) => { if (!wx) return null; const slot = part % 9, first = Math.floor(part / 9) * 24 - wx.from, hours = wx.sky.slice(Math.max(0, first + STARTS[slot]), Math.max(0, first + (STARTS[slot + 1] ?? 24))); return ["r", "h", "c"].find(k => hours.includes(k)) || null; };
const chatOf = (part, n, wx) => { const day = Math.floor(part / 9), slot = part % 9, { month, weekday, n: date } = partsOf(day), turn = list => list[(day + n) % list.length];
  if (slot === 0) return HOURS.late[(day + 2 + n) % HOURS.late.length];
  if (slot === 8) return turn(HOURS.late);
  const special = DAYS[specialDay(day)];
  const sky = skyOf(part, wx);
  if (sky && (n === 1 || (n === 0 && !(special && slot % 2 === 1) && (slot === 1 || skyOf(part - 1, wx) !== sky)))) return SKY[sky][(part + n) % SKY[sky].length];   // in the morning, and when it turns
  if (n === 0 && slot === 1 && !special) return turn(HOURS.morning);
  if (special && n === 0 && slot % 2 === 1) return special[((slot - 1) / 2) % special.length];
  if (festive(day) && n % 2 === 0 && slot % 2 === 0) { const list = month === 12 && date < 24 ? [...FESTIVE, ...BEFORE] : FESTIVE; return list[(day * 4 + slot / 2 + n) % list.length]; }
  if (n === 0 && slot === 3 && WEEK[weekday]) return WEEK[weekday];
  if (n === 0 && slot === 5) return turn(HOURS.arvo);
  if (n === 0 && slot === 7) return turn(HOURS.evening);
  return ANY[(part * 7 + n) % ANY.length]; };
const linesOf = chat => chat.split("|").map(l => ({ who: l[0], text: l.slice(2) }));
const picOf = (part, chat, wx) => { const day = Math.floor(part / 9), slot = part % 9, special = specialDay(day), party = special === "nye" || special === "newyear", xmas = festive(day) && !party;
  if (slot === 0 || slot === 8) return xmas ? "xmassleep" : "sleep";
  if (party) return "party";
  const laugh = /Haha|Hehe|Ho ho/.test(chat), sky = { r: "rain", h: "hot", c: xmas ? null : "cold" }[skyOf(part, wx)];   // (the reindeer has no neck free for a scarf)
  if (sky && !/Greg/.test(chat)) return xmas ? "xmas" + sky : sky;
  return xmas ? (laugh ? "xmaslaugh" : "xmas") : /Greg/.test(chat) ? "greg" : laugh ? "laugh" : "day"; };

// ---- the bubbles, and how many fit ----
const rowsOf = (text, max, font) => { const room = Math.floor((max - 22) / (font * (font < 15 ? 0.62 : 0.55))); let rows = 1, at = 0; for (const word of text.split(" ")) { if (at && at + 1 + word.length > room) { rows++; at = word.length; } else at += (at ? 1 : 0) + word.length; } return rows; };
const heightOf = (line, max, font) => rowsOf(line.text, max, font) * Math.ceil(font * 1.2 + 1) + 12;
const tall = (lines, max, font) => lines.reduce((sum, l) => sum + heightOf(l, max, font) + 6, -6);
const pagesOf = (chat, { max, font, room, one }) => { let lines = linesOf(chat); if (one) return lines.map(l => [l]);
  if (tall(lines, max, font) > room) { const short = lines.filter((l, i) => i === 0 || !/^(Why|What|How|Hmm|And|Ooh, what|Ooh! How|…but)\?$/.test(l.text)); if (tall(short, max, font) <= room) lines = short; }   // a joke stays whole without its "Why?"
  const pages = [[]]; for (const l of lines) { const last = pages[pages.length - 1]; if (last.length && tall([...last, l], max, font) > room) pages.push([l]); else last.push(l); } return pages; };
const PLAN = { small: { max: 130, font: 13, room: 72, one: true }, medium: { max: 186, font: 15, room: 130 }, large: { max: 264, font: 15, room: 146 }, extraLarge: { max: 264, font: 15, room: 146 }, extraWide: { max: 290, font: 17, room: 186 } };
const now = ctx => { const s = ctx.state, live = partAt(ctx), mine = s.key === live, part = mine && s.view ? s.view : live, n = mine && !s.view ? s.n : 0, chat = chatOf(part, n, s.wx), pages = pagesOf(chat, PLAN[ctx.family]);
  return { live, part, n, chat, pages, page: mine ? Math.min(s.page[ctx.family] || 0, pages.length - 1) : 0 }; };

const P = (light, dark) => ({ light, dark }), FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const GROUNDS = { night: P("#1B2850", "#121A36"), morning: P("#FFE3CC", "#3A2721"), day: P("#CFE6F2", "#16283A"), evening: P("#DCD5F5", "#292345") };
const DARK = { B: ["#5F432E", "#FFF1DC"], N: ["#82314F", "#FFE8EF"] }, LIGHT = { B: ["#FFF6E6", "#3B2415"], N: ["#FFB9D1", "#4E0F2A"] };

// ---- the little sun, cloud or rain in the large and extra large widgets (the drawings are the widget builder's own) ----
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);   // a line on a grid of 20 x 20
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));   // the weather. kind: clear, partly, cloud, fog, drizzle, rain, snow, storm. cloud, sun, wet: colors
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: SAY[kind] }) : ZStack({ width: s, height: s, label: SAY[kind] }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };
const SAY = { clear: "Clear", partly: "Partly cloudy", cloud: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow", storm: "Storm" };
const KINDS = { s: "clear", p: "partly", o: "cloud", f: "fog", d: "drizzle", r: "rain", n: "snow", t: "storm" };   // state.wx.look has 1 of these letters for each hour
const letterOf = c => (c == null ? "-" : c <= 1 ? "s" : c === 2 ? "p" : c === 3 ? "o" : c <= 48 ? "f" : c <= 57 ? "d" : c <= 67 || (c >= 80 && c <= 82) ? "r" : c <= 86 ? "n" : "t");
const tempOf = ctx => { const { day, hour } = clockOf(ctx), t = ctx.state.wx?.temp?.[day * 24 + hour - ctx.state.wx.from], f = ctx.units.temperature === "fahrenheit"; return t == null ? null : (Math.round(f ? t * 1.8 + 32 : t) || 0) + (f ? "°F" : "°C"); };   // this hour's, in the iPhone's own unit
const lookOf = (part, wx) => { if (!wx?.look) return null; const slot = part % 9, first = Math.floor(part / 9) * 24 - wx.from + STARTS[slot], hours = first < 0 ? "" : wx.look.slice(first, first + (STARTS[slot + 1] ?? 24) - STARTS[slot]);
  return KINDS[["t", "r", "d", "n"].find(k => hours.includes(k)) || hours[Math.floor(hours.length / 2)]] || null; };   // wet if any of this part's hours is (as they are), else its middle

// The city is typed in Edit Widget ("Location"), so the widget needs no permission. "Newcastle NSW" is tried as "Newcastle, NSW" too.
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const cityOf = ctx => String(settingsOf(ctx).location ?? "").trim() || widget.settings.location.default;
const getJson = async (url, what) => { const r = await fetch(url); if (!r.ok) throw new Error("HTTP " + r.status + " for " + what + ": " + (await r.text()).slice(0, 200)); return r.json(); };
const findCity = async typed => { const look = async name => (await getJson("https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=" + encodeURIComponent(name), "the city")).results?.[0];
  const found = await look(typed), w = typed.split(/\s+/); if (found || typed.includes(",") || w.length < 2) return found;
  const tries = await Promise.all([1, 2].filter(n => w.length > n).map(n => look(w.slice(0, -n).join(" ") + ", " + w.slice(-n).join(" ")))); return tries.find(Boolean); };
const STATES = { "New South Wales": "NSW", Victoria: "VIC", Queensland: "QLD", "Western Australia": "WA", "South Australia": "SA", Tasmania: "TAS", "Australian Capital Territory": "ACT", "Northern Territory": "NT" };
const nameOf = c => c.name + ", " + (c.country_code === "AU" ? STATES[c.admin1] || "Australia" : ["US", "CA"].includes(c.country_code) ? c.admin1 || c.country : c.country || c.country_code || "");
const forecast = async (at, zone) => {
  const { hourly } = await getJson("https://api.open-meteo.com/v1/forecast?latitude=" + at.latitude.toFixed(2) + "&longitude=" + at.longitude.toFixed(2) + "&hourly=temperature_2m,weather_code&past_days=1&forecast_days=4&timezone=" + encodeURIComponent(zone), "the forecast");
  const { time, temperature_2m: temp, weather_code: code } = hourly, [y, m, d] = time[0].split("T")[0].split("-").map(Number);
  const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
  return { place: nameOf(at), from: dayAt(y, m, d) * 24, sky: time.map((_, i) => (wet(code[i]) ? "r" : temp[i] == null ? "-" : temp[i] >= 30 ? "h" : temp[i] <= 12 ? "c" : "-")).join(""), look: time.map((_, i) => letterOf(code[i])).join(""), temp: temp.map(t => (t == null ? null : Math.round(t * 10) / 10)) };
};

widget = {
  layout: 2,
  initialState: { key: 0, n: 0, page: {}, view: 0, wx: null, lost: false },   // key: the part of the day that the taps belong to. A new part starts again with its own chat
  settings: { location: { title: "Location", type: "text", default: "Sydney", reload: true } },
  perSettings: ["wx", "lost"],
  refreshMinutes: 60,   // the weather. iOS decides when it really comes
  leftOut: { small: ["show"], medium: ["show"], large: ["show"] },
  async load(ctx) {   // the forecast from Open-Meteo, hour by hour, from yesterday to 3 days ahead
    try { const at = await findCity(cityOf(ctx)); ctx.state.lost = !at; ctx.state.wx = at ? await forecast(at, ctx.timeZone) : null; }
    catch (e) { console.log(String(e)); }   // the weather service is down: keep the last forecast. No throw: a load() that fails stops the iPhone from installing the widget at all
  },
  timeline(ctx) { const d = new Date(ctx.now), out = [];
    for (let n = 0; n <= 2; n++) for (const h of STARTS) out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000);
    for (let h = 1; h <= 12; h++) out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + h).getTime() + 1000);   // the temperature moves on by the hour, also if iOS loads late
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).slice(0, 28).map(at => ({ at, state: {} })); },
  actions: {
    next(ctx) { const c = now(ctx), s = ctx.state; if (s.key !== c.live) { s.key = c.live; s.n = 0; s.page = {}; s.view = 0; }
      if (c.page < c.pages.length - 1) { s.page = { ...s.page, [ctx.family]: c.page + 1 }; return; }
      if (s.view) s.view = 0; else s.n += 1; s.page = {}; },
    show(ctx, args) { const s = ctx.state, live = partAt(ctx); if (s.key !== live) s.n = 0; s.key = live; s.view = s.view === args.part ? 0 : args.part; s.page = {}; },
  },
  render(ctx) { const f = ctx.family, plan = PLAN[f], c = now(ctx), slot = partAt(ctx) % 9, night = slot === 0 || slot === 8, lines = c.pages[c.page], more = c.page < c.pages.length - 1;
    const ground = GROUNDS[night ? "night" : slot < 2 ? "morning" : slot > 6 ? "evening" : "day"], ink = night ? "#EEF1FF" : P("#2B2433", "#F1EDF7"), W = ctx.width - 32, H = ctx.height - 32;
    const paint = who => night ? DARK[who] : LIGHT[who].map((color, i) => P(color, DARK[who][i]));
    const bubble = l => HStack({ maxWidth: "infinity", frameAlign: l.who === "N" ? "leading" : "trailing" },
      Text(l.text, { font: plan.font, weight: l.who === "N" ? "bold" : "medium", color: paint(l.who)[1], lineGap: 1, lineLimit: 4, textAlign: "leading", padding: { horizontal: 11, vertical: 6 }, background: paint(l.who)[0], cornerRadius: 14 }));
    const talk = VStack({ spacing: 6, maxWidth: "infinity" }, lines.map(bubble));
    const pair = h => Image(PICS + picOf(c.part, c.chat, ctx.state.wx) + ".png", { mode: "fit", media: true, label: night ? "Barry and Nom, asleep" : "Barry and Nom", width: h * 660 / 585, height: h });
    const next = size => Icon(more ? "caret-right" : "chat-circle-dots", { label: more ? "Next line" : "Another chat", font: 17, weight: "semibold", width: size, height: size, color: ground, background: ink, clip: "circle" });
    const tap = (w, h, ...kids) => Button({ action: "next", style: "plain" }, VStack({ spacing: 0, width: w, height: h }, kids));   // a tap on the chat goes on
    const visit = h => Link(WEB, pair(h));   // (not in small: they're too little there, so all of it goes on)
    const root = { containerBackground: { linear: [ground, ground] }, tint: ink, color: ink, design: "rounded", ...FULL };
    if (f === "small") { const h = Math.min(88, H - tall(lines, plan.max, plan.font) - 6);
      return VStack(root, tap(W, H, talk, Spacer({ minLength: 0 }), HStack({ align: "bottom", spacing: 0, width: W, height: h }, pair(h), Spacer({ minLength: 0 }), next(32)))); }
    if (f === "medium") return HStack({ ...root, spacing: 8 }, VStack({ align: "leading", spacing: 0, width: W - 194, height: H }, tap(32, 32, next(32)), Spacer({ minLength: 0 }), visit(Math.min(H - 34, (W - 194) * 585 / 660))),
      tap(186, H, Spacer({ minLength: 0 }), talk, Spacer({ minLength: 0 })));
    const time = part => formatOf(ctx.locale, { hour: "numeric", hour12: ctx.units.hours === 12, timeZone: "UTC" }).format(new Date(STARTS[part % 9] * 3600000));
    const sky = f === "large" || f === "extraLarge", look = sky ? lookOf(partAt(ctx), ctx.state.wx) : null, temp = sky ? tempOf(ctx) : null, tone = (light, dark) => (night ? dark : P(light, dark));
    const stage = (w, h) => HStack({ align: "bottom", width: w, height: h }, visit(Math.min(h, (w - 92) * 585 / 660)), Spacer({ minLength: 0 }),   // beside them: when they next have something new to say
      Button({ action: "next", style: "plain" }, VStack({ align: "trailing", spacing: 2, width: 112, padding: { trailing: 4 } }, look || temp ? HStack({ spacing: 6 }, temp ? Text(temp, { font: 20, weight: "bold", lineLimit: 1, monospacedDigit: true }) : null, look ? skyGlyph(look, 28, tone("#5F7C9C", "#C9D3E6"), tone("#B56A00", "#FFC94D"), tone("#2468B0", "#7FB8F0"), night) : null) : null,
        sky ? Text(ctx.state.wx?.place ? ctx.state.wx.place : ctx.state.lost ? "City not found" : "", { font: 13, lineLimit: 2, minScale: 0.8, textAlign: "trailing", color: { color: ink, opacity: 0.75 }, padding: { bottom: 4 } }) : null, Text("Next chat", { font: 15, lineLimit: 1, color: { color: ink, opacity: 0.75 } }), Text(time(partAt(ctx) + 1), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.75 }), VStack({ padding: { top: 8 }, margin: { trailing: -4 } }, next(40)))));
    const chatBlock = (w, h) =>   // the bubbles keep a fixed room, so a quick second tap never lands on the picture (and opens Safari)
      VStack({ spacing: 0, width: w, height: h }, tap(w, 146, Spacer({ minLength: 0 }), talk, Spacer({ minLength: 0 })), Spacer({ minLength: 8 }), stage(w, h - 156));
    if (f === "large") return VStack(root, chatBlock(W, H));
    const first = part => linesOf(chatOf(part, 0, ctx.state.wx))[0].text;
    const row = (part, h) => { const on = c.part === part && part !== c.live; return Button({ action: "show", args: { part }, style: "plain" }, HStack({ spacing: 12, height: h, maxWidth: "infinity" },
      Text(time(part), { font: 15, width: 56, frameAlign: "leading", lineLimit: 1, minScale: 0.8, color: { color: ink, opacity: 0.75 } }), Text(first(part), { font: 15, weight: on ? "bold" : "medium", lineLimit: 2, lineGap: 1, maxWidth: "infinity", frameAlign: "leading" }),
      Icon("chat-circle-dots", { font: 17, color: ink, hidden: !on, label: "Showing now" }))); };
    const earlier = (n, h) => List({ id: "earlier", spacing: 0 }, Header({ height: 32, padding: { bottom: 4 } }, Text("Earlier", { font: 17, weight: "semibold", lineLimit: 1, maxWidth: "infinity", frameAlign: "leading" })), Array.from({ length: n }, (_, i) => row(c.live - 1 - i, h)));
    if (f === "extraWide") { const w = (W - 32) / 2; return HStack({ ...root, spacing: 32 }, VStack({ spacing: 0, width: w, height: H }, tap(w, 40, HStack({ spacing: 6, width: w, height: 40, padding: { leading: 4 } }, Text("Next chat", { font: 15, color: { color: ink, opacity: 0.75 } }), Text(time(partAt(ctx) + 1), { font: 20, weight: "bold" }), Spacer({ minLength: 0 }), next(40))),
        Spacer({ minLength: 0 }), visit(H - 52)),
      VStack({ spacing: 12, width: w, height: H }, tap(w, 186, Spacer({ minLength: 0 }), talk, Spacer({ minLength: 0 })), VStack({ height: H - 198, maxWidth: "infinity", padding: { horizontal: 4 } }, earlier(2, (H - 230) / 2)))); }
    return VStack({ ...root, spacing: 16 }, chatBlock(W, H - 194), VStack({ height: 178, maxWidth: "infinity", padding: { horizontal: 4 } }, earlier(3, 46)));
  },
  extraWide: ctx => widget.render(ctx),
};









