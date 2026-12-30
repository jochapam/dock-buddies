// Little conversations Barry and Nom have every so often.
//
// Each line: [who, words, Barry's face, Nom's face]
//   who:   'B' (Barry) or 'N' (Nom). Words can be '' for a reaction with no bubble.
//   Barry: normal, happy, sleepy, wonder
//   Nom:   normal, happy, giggle, curious, wonder, groan, sleepy, o   (Nom always laughs at Barry's jokes)
// Optional:
//   when(c): only use this chat when it fits the moment. c has { hour, day (0 = Sunday), month, date, activeMin }
//   then:    an activity to do straight afterwards (e.g. 'stretch', 'refill')
// Keep every bubble short: about 30 characters, two lines at most.

const morning = (c) => c.hour >= 5 && c.hour < 10;
const arvo = (c) => c.hour >= 14 && c.hour < 17;
const evening = (c) => c.hour >= 18 && c.hour < 22;
const late = (c) => c.hour >= 22 || c.hour < 5;
const weekday = (c) => c.day >= 1 && c.day <= 5;
const busy = (c) => c.activeMin >= 50;            // you've been working for a while without a break
const festive = (c) => c.month === 11;                                       // Santa and Christmas talk: December only
const beforeXmas = (c) => c.month === 11 && c.date < 25;
const treeUp = (c) => (c.month === 11) || (c.month === 0 && c.date <= 6);    // 1 Dec - 6 Jan
const xmasDay = (c) => c.month === 11 && c.date === 25;
const nye = (c) => c.month === 11 && c.date === 31;
const newYearsDay = (c) => c.month === 0 && c.date === 1;

export const CHATS = [
  // ---------------- Barry's dad jokes (Nom always laughs) ----------------
  { lines: [['B', 'Why did the coffee call the police?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
            ['B', 'It got mugged.', 'happy', 'normal'], ['N', 'Hahaha! Mugged!', 'happy', 'giggle']] },
  { lines: [['B', 'Barry only drinks coffee on days ending in "y".', 'normal', 'normal'], ['N', '…that\'s every day.', 'normal', 'o'],
            ['B', 'Exactly.', 'happy', 'normal'], ['N', 'Hehehe!', 'happy', 'giggle']] },
  { lines: [['B', 'What do you call a bear with no teeth?', 'normal', 'curious'], ['N', 'Hmm?', 'normal', 'curious'],
            ['B', 'A gummy bear!', 'happy', 'normal'], ['N', 'Hehehe!', 'happy', 'giggle']] },
  { lines: [['B', 'Barry told Greg crocodile joke.', 'normal', 'normal'], ['N', 'Did he laugh?', 'normal', 'curious'],
            ['B', 'Yes, yes, yes... no. Tough crowd. Very snappy.', 'happy', 'normal'], ['N', 'Snappy! Hahaha!', 'happy', 'giggle']] },
  { lines: [['B', 'How do you throw a party in space?', 'normal', 'curious'], ['N', 'Ooh! How?', 'normal', 'wonder'],
            ['B', 'You planet.', 'happy', 'normal'], ['N', 'Hehe! I love space.', 'happy', 'giggle']] },
  { lines: [['B', 'Barry has bean thinking about decaf.', 'normal', 'normal'], ['N', 'And?', 'normal', 'curious'],
            ['B', 'Not Barry\'s cup of tea.', 'happy', 'normal'], ['N', 'Hahaha! Bean!', 'happy', 'giggle']] },
  { lines: [['B', 'Barry is reading book on anti-gravity.', 'normal', 'normal'], ['N', 'Is it good?', 'normal', 'curious'],
            ['B', 'Barry can\'t put it down!', 'happy', 'normal'], ['N', 'Hehehe!', 'happy', 'giggle']] },
  { lines: [['B', 'Why don\'t eggs tell jokes?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
            ['B', 'They\'d crack each other up.', 'happy', 'normal'], ['N', 'Hahaha! Like me!', 'happy', 'giggle']] },
  { lines: [['B', 'What do you call a sleepy dinosaur?', 'normal', 'curious'], ['N', 'What?', 'normal', 'curious'],
            ['B', 'A dino-snore.', 'happy', 'normal'], ['N', 'Hehehe! Zzz…', 'happy', 'giggle']] },
  { lines: [['B', 'Why are teddy bears never hungry?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
            ['B', 'They\'re always stuffed.', 'happy', 'normal'], ['N', 'Hahaha! Barry!', 'happy', 'giggle']] },
  { lines: [['B', 'What\'s an alien\'s favourite drink?', 'normal', 'curious'], ['N', 'Ooh, what?', 'normal', 'wonder'],
            ['B', 'Gravi-tea.', 'happy', 'normal'], ['N', 'Hehehe! Accurate.', 'happy', 'giggle']] },
  { lines: [['B', 'What do you call a lazy kangaroo?', 'normal', 'curious'], ['N', 'What?', 'normal', 'curious'],
            ['B', 'A pouch potato!', 'happy', 'normal'], ['N', 'Hahaha!', 'happy', 'giggle']] },
  { lines: [['B', 'Barry would tell you coffee joke…', 'normal', 'curious'], ['N', '…but?', 'normal', 'curious'],
            ['B', 'It might be a latte to handle.', 'happy', 'normal'], ['N', 'Hehe! A latte!', 'happy', 'giggle']] },
  { lines: [['B', 'Why did the biscuit see a doctor?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
            ['B', 'It was feeling crumby.', 'happy', 'normal'], ['N', 'Hahaha!', 'happy', 'giggle']] },
  { lines: [['B', 'How does the moon cut its hair?', 'normal', 'curious'], ['N', 'How?', 'normal', 'curious'],
            ['B', 'Eclipse it.', 'happy', 'normal'], ['N', 'Hehehe! Eclipse!', 'happy', 'giggle']] },
  { lines: [['B', 'The Trash is Barry\'s favourite app.', 'normal', 'o'], ['N', 'Why??', 'normal', 'o'],
            ['B', 'It\'s always rubbish. Reliable.', 'happy', 'normal'], ['N', 'Hahaha!', 'happy', 'giggle']] },
  { lines: [['B', 'Why did the scarecrow get an award?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
            ['B', 'Outstanding in his field.', 'happy', 'normal'], ['N', 'Hehehe!', 'happy', 'giggle']] },

  // ---------------- Nom's big questions ----------------
  { lines: [['N', 'Barry… where do Zzzs go?', 'normal', 'wonder'], ['B', 'To the Zzz bank. For later.', 'sleepy', 'curious'],
            ['N', 'Smart.', 'happy', 'happy']] },
  { lines: [['N', 'If the universe is expanding…', 'normal', 'wonder'], ['N', '…is my mug getting bigger?', 'normal', 'curious'],
            ['B', 'Only if you believe.', 'happy', 'happy']] },
  { lines: [['N', 'Do stars drink coffee?', 'normal', 'wonder'], ['B', 'That\'s how they stay up all night.', 'happy', 'o'],
            ['N', 'Ohhh.', 'happy', 'o']] },
  { lines: [['N', 'What\'s at the end of the Dock?', 'normal', 'wonder'], ['B', 'The Trash. Don\'t go there.', 'normal', 'o'],
            ['N', 'Noted.', 'normal', 'normal']] },
  { lines: [['N', 'Do you think Greg dreams?', 'normal', 'wonder'], ['B', 'Of very small fish, probably.', 'happy', 'happy'],
            ['N', 'Awww.', 'happy', 'happy']] },
  { lines: [['N', 'Barry, are we inside a computer?', 'normal', 'wonder'], ['B', '…we\'re ON one.', 'wonder', 'o'],
            ['N', 'Whoa.', 'normal', 'o']] },
  { lines: [['N', 'If I\'m an alien here…', 'normal', 'wonder'], ['N', 'are you an alien on my planet?', 'wonder', 'curious'],
            ['B', 'A very cuddly one.', 'happy', 'giggle']] },
  { lines: [['N', 'How many stars are there?', 'normal', 'wonder'], ['B', 'More than all the sand on all the beaches.', 'wonder', 'o'],
            ['N', 'That\'s a lot of sand.', 'normal', 'o']] },
  { lines: [['N', 'Why is coffee better with a friend?', 'normal', 'wonder'], ['B', 'Science can\'t explain it.', 'happy', 'happy'],
            ['N', '', 'happy', 'happy']] },
  { lines: [['N', 'What came first, the mug or the coffee?', 'normal', 'wonder'], ['B', 'Deep. Very deep.', 'wonder', 'normal'],
            ['N', 'Like my thoughts.', 'happy', 'happy']] },
  { lines: [['N', 'Is a hot dog a sandwich?', 'normal', 'curious'], ['B', 'We don\'t talk about that.', 'sleepy', 'o'],
            ['N', '…fair.', 'normal', 'normal']] },
  { lines: [['N', 'Do clouds get tired of floating?', 'normal', 'wonder'], ['B', 'That\'s why it rains. They sit down.', 'happy', 'o'],
            ['N', 'Ohhh.', 'happy', 'happy']] },
  { lines: [['N', 'I counted to infinity once.', 'normal', 'happy'], ['B', 'Really?', 'wonder', 'happy'],
            ['N', 'Twice, actually.', 'happy', 'giggle']] },
  { lines: [['N', 'Does the moon know we\'re looking?', 'normal', 'wonder'], ['B', 'It waves every night.', 'happy', 'curious'],
            ['N', '', 'happy', 'happy']] },
  { lines: [['N', 'Barry, what\'s the meaning of life?', 'normal', 'wonder'], ['B', 'Good coffee and good company.', 'happy', 'curious'],
            ['N', 'And Greg.', 'happy', 'happy'], ['B', 'And Greg.', 'happy', 'happy']] },

  // ---------------- little check-ins with you ----------------
  { when: busy, then: 'stretch',
    lines: [['N', 'Psst… they\'ve been at it a while.', 'normal', 'curious'], ['B', 'Stretch break, everyone!', 'happy', 'happy']] },
  { when: busy,
    lines: [['B', 'Remember to drink some water!', 'normal', 'normal'], ['N', '…and coffee.', 'normal', 'happy'],
            ['B', 'Water first.', 'happy', 'groan']] },
  { when: busy,
    lines: [['N', 'Your eyes might like a little rest.', 'normal', 'curious'], ['B', 'Look out a window for a bit?', 'happy', 'happy']] },
  { lines: [['B', 'You\'re doing great, by the way.', 'happy', 'normal'], ['N', 'The best!', 'happy', 'giggle']] },
  { lines: [['N', 'Shoulders down… deep breath.', 'normal', 'sleepy'], ['B', 'Ahhh. Better.', 'sleepy', 'happy']] },
  { when: weekday,
    lines: [['N', 'We believe in you!', 'normal', 'happy'], ['B', 'Even on Mondays.', 'happy', 'giggle']] },
  { when: (c) => busy(c) && c.hour >= 11 && c.hour < 14, then: 'refill',
    lines: [['B', 'Long morning. Top-up time?', 'normal', 'curious'], ['N', 'On it!', 'normal', 'happy']] },

  // ---------------- time and day ----------------
  { when: morning, lines: [['B', 'Morning! First coffee of the day.', 'happy', 'normal'], ['N', 'The best one.', 'happy', 'happy']] },
  { when: morning, lines: [['N', 'Good morning, sunshine!', 'normal', 'giggle'], ['B', 'Too early for sunshine.', 'sleepy', 'giggle']] },
  { when: (c) => c.day === 1, lines: [['B', 'Monday again.', 'sleepy', 'normal'], ['N', 'Mondays need extra coffee.', 'sleepy', 'curious'],
                                        ['B', 'Agreed.', 'happy', 'happy']] },
  { when: (c) => c.day === 3, lines: [['N', 'Is it Wednesday?', 'normal', 'curious'], ['B', 'Yes, yes, yes. Halfway there!', 'happy', 'giggle']] },
  { when: (c) => c.day === 5, lines: [['N', 'It\'s Friday!!', 'normal', 'giggle'], ['B', 'Weekend mode: loading…', 'happy', 'giggle']] },
  { when: (c) => c.day === 5 && c.hour >= 15, lines: [['B', 'Is it the weekend yet?', 'normal', 'curious'], ['N', 'Almost!!', 'happy', 'giggle']] },
  { when: (c) => c.day === 0 || c.day === 6, lines: [['N', 'Why are we up on the weekend?', 'normal', 'curious'],
                                                     ['B', 'We\'re not working. Just vibing.', 'happy', 'happy']] },
  { when: arvo, lines: [['B', 'Ah, the 3 o\'clock slump.', 'sleepy', 'normal'], ['N', 'Coffee to the rescue!', 'sleepy', 'giggle']] },
  { when: evening, lines: [['N', 'The sky\'s going all orange.', 'normal', 'wonder'], ['B', 'Best time of the day.', 'happy', 'happy']] },
  { when: evening, lines: [['B', 'Long day, hey?', 'sleepy', 'normal'], ['N', 'A good one though.', 'happy', 'happy']] },
  { when: late, lines: [['B', 'Shouldn\'t we all be asleep?', 'sleepy', 'normal'], ['N', 'Five more minutes…', 'sleepy', 'sleepy']] },
  { when: late, lines: [['N', 'It\'s very late…', 'normal', 'sleepy'], ['B', 'Bed soon? We\'ll keep watch.', 'happy', 'sleepy']] },
  // ---------------- weather (from the app) ----------------
  { when: (c) => c.rain, lines: [['N', 'Is the sky… leaking?', 'normal', 'wonder'], ['B', 'It\'s rain. Perfect cocoa weather.', 'happy', 'happy']] },
  { when: (c) => c.rain, lines: [['B', 'Hear that rain?', 'normal', 'normal'], ['N', 'Cosy.', 'happy', 'happy']] },
  { when: (c) => c.hot, lines: [['B', 'Phew. It\'s a scorcher.', 'sleepy', 'normal'], ['N', 'Iced coffee?', 'normal', 'giggle'],
                                 ['B', 'Now you\'re talking.', 'happy', 'happy']] },
  { when: (c) => c.hot, lines: [['N', 'Do I look cool in these?', 'normal', 'happy'], ['B', 'Coolest alien on the Dock.', 'happy', 'giggle']] },
  { when: (c) => c.cold, lines: [['N', 'Brrr… it\'s chilly.', 'normal', 'sleepy'], ['B', 'Good thing we\'re fluffy.', 'happy', 'giggle']] },

  // ---------------- the festive season ----------------
  { when: beforeXmas, lines: [['N', 'Is it nearly Christmas?', 'normal', 'giggle'], ['B', 'Yes, yes, yes. Only a few more sleeps!', 'happy', 'giggle']] },
  { when: festive, lines: [['B', 'Santa hats in summer.', 'happy', 'normal'], ['N', 'The Aussie way!', 'normal', 'giggle']] },
  { when: festive, lines: [['N', 'What should I get Greg?', 'normal', 'wonder'], ['B', 'A tiny Santa hat?', 'happy', 'happy'],
                           ['N', 'PERFECT.', 'happy', 'giggle']] },
  { when: festive, lines: [['B', 'Why does Santa have a garden?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
                           ['B', 'He loves to hoe, hoe, hoe!', 'happy', 'normal'], ['N', 'Hahaha!', 'happy', 'giggle']] },
  { when: festive, lines: [['B', 'What do snowmen eat for breakfast?', 'normal', 'curious'], ['N', 'What?', 'normal', 'curious'],
                           ['B', 'Frosted flakes.', 'happy', 'normal'], ['N', 'Hehehe!', 'happy', 'giggle']] },
  { when: treeUp, lines: [['N', 'Look at the tree lights!', 'normal', 'wonder'], ['B', 'Twinkly.', 'happy', 'happy']] },
  { when: festive, lines: [['N', 'Barry, have you ever met Santa?', 'normal', 'wonder'], ['B', 'Barry met Santa in 1931.', 'normal', 'wonder'],
                           ['N', 'WHAT WAS HE LIKE?!', 'normal', 'wonder'], ['B', 'Barry said red suit would suit him.', 'normal', 'curious'],
                           ['B', 'Before that, it was green.', 'happy', 'o']] },
  { when: festive, lines: [['N', 'What was your best Christmas?', 'normal', 'curious'], ['B', '1968. Astronauts went round moon.', 'normal', 'wonder'],
                           ['N', 'AMAZING!', 'normal', 'giggle'], ['B', 'Barry burned turkey.', 'happy', 'o']] },
  { when: beforeXmas, lines: [['N', 'What do you want for Christmas?', 'normal', 'curious'], ['B', 'Barry wants quiet year.', 'normal', 'curious'],
                           ['N', "That's it?", 'normal', 'curious'], ['B', 'And money back from Vegas.', 'happy', 'giggle']] },
  { when: festive, lines: [['N', 'Should we send Bernard a card?', 'normal', 'curious'], ['B', 'Yes, yes, yes... no.', 'normal', 'o'],
                           ['N', 'Why not?', 'normal', 'curious'], ['B', 'Card has return address.', 'normal', 'curious']] },
  { when: festive, lines: [['N', 'I got you a present!', 'normal', 'giggle'], ['B', 'Barry is pleased.', 'happy', 'giggle'],
                           ['N', "It's pancakes!", 'normal', 'happy'], ['B', 'Barry is very pleased.', 'happy', 'giggle']] },
  { when: (c) => c.month === 11 && c.date === 24, lines: [['N', 'Is Santa coming tonight?!', 'normal', 'wonder'], ['B', 'Barry left out cookies.', 'normal', 'curious'],
                           ['N', 'For Santa?', 'normal', 'curious'], ['B', 'For Barry. Later.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'santa', lines: [['N', 'You make a great reindeer!', 'normal', 'giggle'], ['B', 'Barry is reindeer.', 'normal', 'happy'],
                           ['B', 'Barry did not agree to this.', 'normal', 'giggle']] },
  { when: (c) => c.costume === 'santa', lines: [['B', 'Nom looks like Santa.', 'happy', 'happy'], ['N', 'Ho ho ho! Have you been good?', 'normal', 'giggle'],
                           ['B', 'Mostly.', 'normal', 'curious']] },
  { when: (c) => c.costume === 'santa', lines: [['N', 'Santa Nom is here! What do you wish for?', 'normal', 'giggle'], ['B', 'Barry wishes for nap.', 'normal', 'happy'],
                           ['N', 'Wish granted!', 'happy', 'giggle']] },
  { when: xmasDay, lines: [['N', 'Merry Christmas, Barry!', 'normal', 'giggle'], ['B', 'Merry Christmas, Nom!', 'happy', 'happy']] },
  { when: nye, lines: [['B', 'Any New Year\'s resolutions?', 'normal', 'curious'], ['N', 'More coffee.', 'normal', 'happy'],
                       ['B', 'Excellent plan.', 'happy', 'giggle']] },
  { when: newYearsDay, lines: [['N', 'Happy New Year!', 'normal', 'giggle'], ['B', 'Same coffee, brand new year.', 'happy', 'happy']] },

  { when: (c) => c.costume === 'vampire', lines: [['N', 'What are you meant to be?', 'normal', 'curious'], ['B', 'Barry vants to drink your… coffee.', 'happy', 'o'],
                                                       ['N', 'Hahaha! Scary!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'vampire', lines: [['B', 'Nice wings, Nom.', 'happy', 'normal'], ['N', 'I\'m your bat. Flap flap.', 'normal', 'happy']] },
  { when: (c) => c.costume === 'pirate', lines: [['B', 'Arrr. Pass the coffee, matey.', 'happy', 'normal'], ['N', 'Aye aye, captain!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'pirate', lines: [['N', 'Why do pirates love coffee?', 'normal', 'curious'], ['B', 'Why?', 'wonder', 'normal'],
                                                 ['N', 'It\'s full of… beans? Arrr.', 'normal', 'happy'], ['B', 'Close enough, matey.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'witch', lines: [['N', 'Is my hat on straight?', 'normal', 'curious'], ['B', 'Perfectly witchy.', 'happy', 'happy']] },
  { when: (c) => c.costume === 'witch', lines: [['B', 'Where did you park the broom?', 'normal', 'normal'], ['N', 'Right behind me. Zoom zoom.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'mummy', lines: [['B', 'Why are mummies bad at holidays?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
                                                ['B', 'They can\'t unwind.', 'happy', 'normal'], ['N', 'Hahaha! Unwind!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'mummy', lines: [['N', 'I\'m all wrapped up.', 'normal', 'happy'], ['B', 'Like a little present.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'ghost', lines: [['N', 'Boo!', 'normal', 'happy'], ['B', 'Ahh! Oh. It\'s you.', 'wonder', 'giggle']] },
  { when: (c) => c.costume === 'ghost', lines: [['B', 'What do ghosts drink?', 'normal', 'curious'], ['N', 'What?', 'normal', 'curious'],
                                                ['B', 'Boo-berry juice.', 'happy', 'normal'], ['N', 'Hahaha! Boo-berry!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'traveller', lines: [['N', 'Do you like my fez?', 'normal', 'curious'], ['B', 'Very dashing.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'traveller', lines: [['B', 'Fancy a trip through time?', 'normal', 'curious'], ['N', 'Only if there\'s coffee.', 'normal', 'normal'],
                                                    ['B', 'There\'s always coffee.', 'happy', 'happy']] },
  { when: (c) => c.costume === 'traveller', lines: [['N', 'Barry, your scarf is very long.', 'normal', 'curious'], ['B', 'It\'s exactly as long as it needs to be.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'traveller', lines: [['B', 'Why did the time traveller bring coffee?', 'normal', 'curious'], ['N', 'Why?', 'normal', 'curious'],
                                                    ['B', 'It was about time.', 'happy', 'normal'], ['N', 'Hahaha! About time!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'captain', lines: [['N', 'Where are we going today?', 'normal', 'curious'], ['B', 'Somewhere we\'ve never been.', 'happy', 'wonder']] },
  { when: (c) => c.costume === 'captain', lines: [['B', 'Tea, Earl Grey, hot.', 'normal', 'normal'], ['N', 'Coming right up, Captain!', 'happy', 'happy']] },
  { when: (c) => c.costume === 'captain', lines: [['N', 'More tea, Captain?', 'normal', 'curious'], ['B', 'Make it so.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'captain', lines: [['B', 'Steady as she goes, Nom.', 'normal', 'normal'], ['N', 'Aye, Captain!', 'happy', 'happy']] },
  { when: (c) => c.costume === 'captain', lines: [['N', 'Why do you keep tugging your top?', 'normal', 'curious'], ['B', 'A captain must look his best.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'captain', lines: [['N', 'What\'s the best thing about space?', 'normal', 'curious'], ['B', 'The tea breaks.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'captain', lines: [['B', 'Shall we see what\'s out there?', 'normal', 'wonder'], ['N', 'Yes please!', 'happy', 'happy']] },
  { when: (c) => c.costume === 'captain', lines: [['B', 'And you are?', 'normal', 'curious'], ['N', 'I\'m Nom-ber one!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'devil', lines: [['N', 'Do I look scary?', 'normal', 'curious'], ['B', 'Terrifying.', 'happy', 'normal'], ['N', 'Rawr!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'devil', lines: [['B', 'This coffee is devilishly good.', 'happy', 'normal'], ['N', 'Hehehe!', 'happy', 'giggle']] },
  { when: (c) => c.month === 9 && c.date >= 24, lines: [['N', 'Barry… the pumpkin is looking at me.', 'normal', 'o'],
                                                        ['B', 'It\'s friendly. Mostly.', 'happy', 'o']] },
];

// Little surprises, once in a while. `fx` makes them move to match.
export const SURPRISES = [
  { fx: 'hiccup', lines: [['N', 'hic!', 'normal', 'o'], ['N', 'hic!', 'curious', 'o'], ['B', 'Hold your breath!', 'normal', 'curious'],
                          ['N', '', 'normal', 'sleepy'], ['N', '…hic!', 'happy', 'o'], ['B', 'Ah well.', 'happy', 'giggle']] },
  { fx: 'sneeze', lines: [['N', 'Ah… ah…', 'normal', 'o'], ['N', 'ACHOO!', 'normal', 'sleepy'], ['B', 'Bless you!', 'happy', 'normal'],
                          ['N', 'Thank you.', 'happy', 'happy']] },
  { fx: 'search', then: 'croc', lines: [['N', 'Where\'s Greg?!', 'normal', 'curious'], ['B', 'Behind you.', 'happy', 'curious'],
                                       ['N', 'GREG!', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'captain', fx: 'beam', then: 'croc',
    lines: [['B', 'Prepare to beam Greg aboard.', 'normal', 'normal'], ['N', 'Greg? …Greg!!', 'wonder', 'giggle']] },
];

// Ghost day: every few minutes one of them does a spooky ghost noise (fx 'boo' sways them about while they do)
// Special days (days.js): picked first on their day, before the everyday chats. Same line format as CHATS.
export const DAY_CHATS = {
  lunar: [
    { lines: [['N', 'Happy Lunar New Year!', 'happy', 'happy'], ['B', 'Barry has hung lanterns.', 'happy', 'happy'],
              ['N', 'They\'re so red!', 'wonder', 'wonder'], ['B', 'Red is lucky. Barry needs luck.', 'normal', 'giggle']] },
    { lines: [['N', 'Can we do a lion dance?', 'normal', 'curious'], ['B', 'Yes, yes, yes. Barry will be the back half.', 'normal', 'giggle'],
              ['N', 'You\'re always the back half!', 'happy', 'giggle'], ['B', 'Back half is comfortable.', 'happy', 'happy']] },
    { lines: [['B', 'Barry was in Hong Kong for New Year, 1967.', 'normal', 'curious'], ['N', 'What happened?', 'normal', 'curious'],
              ['B', 'Fireworks. Dumplings. Barry lost a shoe.', 'normal', 'giggle'], ['N', 'You don\'t wear shoes!', 'happy', 'giggle'],
              ['B', 'Not since 1967.', 'normal', 'giggle']] },
  ],
  pancake: [
    { lines: [['B', 'It is Pancake Day.', 'happy', 'normal'], ['N', 'Your favourite day!', 'happy', 'happy'],
              ['B', 'Barry has been training all year.', 'normal', 'giggle']], then: 'pancakes' },
    { lines: [['N', 'How many pancakes is too many?', 'normal', 'curious'], ['B', 'Barry has not found out yet.', 'normal', 'giggle']], then: 'pancakes' },
    { lines: [['B', 'Barry once flipped pancakes for a king.', 'normal', 'curious'], ['N', 'Which king?', 'normal', 'curious'],
              ['B', 'He did not say. He liked pancakes.', 'normal', 'giggle']], then: 'pancakes' },
  ],
  pizza: [
    { lines: [['N', 'It\'s Pizza Day!', 'happy', 'happy'], ['B', 'Barry senses a pig is coming.', 'normal', 'curious']] },
    { lines: [['B', 'Barry ate pizza in Naples, 1944.', 'normal', 'curious'], ['N', 'Was it good?', 'normal', 'curious'],
              ['B', 'Yes, yes, yes. Barry still thinks about it.', 'wonder', 'wonder']] },
  ],
  pancakepizza: [
    { lines: [['N', 'Wait. Pancake Day AND Pizza Day?', 'normal', 'wonder'], ['B', 'Barry has concerns.', 'normal', 'curious'],
              ['N', 'Pizza pancakes?', 'normal', 'curious'], ['B', 'Barry has more concerns.', 'normal', 'giggle']], then: 'pancakes' },
    { lines: [['B', 'Barry will flip pancakes.', 'happy', 'normal'], ['N', 'And pizza?', 'normal', 'curious'],
              ['B', 'Barry will not flip pizza.', 'normal', 'giggle'], ['N', 'Coward!', 'happy', 'giggle']], then: 'pancakes' },
  ],
  valentine: [
    { lines: [['B', 'Barry made Nom a card.', 'normal', 'curious'], ['N', 'Awww! What does it say?', 'wonder', 'wonder'],
              ['B', '"Barry likes Nom adequately."', 'normal', 'normal'], ['N', '…adequately?', 'normal', 'o'],
              ['B', 'More than adequately.', 'happy', 'happy'], ['N', 'Hehe. I love you too, Barry.', 'happy', 'happy']] },
    { lines: [['N', 'Happy Valentine\'s Day!', 'happy', 'happy'], ['B', 'Barry has hearts everywhere.', 'normal', 'giggle'],
              ['N', 'That was me!', 'happy', 'giggle'], ['B', 'Barry suspected.', 'happy', 'happy']] },
    { lines: [['B', 'Barry\'s heart goes thump.', 'normal', 'curious'], ['N', 'Because of me?', 'happy', 'wonder'],
              ['B', 'Because of coffee. Also Nom.', 'happy', 'giggle']] },
  ],
  pig: [
    { lines: [['N', 'It\'s National Pig Day!', 'happy', 'happy'], ['B', 'Barry has ordered pizza for the guest.', 'happy', 'happy']] },
    { lines: [['B', 'Barry wonders if Puedco knows it is his day.', 'normal', 'curious'], ['N', 'He knows. He always knows.', 'happy', 'giggle']] },
  ],
  easter: [
    { lines: [['B', 'Barry got Nom bunny ears.', 'happy', 'normal'], ['N', 'I am NOT a bunny.', 'normal', 'groan'],
              ['B', 'They match.', 'normal', 'groan'], ['N', 'I already HAVE ears!', 'normal', 'groan']] },
    { lines: [['N', 'There are eggs everywhere!', 'normal', 'wonder'], ['B', 'Barry hid them.', 'happy', 'wonder'],
              ['N', 'One\'s on your head.', 'normal', 'giggle'], ['B', 'Barry is bad at hiding.', 'normal', 'giggle']] },
    { lines: [['N', 'Do bunnies really bring eggs?', 'normal', 'curious'], ['B', 'Barry has never asked one.', 'normal', 'curious'],
              ['N', 'Don\'t look at me!', 'normal', 'groan']] },
  ],
  fools: [
    { lines: [['N', 'Barry! Your coffee is decaf!', 'normal', 'wonder'], ['B', 'No.', 'wonder', 'wonder'],
              ['N', 'April Fools!', 'happy', 'giggle'], ['B', 'Barry\'s heart has stopped.', 'normal', 'giggle']] },
    { lines: [['N', 'Barry, there\'s a spider on you!', 'normal', 'wonder'], ['B', 'Where?', 'wonder', 'wonder'],
              ['N', 'April Fools!', 'happy', 'giggle'], ['B', 'Barry fell for it.', 'normal', 'giggle']] },
    { lines: [['N', 'Barry! Bernard is at the door!', 'normal', 'wonder'], ['B', '…', 'wonder', 'wonder'],
              ['N', 'April Fools!', 'happy', 'giggle'], ['B', 'Barry does not joke about Bernard.', 'normal', 'o']] },
    { lines: [['N', 'They cancelled naps.', 'normal', 'normal'], ['B', 'Barry will write a letter.', 'normal', 'normal'],
              ['N', 'April Fools!', 'happy', 'giggle'], ['B', 'Barry was halfway through letter.', 'normal', 'giggle']] },
  ],
  croc: [
    { lines: [['N', 'It\'s World Crocodile Day!', 'happy', 'happy'], ['B', 'Happy Crocodile Day, Greg.', 'happy', 'happy'],
              ['N', 'He says thank you.', 'happy', 'giggle'], ['B', 'Barry heard nothing.', 'normal', 'giggle']] },
    { lines: [['N', 'I made Greg a cake!', 'happy', 'happy'], ['B', 'Greg looks pleased.', 'normal', 'happy'],
              ['N', 'He always looks pleased.', 'happy', 'giggle'], ['B', 'Greg has good teeth for cake.', 'normal', 'giggle']] },
    { lines: [['B', 'Barry met real crocodile once.', 'normal', 'curious'], ['N', 'Was it nice like Greg?', 'normal', 'curious'],
              ['B', 'Yes, yes, yes... no.', 'normal', 'o']] },
  ],
  ufo: [
    { lines: [['N', 'Barry! Is that a UFO?', 'normal', 'wonder'], ['B', 'Barry sees it.', 'wonder', 'wonder'],
              ['N', 'Do you think it\'s… family?', 'normal', 'wonder'], ['B', 'Barry is your family.', 'happy', 'happy']] },
    { lines: [['B', 'Is today Nom\'s day?', 'normal', 'curious'], ['N', 'I don\'t know! Maybe?', 'normal', 'curious'],
              ['B', 'Barry will celebrate just in case.', 'happy', 'giggle']] },
    { lines: [['N', 'I waved at the UFO.', 'happy', 'happy'], ['B', 'Did it wave back?', 'normal', 'curious'],
              ['N', 'It went all wobbly.', 'normal', 'wonder'], ['B', 'Barry thinks that is a yes.', 'happy', 'happy']] },
  ],
  chocolate: [
    { lines: [['N', 'It\'s Chocolate Day!', 'happy', 'happy'], ['B', 'Barry has switched to cocoa.', 'happy', 'happy']] },
    { lines: [['B', 'Barry\'s favourite chocolate is all of it.', 'normal', 'giggle'], ['N', 'Same!', 'happy', 'giggle']] },
    { lines: [['N', 'More marshmallows?', 'normal', 'curious'], ['B', 'Barry never says no to marshmallow.', 'happy', 'happy']] },
  ],
  teddy: [
    { lines: [['N', 'Happy Teddy Bear Day, Barry!', 'happy', 'happy'], ['B', 'Barry did not know.', 'wonder', 'wonder'],
              ['N', 'It\'s YOUR day!', 'happy', 'giggle'], ['B', 'Barry is honoured.', 'happy', 'happy']] },
    { lines: [['N', 'You\'re the best bear.', 'happy', 'happy'], ['B', 'Barry is only bear.', 'normal', 'giggle'],
              ['N', 'Still the best!', 'happy', 'giggle'], ['B', 'Barry is moved.', 'wonder', 'happy']] },
    { lines: [['B', 'Barry was named after a president.', 'normal', 'curious'], ['N', 'President Barry?', 'normal', 'curious'],
              ['B', 'Yes, yes, yes... no. Barry also wondered.', 'normal', 'giggle']] },
  ],
  pirate: [
    { lines: [['N', 'Arrr!', 'happy', 'giggle'], ['B', 'Arrr.', 'normal', 'giggle'],
              ['N', 'You have to mean it!', 'normal', 'groan'], ['B', 'Barry means everything.', 'normal', 'giggle']] },
    { lines: [['B', 'Barry sailed with pirates. Briefly.', 'normal', 'curious'], ['N', 'What happened?', 'normal', 'curious'],
              ['B', 'Seasick. They left Barry in Tortuga.', 'normal', 'giggle']] },
    { lines: [['N', 'Where\'s the treasure, matey?', 'normal', 'curious'], ['B', 'Barry spent it in Vegas.', 'normal', 'o']] },
  ],
  coffee: [
    { lines: [['N', 'It\'s Coffee Day!!!', 'happy', 'happy'], ['B', 'Every day is Coffee Day.', 'normal', 'giggle'],
              ['N', 'But today it\'s OFFICIAL!', 'happy', 'giggle']] },
    { lines: [['B', 'Barry made latte art.', 'happy', 'normal'], ['N', 'A heart!', 'wonder', 'wonder'],
              ['B', 'It was a bear.', 'normal', 'giggle'], ['N', 'Hehe! It\'s a lovely heart.', 'happy', 'giggle']] },
    { lines: [['N', 'How many coffees is this?', 'happy', 'giggle'], ['B', 'Barry stopped counting at four.', 'normal', 'giggle'],
              ['N', 'I feel FANTASTIC!', 'happy', 'giggle']] },
  ],
  friday13: [
    { lines: [['N', 'A black cat! Is that bad luck?', 'normal', 'wonder'], ['B', 'Barry\'s luck cannot get worse.', 'normal', 'giggle']] },
    { lines: [['N', 'It\'s Friday the 13th…', 'normal', 'wonder'], ['B', 'Barry will stay in chair all day.', 'normal', 'normal'],
              ['N', 'You do that every day!', 'happy', 'giggle']] },
    { lines: [['B', 'Barry broke mirror in 1958.', 'normal', 'curious'], ['N', 'Seven years bad luck?', 'normal', 'wonder'],
              ['B', 'Sixty-eight years so far.', 'normal', 'giggle']] },
  ],
};

// Puedco's hellos on his special days (National Pig Day, Pizza Day): picked before his usual ones that day
export const DAY_HELLO = {
  pig: [{ lines: [['P', 'Hi! Is it true? A day for pigs?', 'happy', 'wonder'], ['N', 'Happy Pig Day, Puedco!', 'happy', 'happy'],
                  ['B', 'Barry ordered pizza.', 'happy', 'happy'], ['P', 'This is the best day of my life.', 'wonder', 'giggle']] }],
  pizza: [{ lines: [['P', 'Hi! I heard. Is there pizza?', 'happy', 'wonder'], ['B', 'Barry has pizza.', 'happy', 'happy'],
                    ['P', 'I KNEW it!', 'wonder', 'giggle']] }],
  pancakepizza: [{ lines: [['P', 'Hi! I smelled pizza!', 'happy', 'wonder'], ['B', 'Barry is making pancakes.', 'normal', 'normal'],
                           ['P', '…I like pancakes too.', 'curious', 'giggle']] }],
};

// Oompha's inspection on World Elephant Day ('O' lines; the others are terrified)
export const OOMPHA_INSPECTION = [
  { lines: [['O', 'Surprise inspection.', 'normal', 'wonder'], ['N', 'Mr Oompha! Sir!', 'wonder', 'wonder'],
            ['O', 'Coffee consumption is up 40%.', 'normal', 'o'], ['B', 'Barry can explain.', 'normal', 'o'],
            ['O', 'Don\'t.', 'normal', 'o']] },
  { lines: [['O', 'Happy World Elephant Day.', 'normal', 'wonder'], ['N', 'Happy Elephant Day, sir!', 'wonder', 'wonder'],
            ['O', 'I\'ll be checking the mugs.', 'normal', 'o'], ['B', 'Barry\'s mug is very clean.', 'normal', 'o']] },
];
export const OOMPHA_LEAVING = [
  { lines: [['O', 'Acceptable. Carry on.', 'normal', 'normal'], ['N', 'Phew…', 'sleepy', 'sleepy']] },
  { lines: [['O', 'Satisfactory. For now.', 'normal', 'normal'], ['B', 'Barry needs nap.', 'sleepy', 'sleepy']] },
];

// New Year's Eve: the countdown, one line a second in time with the clock (the 5th item is a line's length), started 11 s
// before midnight, then the cheers as they jump for joy
export const NYE_COUNT = { lines: [
  ['N', 'Here it comes!', 'happy', 'happy', 1], ['N', 'Ten!', 'happy', 'happy', 1], ['B', 'Nine.', 'normal', 'happy', 1],
  ['N', 'Eight!', 'happy', 'happy', 1], ['B', 'Seven.', 'normal', 'happy', 1], ['N', 'Six!', 'happy', 'happy', 1],
  ['B', 'Five.', 'normal', 'happy', 1], ['N', 'Four!', 'happy', 'happy', 1], ['B', 'Three.', 'normal', 'happy', 1],
  ['N', 'Two!', 'happy', 'happy', 1], ['B', 'One.', 'normal', 'happy', 1],
  ['N', 'HAPPY NEW YEAR!!!', 'happy', 'happy', 3.5], ['B', 'Happy New Year, Nom.', 'happy', 'happy', 3],
  ['B', 'Barry has made some resolutions.', 'normal', 'curious'], ['N', 'Ooh! What are they?', 'normal', 'curious'],
  ['B', 'Barry will tell Nom next year.', 'happy', 'normal'], ['N', 'Hahaha! Next year!', 'happy', 'giggle'],
] };

export const BOOS = [
  { fx: 'boo', lines: [['B', 'Boooooo…', 'normal', 'o'], ['N', 'Eek!', 'normal', 'o'], ['N', 'Boo to you too!', 'happy', 'giggle']] },
  { fx: 'boo', lines: [['N', 'Ooooooooh…', 'normal', 'o'], ['B', 'Very spooky, Nom.', 'happy', 'giggle']] },
  { fx: 'boo', lines: [['B', 'Wooooooo…', 'normal', 'normal'], ['N', 'Woooooooo!', 'happy', 'o']] },
  { fx: 'boo', lines: [['N', 'BOO!', 'normal', 'o'], ['B', 'Ahh! My coffee!', 'wonder', 'giggle']] },
  { fx: 'boo', lines: [['B', 'Booo… who wants coffeeee…', 'normal', 'normal'], ['N', 'Meeeeeee…', 'normal', 'happy']] },
  { fx: 'boo', lines: [['N', 'Ooooo… I am the ghost of Nom…', 'normal', 'o'], ['B', 'Spoooky.', 'happy', 'giggle']] },
  { fx: 'boo', lines: [['B', 'Mwahahaha…', 'happy', 'o'], ['N', 'Wrong costume, Barry.', 'normal', 'curious'], ['B', 'Oh. Boooooo…', 'sleepy', 'giggle']] },
  { fx: 'boo', lines: [['N', 'Whoooo…', 'normal', 'o'], ['B', 'Who?', 'wonder', 'normal'], ['N', 'Whooooo knows!', 'happy', 'giggle']] },
];

// Puedco, the visitor (docs/puedco.md: clumsy, silly, fiercely loyal, always up for food, pizza above all; worried about
// pork, so it's always "soy"; his person's oldest friend and night-time guardian, the household's food tester; best friends
// with Pulgoso, who never appears): 'P' lines. He says hello when he turns up and goodbye before he leaves; while he's here,
// the PUEDCO chats that fit the moment join the usual ones.
// (lines marked xmas are picked first on Christmas Day, when he comes over for Christmas)
export const PUEDCO_HELLO = [
  { xmas: true, when: xmasDay, lines: [['P', 'Merry Christmas! I brought a present!', 'happy', 'giggle'], ['N', 'Yay! What is it?', 'happy', 'wonder'],
            ['P', 'It was cookies. Sorry.', 'curious', 'giggle'], ['B', 'Barry appreciates the thought.', 'happy', 'happy']] },
  { xmas: true, when: xmasDay, lines: [['N', 'PUEDCO! On Christmas!', 'wonder', 'wonder'], ['P', 'Merry Christmas! Is there pudding?', 'happy', 'giggle'],
            ['B', 'Barry saved Puedco a big piece.', 'happy', 'happy']] },
  { xmas: true, when: xmasDay, lines: [['P', 'Merry Christmas! Pulgoso says Merry Christmas too!', 'happy', 'happy'], ['N', 'Merry Christmas, Pulgoso!', 'happy', 'giggle']] },
  { lines: [['P', 'Hi! Sorry. Tripped on the way in.', 'curious', 'wonder'], ['N', 'PUEDCO!', 'happy', 'giggle'], ['B', 'Barry is pleased.', 'happy', 'happy']] },
  { lines: [['P', 'Hello! Is that coffee? Is there pizza?', 'curious', 'giggle'], ['B', 'Barry has biscuits somewhere.', 'happy', 'happy']] },
  { lines: [['N', 'Look who it is!', 'wonder', 'wonder'], ['P', 'Surprise! I brought nothing. Sorry.', 'happy', 'giggle'], ['B', 'Puedco is enough.', 'happy', 'happy']] },
  { lines: [['P', 'Hi! Pulgoso says hello.', 'happy', 'happy'], ['N', 'Hello Pulgoso, wherever you are!', 'happy', 'giggle']] },
  { when: (c) => c.day === 2, lines: [['P', "It's Tuesday! I'm here!", 'happy', 'giggle'], ['B', 'Barry noticed.', 'happy', 'happy'], ['N', 'Best day of the week!', 'happy', 'giggle']] },
];
export const PUEDCO_BYE = [
  { xmas: true, when: xmasDay, lines: [['P', 'Best Christmas ever. I have to go home now.', 'happy', 'happy'], ['N', 'Merry Christmas, Puedco!', 'happy', 'giggle'],
            ['B', 'Barry packed Puedco some leftovers.', 'happy', 'happy'], ['P', 'Soy leftovers?', 'curious', 'curious'], ['B', 'All soy.', 'happy', 'happy']] },
  { xmas: true, when: xmasDay, lines: [['P', "I'm so full. I have to roll home.", 'curious', 'giggle'], ['B', 'Merry Christmas, Puedco.', 'happy', 'happy']] },
  { lines: [['P', 'I should go. Thank you for having me.', 'happy', 'happy'], ['N', 'Come back soon!', 'happy', 'happy']] },
  { lines: [['P', 'Bye! Oh, I left crumbs. Sorry.', 'curious', 'giggle'], ['B', 'Barry will deal with crumbs.', 'happy', 'happy']] },
  { lines: [['P', "I have to get back. She'll need me tonight.", 'normal', 'normal'], ['B', 'Important job.', 'happy', 'happy'], ['N', 'Bye, Puedco!', 'happy', 'happy']] },
  { lines: [['P', 'Bye! Same time next Tuesday?', 'happy', 'happy'], ['N', 'Pinky promise!', 'happy', 'giggle']] },
];
const pEvening = (c) => c.hour >= 18 || c.hour < 5, pMorning = (c) => c.hour >= 5 && c.hour < 11;
export const PUEDCO = [
  { xmas: true, when: xmasDay, lines: [['P', 'Is that a Christmas ham?', 'curious', 'o'], ['B', 'Barry checked. Is soy.', 'happy', 'normal'], ['P', 'Phew! Merry Christmas!', 'happy', 'giggle']] },
  { xmas: true, when: xmasDay, lines: [['P', 'Official food tester. I tested all the Christmas food.', 'happy', 'curious'], ['N', 'All of it?', 'curious', 'wonder'],
            ['P', 'All of it. Sorry.', 'curious', 'giggle']] },
  { xmas: true, when: xmasDay, lines: [['N', 'What did you get for Christmas?', 'curious', 'curious'], ['P', 'Pizza socks! Pulgoso got me pizza socks!', 'happy', 'giggle'],
            ['B', 'Very good socks.', 'happy', 'happy']] },
  { lines: [['P', 'Is anyone eating that?', 'curious', 'curious'], ['N', 'Eating what?', 'curious', 'curious'], ['P', 'Anything.', 'happy', 'giggle']] },
  { lines: [['N', 'How was your trip, Puedco?', 'curious', 'curious'], ['P', 'I fell over twice.', 'curious', 'o'], ['P', 'But I met a nice snail.', 'happy', 'happy']] },
  { lines: [['P', 'Nom, you look nice today.', 'happy', 'happy'], ['N', 'Aww, thank you!', 'happy', 'giggle']] },
  { lines: [['B', 'Puedco wants coffee?', 'happy', 'curious'], ['P', 'Yes please. With a biscuit. Or four.', 'happy', 'giggle']] },
  { lines: [['P', 'I made you a card. I sat on it. Sorry.', 'curious', 'wonder'], ['B', 'Barry likes card anyway.', 'happy', 'happy']] },
  { lines: [['P', 'Do you two need anything?', 'happy', 'happy'], ['N', 'Just you to stay a bit!', 'happy', 'giggle']] },
  { lines: [['N', "What's in your cup, Puedco?", 'curious', 'curious'], ['P', 'Bubble tea! The bubbles are the best bit.', 'happy', 'happy'],
            ['B', 'Barry thinks tea should not have bubbles.', 'normal', 'giggle']] },
  { lines: [['P', 'Oops. I swallowed a pearl whole.', 'curious', 'o'], ['N', 'Are you okay?!', 'wonder', 'wonder'], ['P', 'Yes. It was delicious.', 'happy', 'giggle']] },
  // pizza and fast food
  { lines: [['P', 'If you could have any pizza, what would it be?', 'curious', 'curious'], ['N', 'Space pizza!', 'happy', 'giggle'],
            ['B', 'Barry would have nap pizza.', 'normal', 'curious'], ['P', 'What is nap pizza?', 'curious', 'curious'], ['B', 'Pizza. Then nap.', 'happy', 'giggle']] },
  { lines: [['P', 'I had pizza for breakfast.', 'happy', 'wonder'], ['N', 'Is that allowed?!', 'curious', 'wonder'], ['P', 'I checked. I am the food tester.', 'happy', 'giggle']] },
  { lines: [['N', 'What did you have for lunch?', 'curious', 'curious'], ['P', 'Burger, fries, and a little nap.', 'happy', 'happy'], ['B', 'Barry approves of all three.', 'happy', 'giggle']] },
  { lines: [['P', 'Pineapple on pizza. Yes or no?', 'curious', 'curious'], ['B', 'Barry stays out of this.', 'normal', 'o'], ['N', 'YES!', 'happy', 'giggle'], ['P', 'YES!', 'happy', 'giggle']] },
  { lines: [['P', 'Do you think the moon is a pizza?', 'curious', 'wonder'], ['N', 'I have wondered this.', 'curious', 'curious'], ['B', 'Barry thinks cheese.', 'normal', 'giggle']] },
  // the pork thing (always gently: it's soy)
  { lines: [['N', 'Want a steamed bun, Puedco?', 'happy', 'happy'], ['P', "It's not… pork, is it?", 'curious', 'o'], ['B', 'Barry checked. Is soy.', 'happy', 'normal'], ['P', 'Phew! Yes please!', 'happy', 'giggle']] },
  { lines: [['P', 'Something smells like bacon.', 'curious', 'o'], ['N', "Soy bacon! Totally soy!", 'curious', 'giggle'], ['P', 'Oh good. I love soy.', 'happy', 'happy']] },
  // his job, his person, Pulgoso, holidays
  { lines: [['N', 'What do you do all week, Puedco?', 'curious', 'curious'], ['P', 'I look after her when she sleeps.', 'normal', 'curious'], ['P', 'And I test the food.', 'happy', 'giggle'], ['B', 'Two important jobs.', 'happy', 'happy']] },
  { lines: [['P', 'Official food tester reporting for duty.', 'normal', 'giggle'], ['B', 'Barry has no food.', 'normal', 'curious'], ['P', 'Oh. I will wait.', 'curious', 'giggle']] },
  { lines: [['N', "What's Pulgoso up to?", 'curious', 'curious'], ['P', 'Probably napping. Or looking for snacks.', 'happy', 'happy'], ['B', 'Barry likes Pulgoso already.', 'happy', 'happy']] },
  { lines: [['P', "Pulgoso and I are going on holiday soon.", 'happy', 'wonder'], ['N', 'Where?!', 'wonder', 'wonder'], ['P', "Wherever she goes. And there'll be food.", 'happy', 'giggle']] },
  { lines: [['B', 'Where was best holiday?', 'normal', 'curious'], ['P', 'The one with the pizza.', 'happy', 'happy'], ['N', 'Which one was that?', 'curious', 'curious'], ['P', 'All of them.', 'happy', 'giggle']] },
  { lines: [['P', 'I was here first, you know.', 'normal', 'curious'], ['P', 'I showed you round when you arrived.', 'happy', 'wonder'], ['N', 'You did! You showed us the snack drawer.', 'happy', 'giggle']] },
  { lines: [['P', 'If anyone is mean to you two, tell me.', 'normal', 'wonder'], ['N', 'What would you do?', 'curious', 'curious'], ['P', 'I would be very cross. And sit on them.', 'normal', 'giggle']] },
  { lines: [['P', "You're my best friends. After Pulgoso. And her.", 'happy', 'happy'], ['B', 'Barry is honoured to be third.', 'happy', 'giggle']] },
  { lines: [['P', 'Hmm-hmm-hmm. Hmm-hmm.', 'happy', 'happy'], ['N', 'What song is that?', 'curious', 'curious'], ['P', 'The pizza song. I made it up.', 'happy', 'giggle']] },
  { lines: [['B', 'Puedco is humming again.', 'happy', 'normal'], ['N', 'It means he is happy!', 'happy', 'giggle'], ['P', 'Hmm-hmm. I am.', 'happy', 'happy']] },
  // clumsy
  { lines: [['P', 'My straw is stuck in my nose.', 'curious', 'o'], ['N', 'How?!', 'wonder', 'wonder'], ['P', "I don't know. Help.", 'curious', 'giggle']] },
  { lines: [['P', 'Oops. I sat on a biscuit.', 'curious', 'o'], ['B', 'Barry was saving that.', 'normal', 'curious'], ['P', "It's flat now. Still tastes good.", 'happy', 'giggle']] },
  // the moment
  { when: pMorning, lines: [['P', 'Is it too early for pizza?', 'curious', 'curious'], ['B', 'Barry thinks pizza has no time.', 'normal', 'giggle']] },
  { when: pEvening, lines: [['P', "I'll be on duty soon. Night shift.", 'normal', 'curious'], ['N', 'Keeping her safe!', 'happy', 'happy'], ['P', 'Always.', 'happy', 'happy']] },
  { when: (c) => c.rain, lines: [['P', 'Rainy days are for pizza delivery.', 'happy', 'happy'], ['N', 'And blankets!', 'happy', 'giggle']] },
  { when: (c) => c.cold, lines: [['P', "Brr. My T-shirt isn't warm enough.", 'curious', 'o'], ['B', 'Barry will share scarf.', 'happy', 'happy']] },
  { when: (c) => c.hot, lines: [['P', 'Too hot. Iced bubble tea, please.', 'curious', 'curious'], ['N', 'Coming right up!', 'happy', 'giggle']] },
  { when: festive, lines: [['P', 'Is there Christmas pizza?', 'curious', 'curious'], ['N', 'There should be!', 'wonder', 'wonder'], ['B', 'Barry will look into it.', 'normal', 'happy']] },
  { when: beforeXmas, lines: [['N', 'What do you want for Christmas?', 'curious', 'curious'], ['P', 'Pizza. And a nice hat.', 'happy', 'happy'], ['B', 'Puedco already has nice hat.', 'happy', 'giggle']] },
  { when: (c) => (c.month === 11 && c.date >= 20 && c.date <= 26), lines: [['P', "The ham at Christmas. It's soy, right?", 'curious', 'o'], ['B', 'All soy. Barry promises.', 'happy', 'normal'], ['P', 'Merry Christmas!', 'happy', 'giggle']] },
  { when: (c) => (c.month === 11) || (c.month === 0 && c.date <= 6), lines: [['N', 'I love your sweater, Puedco!', 'wonder', 'wonder'], ['P', 'Thank you! It has snowflakes.', 'happy', 'happy'],
            ['B', 'Barry thinks it is very festive.', 'happy', 'giggle']] },
  { when: (c) => c.costume === 'santa', lines: [['P', 'Nom, can Santa bring pizza?', 'curious', 'curious'], ['N', 'Ho ho ho! Extra cheese!', 'normal', 'giggle']] },
  { when: (c) => c.costume === 'captain', lines: [['P', 'Captain, permission to eat?', 'curious', 'curious'], ['B', 'Make it so.', 'happy', 'giggle']] },
];

// The Vampire Nativity (festive season): little crocheted nativity figures with paper fangs keep turning up and
// terrorising everyone. %s is the one that did it (Mary, Joseph, the angel, Baby Jesus).
// VAMP_SCARES: straight after one jumps out at them. VAMP_CAUGHT: you spotted it and sent it packing first.
export const VAMP_SHRIEKS = ['AAAAAH!', 'EEEEEK!', 'AAAH! FANGS!', 'NOOOO! Not again!'];   // (Nom, the moment it jumps out)
export const VAMP_SCARES = [
  { lines: [['B', 'Barry is not scared.', 'wonder', 'o'], ['N', 'It\'s %s again!', 'normal', 'groan'], ['B', 'Barry saw nothing.', 'normal', 'normal']] },
  { lines: [['B', 'Barry noticed the fangs.', 'wonder', 'o'], ['B', 'Barry is choosing to stay calm.', 'normal', 'groan']] },
  { lines: [['N', 'Who keeps hiding them?!', 'normal', 'curious'], ['B', 'Not Barry.', 'normal', 'curious'], ['B', 'Barry thinks it might be Bernard.', 'wonder', 'curious'],
            ['N', "WHO'S BERNARD?!", 'wonder', 'wonder'], ['B', 'Barry would rather not say.', 'normal', 'o']] },
  { lines: [['N', 'You screamed!', 'normal', 'giggle'], ['B', 'That was a yawn.', 'normal', 'giggle'], ['N', 'A very high yawn.', 'normal', 'giggle']] },
  { lines: [['N', 'Make %s stop looking at me!', 'normal', 'o'], ['B', 'Barry has seen worse. In Vegas.', 'wonder', 'curious']] },
  { lines: [['B', 'Barry is hiding behind his coffee.', 'normal', 'o'], ['B', 'For warmth.', 'normal', 'groan']] },
  { lines: [['B', 'Bernard has fangs too.', 'wonder', 'curious'], ['N', 'WHAT?', 'wonder', 'o'], ['B', 'Barry has said too much.', 'normal', 'o']] },
];
export const VAMP_CAUGHT = [
  { lines: [['N', 'Got you! Bye, %s!', 'happy', 'happy'], ['B', 'Barry is relieved.', 'normal', 'normal']] },
  { lines: [['B', 'Thank you. Barry was not worried.', 'happy', 'normal'], ['N', 'Your paws are shaking.', 'normal', 'giggle']] },
  { lines: [['N', 'Phew! %s is gone.', 'normal', 'happy'], ['B', 'For now.', 'wonder', 'o']] },
];
