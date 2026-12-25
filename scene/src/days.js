// Special days through the year: what today is, if anything (one name, or null).
// Test with ?day=name (or ?date=m-d, which also moves the rest of the scene's calendar).
//
//   lunar       Lunar New Year (lanterns, a little lion dance)
//   pancake     Shrove Tuesday: Barry flips pancakes          pizza: 9 Feb, Pizza Day (Puedco turns up hoping)
//   pancakepizza both on the same day (9 Feb 2027): confusion
//   valentine   14 Feb                    pig: 1 Mar, National Pig Day (Puedco visits)
//   easter      Easter Sunday (eggs; bunny ears for Nom, who is not a bunny)
//   fools       1 Apr: Nom's harmless pranks, every one of which Barry falls for
//   croc        17 Jun, World Crocodile Day: Greg's party (Greg just sits there, being celebrated)
//   ufo         2 Jul, World UFO Day: a little UFO; is it family? (nobody knows, Nom included)
//   chocolate   7 Jul, World Chocolate Day: cocoa all day
//   elephant    12 Aug, World Elephant Day: Oompha pops in for an inspection
//   teddy       9 Sep, Teddy Bear Day: a fuss is made of Barry
//   pirate      19 Sep, Talk Like a Pirate Day: pirate costumes
//   coffee      1 Oct, International Coffee Day: latte art, a very bouncy Nom
//   friday13    any Friday the 13th: a black cat walks past

export const DAY_NAMES = ['lunar', 'pancake', 'pizza', 'pancakepizza', 'valentine', 'pig', 'easter', 'fools', 'croc', 'ufo',
                          'chocolate', 'elephant', 'teddy', 'pirate', 'coffee', 'friday13'];

// Lunar New Year (the date moves with the moon), as [month (1-12), day] by year
const LUNAR = { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31],
                2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12] };

/** Easter Sunday in year y (the Western date: anonymous Gregorian algorithm) */
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
        g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
        l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
        month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** the special day n falls on, or null (`forced` is the ?day= test name) */
export function specialDay(n, forced) {
  if (forced) return forced;
  const y = n.getFullYear(), m = n.getMonth() + 1, d = n.getDate();
  const shrove = easter(y); shrove.setDate(shrove.getDate() - 47);
  const pancake = sameDay(n, shrove), pizza = m === 2 && d === 9;
  if (pancake && pizza) return 'pancakepizza';
  if (pancake) return 'pancake';
  if (pizza) return 'pizza';
  if (LUNAR[y] && LUNAR[y][0] === m && LUNAR[y][1] === d) return 'lunar';
  if (sameDay(n, easter(y))) return 'easter';
  const fixed = { '2-14': 'valentine', '3-1': 'pig', '4-1': 'fools', '6-17': 'croc', '7-2': 'ufo', '7-7': 'chocolate',
                  '8-12': 'elephant', '9-9': 'teddy', '9-19': 'pirate', '10-1': 'coffee' }[m + '-' + d];
  if (fixed) return fixed;
  if (d === 13 && n.getDay() === 5) return 'friday13';
  return null;
}

/** a line for the phone app's chat, so the buddies know what day it is */
export const DAY_NOTES = {
  lunar: "It's Lunar New Year: red lanterns are up.",
  pancake: "It's Pancake Day (Shrove Tuesday): Barry is making pancakes.",
  pizza: "It's Pizza Day.",
  pancakepizza: "It's Pancake Day AND Pizza Day, which has caused some confusion.",
  valentine: "It's Valentine's Day: there's a card and some hearts.",
  pig: "It's National Pig Day.",
  easter: "It's Easter: there are eggs about. Someone gave Nom bunny ears; Nom is NOT a bunny and is a bit offended.",
  fools: "It's April Fools' Day: Nom is playing harmless pranks and Barry falls for every one.",
  croc: "It's World Crocodile Day: Greg has a party hat and a tiny cake. (Greg is a toy: he doesn't talk or do anything.)",
  ufo: "It's World UFO Day. Nom wonders, quietly, whether any of them are family.",
  chocolate: "It's World Chocolate Day: cocoa all day.",
  elephant: "It's World Elephant Day, so Oompha (the boss) may drop by for an inspection.",
  teddy: "It's Teddy Bear Day: everyone is making a fuss of Barry, who is sincerely moved.",
  pirate: "It's Talk Like a Pirate Day: you're both dressed as pirates.",
  coffee: "It's International Coffee Day: latte art, and Nom is very bouncy.",
  friday13: "It's Friday the 13th: a black cat has been wandering past.",
};
