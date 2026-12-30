// Barry and Nom on the iPhone Home Screen (a widget in the Claude app): their picture and a short chat that changes
// through the day. The chats come from scene/src/chats.js, plus a few for the hours that had only a couple.
// A chat is "B:Barry's line|N:Nom's line|...".
const PICS = "https://raw.githubusercontent.com/jochapam/dock-buddies/e0f0399b8992a640c85fcbc02c766883b80f0ec2/phone-widget/img/";
const WEB = "https://jochapam.github.io/dock-buddies/";   // a tap on the two of them opens Dock Buddies web (in Safari: iOS opens no Home Screen web app from a link)
const ANY = [
  "B:Why did the coffee call the police?|N:Why?|B:It got mugged.|N:Hahaha! Mugged!",
  "N:Barry… where do Zzzs go?|B:To the Zzz bank. For later.|N:Smart.",
  "B:Barry has coffee on days with \"y\" in them.|N:…that's every day.|B:Exactly.|N:Hehehe!",
  "N:Do stars drink coffee?|B:That's how they stay up all night.|N:Ohhh.",
  "B:You're doing great, by the way.|N:The best!",
  "B:What do you call a bear with no teeth?|N:Hmm?|B:A gummy bear!|N:Hehehe!",
  "N:Do you think Greg dreams?|B:Of very small fish, probably.|N:Awww.",
  "N:Were you at the moon landing?!|B:Barry knew Neil. Nice man.|N:WHAT?!",
  "B:Barry told Greg crocodile joke.|N:Did he laugh?|B:Yes, yes, yes... no.|B:Tough crowd. Very snappy.|N:Snappy! Hahaha!",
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
  "B:What do you call a fake noodle?|N:What?|B:An impasta.|N:Hahaha! Impasta!", "B:Why did the bicycle fall over?|N:Why?|B:It was two tired.|N:Hehehe! Like you!", "B:What do you call cheese that isn't yours?|N:What?|B:Nacho cheese.|N:Hahaha!",
  "B:Why can't your nose be 12 inches long?|N:Why?|B:Then it would be a foot.|N:Hehehe! A foot!", "B:What do you call a fish with no eyes?|N:What?|B:Fsh.|N:Hahaha! Fsh!", "B:How do bees get to school?|N:How?|B:On the school buzz.|N:Hehehe! Buzz!", "B:Why did the banana go to doctor?|N:Why?|B:It wasn't peeling well.|N:Hahaha!",
  "B:What's a boomerang that won't come back?|N:What?|B:A stick.|N:Hahaha! A stick!", "B:Why did the golfer bring two pants?|N:Why?|B:In case he got a hole in one.|N:Hehehe!", "B:What has ears but cannot hear?|N:Greg?|B:A cornfield.|N:Hahaha! Also Greg!",
  "B:What do you call a pile of cats?|N:What?|B:A meowtain.|N:Hehehe! I'd climb it!", "B:Why don't skeletons fight each other?|N:Why?|B:They don't have the guts.|N:Hahaha!", "B:What did one wall say to the other?|N:What?|B:Meet you at the corner.|N:Hehehe!",
  "B:Why is the maths book sad?|N:Why?|B:Too many problems.|N:Hahaha! Poor book!", "B:What do you call an alligator in a vest?|N:What?|B:An investigator.|N:Hahaha! Greg needs a vest!", "B:How does a penguin build house?|N:How?|B:Igloos it together.|N:Hehehe!",
  "B:Why did the tomato turn red?|N:Why?|B:It saw the salad dressing.|N:Hahaha! Oh my!", "B:What do clouds wear under their pants?|N:What?|B:Thunderwear.|N:Hahaha! THUNDERWEAR!", "B:What is brown and sticky?|N:Umm… what?|B:A stick.|N:Hehehe! Phew.", "B:Why did the cookie cry?|N:Why?|B:Its mum was a wafer so long.|N:Hehehe! Aww!",
  "B:What do sheep do on sunny days?|N:What?|B:Have a baa-becue.|N:Hahaha! Baaa!", "B:Which bear is always wet?|N:Which?|B:A drizzly bear.|N:Hehehe! Drizzly!", "B:What do you call bear in the rain?|N:Barry?|B:Yes, yes, yes. Wet Barry.|N:Hahaha!", "B:Why did the astronaut need lunch?|N:Why?|B:It was launch time.|N:Hehehe! Lift-off!",
  "B:How do trees get online?|N:How?|B:They log in.|N:Hahaha! Log!", "B:Why was the broom late?|N:Why?|B:It over-swept.|N:Hehehe! Barry does that!", "B:What do you call a singing laptop?|N:What?|B:A Dell.|N:Hehehe! Rolling in it!", "B:Why did the picture go to jail?|N:Why?|B:It was framed.|N:Hahaha! Free the picture!",
  "B:What kind of tree fits in your hand?|N:What kind?|B:A palm tree.|N:Hehehe!", "B:What do you call sad coffee?|N:What?|B:A depresso.|N:Hehehe! Give it a hug!", "B:Barry used to hate facial hair.|N:And now?|B:It grew on Barry.|N:Hahaha! Everywhere!",
  "B:Barry is on a seafood diet.|N:Really?|B:Barry sees food. Barry eats it.|N:Hehehe!", "B:Barry wrote song about tortilla.|N:Can I hear it?|B:It is more of a wrap.|N:Hahaha!", "B:Barry was going to tell time joke.|N:And?|B:Barry already told it tomorrow.|N:Hehe! Wait. What?",
  "B:Barry bought shoes from a thief.|N:WHAT?!|B:Barry wonders what they're laced with.|N:Hehehe!", "B:Barry has a joke about paper.|N:Tell me!|B:It is tear-able.|N:Hahaha! Rip!", "B:Barry has a joke about pizza.|N:Yes?|B:Too cheesy.|N:Hehehe! Puedco would love it!",
  "B:What does a cloud do with an itch?|N:What?|B:Finds a skyscraper.|N:Hahaha!", "B:Where do cows go on Fridays?|N:Where?|B:To the moo-vies.|N:Hehehe! Moo!", "B:What do you give a sick lemon?|N:What?|B:Lemon-aid.|N:Hahaha! Get well, lemon!", "N:Why is it called a building?|N:It's already built!|B:Barry needs to sit down.",
  "N:Do fish know they're wet?|B:Barry never wanted to upset them.", "N:What does the sun do at night?|B:Works in Norway.|N:Busy sun!", "N:Do mirrors ever get tired?|B:Barry's does.", "N:Where does the dark go?|B:Behind the couch.|N:I KNEW it!", "N:Who named the first dog?|B:Someone very lucky.",
  "N:Do spiders like their own webs?|B:They do live there.|N:True. Nice view.", "N:How heavy is a cloud?|B:As heavy as 100 elephants.|N:And it just FLOATS?!", "N:Can a hug run out?|B:Barry has tested. No.", "N:Do plants know our names?|B:The fern knows Barry.|N:What does it say?|B:Very little.",
  "N:What's the oldest thing you own?|B:This chair.|N:What's the newest?|B:Also this chair.", "N:If I close my eyes, are you there?|B:Yes, yes, yes.|N:Just checking!", "N:What if socks are just foot blankets?|B:Barry sees no problem.", "N:Is soup a drink?|B:Barry has seen wars start for less.",
  "N:Are bananas just happy yellow phones?|B:Barry takes all calls on one.", "N:Do snails have a favourite speed?|B:The one they have.", "N:What's behind the moon?|B:More moon.|N:Classic moon.", "N:How long is forever?|B:About one airport queue.", "N:Do birds know it's Monday?|B:Lucky birds. No.",
  "N:Which came first, me or you?|B:Barry came first.|N:And then it got GOOD!|B:Yes, yes, yes.", "N:Is water just boneless ice?|B:Barry has concerns.", "N:Why do we yawn?|B:Barry doesn't kn… aaah.|N:Aaaaah! Stop it!", "N:Can you hear colours?|B:Orange hums a bit.|N:It DOES!",
  "N:Would you rather fly or nap?|B:Nap.|N:You could nap WHILE flying!|B:Barry is listening.", "N:Do ants have weekends?|B:Barry asked one. It kept walking.", "N:Is a cereal a cold soup?|B:Not before coffee, Nom.", "N:How many naps is a lot?|B:Barry will let you know.",
  "N:Am I tall for an alien?|B:Barry has only met one.|N:So I'm the TALLEST!", "N:Where am I from, Barry?|B:The couch, mostly.|N:Hehe! That does feel right.", "N:Did you ever meet Einstein?|B:Barry borrowed his comb.|N:Really?|B:It was like new.", "N:Were you at Woodstock?|B:Barry was looking for parking.",
  "N:Did you know Elvis?|B:He asked where Barry got sideburns.", "N:Did you see the first TV?|B:Yes, yes, yes. Nothing on.", "N:Did you ever meet Picasso?|B:He drew Barry.|N:Did it look like you?|B:Barry had three ears.", "N:Were you in Paris in the 20s?|B:Barry was waiting for table.|N:Did you get one?|B:In 1931.",
  "N:Did you know Amelia Earhart?|B:Lovely woman. Barry gets airsick.", "N:Did you meet The Beatles?|B:They crossed road. Barry waited.", "N:Who had the idea for sliced bread?|B:Barry only said loaf was big.", "N:Did you see Everest climbed in 1953?|B:Barry minded the bags.",
  "N:Did you ever meet the Queen?|B:Yes, yes, yes. Nice dogs.", "N:Were you at the first Olympics on TV?|B:Barry was in the way of the camera.", "N:Did you help build the Opera House?|B:Barry left orange peel on desk.|N:And?|B:They got ideas.", "N:You knew Charlie Chaplin?!|B:Quiet man.",
  "N:What was 1969 like?|B:Loud. Then moon. Then quiet.", "N:Did you play chess with Fischer?|B:Barry fell asleep. He took it as strategy.", "N:You were at the first Super Bowl?!|B:Barry thought it was soup.", "N:Did you see the first computer?|B:Barry leaned on it. Very warm.",
  "N:What did you do in the 80s?|B:Barry had perm.|N:PHOTOS?!|B:Yes, yes, yes... no.", "N:What did you do in the 70s?|B:Flared pants. Barry kept falling over.", "N:What did you do in the 90s?|B:Barry waited for internet to load.|N:Did it?|B:Nearly.",
  "N:You ran a disco?!|B:Barry liked the lamp.|N:The disco ball?|B:Barry called it the lamp.", "N:You owned a hotel?!|B:For one weekend.|N:In Vegas?|B:Yes, yes, yes.", "N:How did you lose the yacht?|B:Barry had two sevens.|N:And?|B:Man had three.", "N:You sold ice in Alaska?!|B:Business was good.|N:HOW?!|B:Barry was polite.",
  "B:Barry bought umbrella factory in 1950.|N:Did it rain?|B:For eleven years.|N:WOW! And then?|B:Vegas.", "N:Want to play cards?|B:For biscuits only.|N:You lost all your biscuits.|B:Barry knows.", "N:Let's flip a coin!|B:Barry is not allowed.|N:Says who?|B:Barry.",
  "B:Barry has not gambled in 40 days.|N:I'm SO proud!|B:Barry bet he'd make it to 41.|N:Barry…", "N:There's a letter for you!|B:From Norway?|N:From the dentist.|B:Barry can breathe again.", "N:Somebody's at the door!|B:Is it large?|N:It's the pizza.|B:Barry was never worried.",
  "N:I saw a very big dog today!|B:Did it ask about Barry?|N:It asked for a sausage.|B:Good.", "N:How much do you owe Bernard?|B:Look. A bird.|N:WHERE?!", "B:If phone rings, Barry is not here.|N:Where are you?|B:Also not there.",
  "N:What was that noise?|B:Barry thinks that might be Bernard.|N:It was the kettle.|B:Barry will wait here.", "N:Knock knock!|B:Who's there?|N:Nom!|B:Nom who?|N:NOM! It's ME!", "N:Knock knock!|B:Barry is comfortable.|N:But it's a joke!|B:Come in, joke.", "N:Let's go on an adventure!|B:Where?|N:The kitchen!|B:Barry will pack.",
  "N:Race you to the fridge!|B:Barry will cheer.", "N:I learned a new dance!|B:Barry is watching.|N:Did you like it?|B:Barry liked the falling part.", "N:I'm going to be an astronaut!|B:Barry thought you were.|N:…oh yeah!", "N:I built a rocket!|B:That is a box.|N:A FAST box!|B:Barry will wear seatbelt.",
  "N:I'm invisible!|B:Barry can hear you.|N:…I'm invisible AND loud!", "N:Business Nom has a meeting!|B:About what?|N:Snacks.|B:Barry will attend.", "N:Business Nom needs those numbers!|B:Seven.|N:Excellent work.", "N:Nurse Nom is here! Where does it hurt?|B:Barry is fine.|N:Bandage for everyone!",
  "N:Goth Nom feels nothing.|B:Biscuit?|N:…Goth Nom feels peckish.", "N:Chef Nom made soup!|B:What is in it?|N:Confidence!|B:Barry tastes it.", "N:Detective Nom has a case!|B:What is missing?|N:My biscuit!|B:Barry has nothing to say.", "N:Captain Nom needs a crew!|B:Barry can be anchor.",
  "N:I wrote you a poem!|B:Barry is ready.|N:Barry. Big. The end.|B:Beautiful.", "N:I drew you!|B:That is potato.|N:It's a very handsome potato.|B:Barry will frame it.", "N:I've been quiet for a whole minute!|B:It was nine seconds.|N:A personal best!",
  "N:Greg wants a story.|B:Does Greg want short one?|N:He wants the LONG one.|B:Greg is brave.", "N:Greg won hide and seek!|B:Greg did not move.|N:That's why he won!", "N:Greg is giving me a look.|B:Greg has one look.|N:And he's giving it to ME.", "B:Greg is on Barry's cushion.|N:He was there first.|B:Barry respects that.",
  "N:Greg says hi!|B:Hello, Greg.|N:He's shy now.", "N:Does Greg like my singing?|B:Greg has not left.|N:He LOVES it!", "N:Who's the best hugger?|B:Greg.|N:Second best?|B:Barry is modest.", "N:Do you like having me around?|B:Yes, yes, yes.|N:Even when I'm loud?|B:Barry has ear fluff.",
  "N:Are we best friends?|B:Barry thought that was clear.|N:I wanted to hear it!", "N:What's your favourite sound?|B:Quiet.|N:And second?|B:Nom.", "N:What makes you happy?|B:Chair. Coffee. Nom.|N:I'm THIRD?|B:Barry saves best for last.", "B:Barry kept you last biscuit.|N:Really?!|B:Barry kept you half of last biscuit.",
  "N:You're my favourite bear.|B:Barry likes having Nom around.", "B:Barry likes this.|N:Likes what?|B:This.|N:Me too.", "N:Can I sit with you?|B:Barry already moved over.", "N:I had a bad dream.|B:Barry is here.|N:Now it's a good one.", "B:How are you today?|N:Me?|B:Barry was asking them.|N:Oh! How ARE you?",
  "N:They picked up their phone again!|B:They missed us.|N:Hi hi hi!", "B:Whatever it is, one thing at a time.|N:Barry is wise.|B:Barry is slow. Works same.", "N:You've got this!|B:Barry agrees. And Barry has seen a lot.", "B:Have you eaten?|N:I have!|B:Barry meant them.|N:Oh. Have a snack!",
  "B:It is fine to do nothing for bit.|N:Barry is an expert.", "N:Who's having a good day?|B:Barry votes them.", "B:Small steps are still steps.|N:Did you tell Neil that?|B:Barry may have.", "N:Give yourself a hug from us!|B:Barry's is the big one.", "B:Unclench jaw. Barry can tell.|N:How does he DO that?",
  "N:Have you smiled today?|B:Barry is smiling.|N:Where?|B:Inside.", "N:Do you ever run?|B:Barry ran once.|N:What happened?|B:Barry arrived tired.", "N:What are you thinking about?|B:Nothing.|N:Wow. How?|B:Years of practice.", "N:Let's exercise!|B:Barry lifts mug.|N:And one! And two!",
  "N:What's your secret talent?|B:Sitting.|N:That's not a secret.", "B:Barry sat on something.|N:Was it my crayon?|B:It was your crayon.|N:Purple suits you.", "B:Barry cannot find glasses.|N:You don't wear glasses.|B:That explains it.", "N:What's for lunch?|B:Barry had lunch.|N:What's for second lunch?|B:Now Barry is hungry.",
  "N:I put sprinkles on everything!|B:On coffee?|N:EVERYTHING.|B:Barry can crunch it.", "N:I made toast!|B:It is black.|N:It's goth toast.", "N:What's in the box?|B:Barry does not open boxes after 1974.", "N:Should we get a pet?|B:Barry has Nom.|N:I have Greg.|B:Then we are full.",
  "N:Shall we clean up?|B:Yes, yes, yes... no.|N:Later?|B:Later is good time.", "N:Barry, you dropped a crumb.|B:Barry is saving it.", "N:What's your favourite chair?|B:Barry loves all chairs equally.|N:Barry.|B:This one.", "N:Puedco ate my homework!|B:You don't have homework.|N:Not ANY MORE!",
  "N:Is Oompha coming today?|B:Sit up straight.|N:Is he HERE?!|B:Barry is only careful.", "N:What would you do with a million dollars?|B:Barry would like not to say.|N:Vegas?|B:Barry said not to say.", "N:What do you miss about the old days?|B:The cake. Bigger slices.", "N:How old ARE you?|B:Barry stopped counting at the good part.",
  "N:Can bears whistle?|B:Pffff.|N:So close!", "N:Tell me a secret!|B:Barry likes your songs.|N:ALL of them?|B:That was the secret.", "N:Look, a feather!|B:Somebody is missing that.|N:I'll keep it safe for them.", "N:I found a very good stick.|B:Barry can see that.|N:It's yours now.|B:Barry is honoured.",
  "B:What do you call a dog magician?|N:What?|B:A labracadabrador.|N:Hahaha! Magic dog!", "B:Why did the duck get a job?|N:Why?|B:To pay its bills.|N:Hehehe! Quack!", "B:What do you call a snail on a ship?|N:What?|B:A snailor.|N:Hahaha! Ahoy!",
  "B:What does a lamp say when it's told off?|N:What?|B:Okay, okay. Lightening up.|N:Hehehe!", "B:How do you make an octopus laugh?|N:How?|B:Ten tickles.|N:Hahaha! TEN TICKLES!", "B:Why do cows wear bells?|N:Why?|B:Their horns don't work.|N:Hahaha! Beep beep!",
  "B:What do you call two birds in love?|N:What?|B:Tweethearts.|N:Hehehe! Aww!", "B:Why did the coffee cup feel sad?|N:Why?|B:It was drained.|N:Hehe! Fill it up!", "B:Why did the pony whisper?|N:Why?|B:It was a little hoarse.|N:Hahaha!", "B:What did the ocean say to the beach?|N:What?|B:Nothing. It just waved.|N:Hehehe! Hi, ocean!",
  "B:What do you call a rabbit with fleas?|N:What?|B:Bugs bunny.|N:Hahaha! NOT like me!", "B:What's a snake's best subject?|N:What?|B:Hisss-tory.|N:Hehehe! Hisss!", "B:Barry got a job at a calendar factory.|N:How was it?|B:They fired Barry. He took a day off.|N:Hahaha!",
  "B:Barry tried to catch fog.|N:Did you?|B:Mist.|N:Hahaha! So close!", "B:Barry would tell joke about an elevator.|N:But?|B:It works on many levels.|N:Hehehe!", "B:Barry ate a clock once.|N:How was it?|B:Time-consuming.|N:Hahaha! Tick tock!", "B:Barry opened a bakery.|N:Why?|B:Barry kneaded dough.|N:Hehehe! Dough!",
  "B:Two muffins sit in oven.|N:And?|B:One says: warm. Other: talking muffin!|N:Hahaha! TALKING MUFFIN!", "N:If I plant a biscuit, will it grow?|B:Barry tried. The ants said thanks.", "N:Do shadows get cold?|B:Barry's likes to lie down.", "N:Can you be allergic to Mondays?|B:Barry comes out in naps.",
  "N:Is the sea just a big soup?|B:With too much salt.", "N:What do statues do for fun?|B:Same as Barry.", "N:Do teapots know they're short?|B:And stout. They sing about it.", "N:Is there a museum for normal things?|B:Barry's chair would be in it.", "N:Who invented Tuesdays?|B:Somebody with nothing on.",
  "N:How do you know when you're full?|B:Barry has heard about it.", "N:Can we have a flag?|B:What is on it?|N:Greg.|B:Barry salutes.", "N:Do worms have a front?|B:They know. That's what matters.", "N:If you're brown, why's your hoodie grey?|B:So Barry can find his arms.",
  "N:What's the best number?|B:Not seven.|N:Why not seven?|B:It has let Barry down.", "N:What's the smallest big thing?|B:Nom.|N:Awww!", "N:Could a cloud be a pet?|B:Hard to walk.|N:Easy to WATER, though!", "N:Did you ever drive a racing car?|B:Barry was in the slow lane.|N:There's no slow lane!|B:There was.",
  "N:Did you invent the nap?|B:Barry only improved it.", "N:Were you in the first film with sound?|B:Barry coughed.", "N:Did you know Marilyn Monroe?|B:Barry held the door. Windy day.", "N:Did you meet Houdini?|B:Barry locked his keys in car. He helped.", "N:You met Walt Disney?|B:Barry said mouse should talk more.",
  "N:Were you there when they made Monopoly?|B:Barry went to jail twice.", "N:Did you sail around the world?|B:Barry got on the wrong ferry.", "N:Did you ever meet Mozart?|B:Before Barry's time.|N:Wow, something IS!", "N:Did you invent sticky notes?|B:Barry left honey on some paper.",
  "N:Did you ever go to the Arctic?|B:Barry was mistaken for a snow drift.", "N:You had a racehorse?!|B:Very kind horse. Let others go first.", "N:You were a taxi driver in New York?|B:One day. Barry fell asleep at a red light.", "N:You bought a gold mine?!|B:It was mostly mine. Not much gold.",
  "N:You won the lottery in 1962?!|B:Yes, yes, yes.|N:So where's…|B:Nom knows where.", "N:I taught Greg to sit!|B:Greg was sitting.|N:I'm a GREAT teacher!", "N:Greg lost a staring contest!|B:To who?|N:The fridge.", "N:Greg has a new nickname!|B:What is it?|N:Greg.|B:It suits him.",
  "N:I ordered us matching hats!|B:How big?|N:One size fits me.", "N:I'm learning the ukulele!|B:Barry heard.|N:From the next room?|B:From the next street.", "N:Opera Nom will now sing!|B:Barry has ear fluff ready.", "N:Weather Nom says sunny!|B:It is night.|N:Sunny LATER!",
  "N:Pilot Nom speaking! Seatbelts on!|B:Barry's chair is not moving.|N:Smooth flight, isn't it?", "N:Professor Nom has a theory!|B:Barry is listening.|N:Biscuits.|B:Barry agrees with theory.", "N:I made a list of my best ideas!|B:It is one long squiggle.|N:It's ALL connected!",
  "N:Guess what I'm thinking!|B:Biscuits.|N:HOW DO YOU DO THAT?!", "N:Let's swap for a day! I'm Barry!|B:Barry is Nom. Wheee.|N:You need more arms.", "N:Say something in alien, Nom!|B:You are Nom.|N:Oh yeah! Bloop.", "N:I hid your mug!|B:It is on your head.|N:…I hid it BADLY!",
  "N:Quick! Pick a hand!|B:That one.|N:It's empty!|B:Barry never wins.", "N:What if we had wheels?|B:Barry would roll to fridge.", "N:I'm growing a moustache!|B:That is milk.|N:It's coming in FAST!", "N:Barry, you're squashing my drawing!|B:What is it?|N:You. Sitting.|B:Then it is finished.",
  "N:We should start a band!|B:Barry plays the chair.", "N:Which way is up?|B:Barry points when he is ready.", "B:Someone is looking at us.|N:Quick, be CUTE!|B:Barry was already doing it.", "B:Be kind to yourself today.|N:That's an order!|B:It was more of a wish.",
  "B:Good things take time.|N:Like naps?|B:Barry was talking about naps.", "N:They're working so hard!|B:Barry is tired just watching.", "B:Barry is proud of them.|N:Me too!|B:Barry is proud of Nom also.",
];
const HOURS = {
  morning: ["B:Morning! First coffee of the day.|N:The best one.", "N:Good morning, sunshine!|B:Too early for sunshine.",
    "N:BARRY! It's a new day!|B:Barry noticed.", "B:Barry is awake.|N:Your eyes are closed.|B:Barry is awake inside.",
    "N:Rise and shine!|B:Barry will rise. No promises on shine.", "N:What day is it?|B:Too early to say.", "N:I've been up since FIVE!|B:Barry heard.", "B:Morning.|N:Good morning?|B:Barry only said morning.", "N:Did you sleep well?|B:Yes, yes, yes. Barry would do it again.",
    "N:I had a dream about a giant biscuit!|B:Did you save any?|N:I ate the dream.", "N:Breakfast time!|B:Barry's ears are awake now.", "N:Today's going to be a GOOD one!|B:Barry will allow it.", "B:Sun is up.|N:Are you?|B:Sun went first. Brave.", "N:Five things I'll do today…|B:Barry has one.|N:What?|B:This.",
    "N:Your fur's all sticking up!|B:Barry slept on that side.|N:Which side?|B:All of them.", "N:Pancakes?|B:Barry is up.", "N:Stretch with me! Up, up, up!|B:Barry stretched in 1987.", "N:The birds are singing!|B:Barry did not ask them to.", "N:Smell that? COFFEE!|B:Barry's legs have started.",
    "N:I packed us a day!|B:What is in it?|N:Snacks and hope!", "B:Barry opened one eye.|N:And the other?|B:After coffee."],
  arvo: ["B:Ah, the 3 o'clock slump.|N:Coffee to the rescue!", "B:Barry needs nap.|N:You just had one!|B:That was practice.",
    "N:Is it nap o'clock?|B:Yes, yes, yes.", "N:My brain's gone all fuzzy.|B:Barry's was always fuzzy.", "B:Barry is resting eyes.|N:You were snoring!|B:Eyes are loud.", "N:Afternoon snack?|B:Barry thought you'd never ask.", "N:How long till dinner?|B:Barry's tummy says now.", "N:Let's do ONE more thing today!|B:Barry picks sitting.",
    "N:Biscuit or cake?|B:Barry sees no \"or\".", "B:Halfway through the arvo.|N:You can do it!|B:Barry was talking about nap.", "N:The sun's on your chair!|B:Barry planned this.", "N:Coffee number…?|B:Barry does not keep records.", "N:Wake me at four!|B:Barry was going to ask you."],
  evening: ["N:The sky's going all orange.|B:Best time of the day.", "B:Long day, hey?|N:A good one though.",
    "N:What did you do today?|B:Barry sat.|N:And then?|B:Barry kept sitting.", "N:Cocoa time?|B:Yes, yes, yes.|N:With marshmallows!",
    "N:What's for dinner?|B:Barry smells something good.", "N:Movie night?|B:Barry will bring the blanket.", "N:Tell me a story!|B:Once there was bear.|N:And?|B:He sat. The end.|N:AGAIN!", "N:What was the best bit of today?|B:This bit.", "N:First star! Make a wish!|B:Barry already has it.",
    "B:Shoes off. Day is done.|N:We don't wear shoes!|B:Barry is ahead, then.", "N:Can we stay up late?|B:Barry will stay up until Barry doesn't.", "N:Look, the moon's early!|B:It likes this part too.", "B:You did enough today.|N:Really?|B:Barry checked.", "N:One more marshmallow?|B:One more is always right.",
    "N:Lamp on?|B:Yes, yes, yes. Cosy.", "N:I'm not tired!|B:You are yawning.|N:I'm yawning EXCITEDLY!", "N:Dinner was delicious!|B:Barry is still at dinner in his heart.", "N:Shall I pour the cocoa?|B:Barry will supervise.", "N:The street lights came on!|B:They work night shift."],
  late: ["B:Shouldn't we all be asleep?|N:Five more minutes…", "N:It's very late…|B:Bed soon? We'll keep watch.",
    "N:Goodnight, Barry.|B:Goodnight, Nom.|N:Goodnight, Greg.", "N:Does the moon know we're looking?|B:It waves every night.",
    "N:Zzz… pancakes…|B:Zzz… yes, yes, yes…",
    "N:Barry? Are you asleep?|B:Yes, yes, yes.|N:Okay. Goodnight.", "N:Can Greg have the middle?|B:Greg always has the middle.", "N:Zzz… no, YOU'RE the captain…|B:Zzz… Barry is anchor…", "B:Zzz… all on red…|N:Barry, NO.", "N:What if I can't sleep?|B:Then we sit. Also good.",
    "N:I heard something!|B:That was Barry.|N:What was it?|B:A small snore. For practice.", "B:Phone down soon?|N:But then they can't see us!|B:We'll be here tomorrow.", "N:Count sheep with me!|B:One… zzz…|N:New record!", "N:Leave the moon on, please.|B:Barry will leave it on.",
    "N:Goodnight, chair. Goodnight, mug.|B:Goodnight, everyone.", "N:Will tomorrow be good?|B:Barry has seen many. Mostly good.", "N:Zzz… five hundred biscuits…|B:Zzz… good start…", "B:Tomorrow can wait.|N:It's very patient.", "N:Do stars ever sleep?|B:In the daytime. Like Barry.", "N:Is the fridge asleep too?|B:It hums. Dreaming.",
    "B:Lights off.|N:Night light on?|B:Night light on.", "N:One more story?|B:Bear slept. The end.|N:My favourite.", "N:My blanket's too small.|B:Take Barry's arm.", "N:Zzz… Business Nom approves…|B:Zzz… Barry signed already…", "B:Zzz… Bernard, no…|N:Barry? Who are you talking to?", "N:What's the quietest thing?|B:This.",
    "N:Goodnight, moon!|B:It said goodnight back.|N:I heard it!", "N:I can hear the stars.|B:That is Barry's tummy.", "B:Rest now. Nothing to fix tonight.|N:Barry checked.", "N:Zzz… wait for me, Greg…|B:Zzz… he is waiting…", "N:My eyes won't close.|B:Barry can lend you his.", "B:It is the soft part of the day.|N:I like the soft part.",
    "N:Why's it so dark?|B:So we can see the stars better.", "N:Did you brush your teeth?|B:Both of them.", "N:Shh. Greg's asleep.|B:Barry is whispering.|N:Even your whisper is big.", "N:Zzz… more sprinkles…|B:Zzz… Barry heard crunch…", "B:Tomorrow there is coffee.|N:Then I'll sleep FAST!"],
};
const WEEK = {   // 0 is Sunday. 1 of them at 11, another each week
  0: ["N:What are we doing this Sunday?|B:Very little.|N:Perfect.", "B:Sunday is Barry's best day.|N:Why?|B:It has good chairs.", "N:Is tomorrow Monday?|B:Shh. It might hear.", "N:Sunday roast?|B:Barry is wearing the loose hoodie.", "N:Let's do nothing!|B:Barry will show you how."],
  1: ["B:Monday again.|N:Mondays need extra coffee.|B:Agreed.", "N:New week! What's the plan?|B:Survive. Then lunch.", "N:Happy Monday!|B:Those words have not met before.", "B:Barry met Monday in 1926.|N:And?|B:Same as now.", "N:I made Monday a card!|B:That was kind.|N:It says \"please be quick\"."],
  2: ["N:It's Tuesday!|B:Is it?|N:I checked twice!", "B:Tuesday is quiet day.|N:NOT WITH ME!|B:Barry forgot.", "N:What's Tuesday for?|B:Resting from Monday.", "N:Will Puedco visit today?|B:It is Tuesday. Hide the biscuits.", "N:Taco Tuesday!|B:Barry has been ready since Monday."],
  3: ["N:Is it Wednesday?|B:Yes, yes, yes. Halfway there!", "N:Happy Wednesday!|B:Top of the hill. Downhill now.", "B:Middle of week.|N:Like the cream in a biscuit!|B:Barry likes Wednesday more now.", "N:Two sleeps till Friday!|B:Barry can do that in one day.", "N:Why's there a D in Wednesday?|B:It is hiding. Leave it be."],
  4: ["N:It's nearly Friday!|B:Barry can smell it.", "B:Thursday.|N:You say that like a detective.|B:Barry has suspicions.", "N:Is Thursday just baby Friday?|B:Yes, yes, yes. Very small.", "N:One more sleep till Friday!|B:Barry will start now."],
  5: ["N:It's Friday!!|B:Weekend mode: loading…", "N:FRIDAY FRIDAY FRIDAY!|B:Barry got the message.", "B:It is Friday. Barry will relax.|N:What were you doing before?|B:Practising.", "N:Friday dance!|B:Barry will tap one foot.|N:WILD!", "N:What's on this weekend?|B:Barry is fully booked.|N:With what?|B:Chair."],
  6: ["N:Why are we up on the weekend?|B:We're not working. Just vibing.", "N:SATURDAY! Let's do EVERYTHING!|B:Let's do one thing. Slowly.", "N:Big pancake breakfast?|B:Barry has cleared schedule.", "B:No alarm today.|N:I was the alarm!|B:Barry noticed.", "N:Fort time! I need cushions!|B:Barry is on them.|N:Then you're the wall!"],
};
const FESTIVE = [
  "B:Santa hats in summer.|N:The Aussie way!", "N:What should I get Greg?|B:A tiny Santa hat?|N:PERFECT.",
  "B:Why does Santa have a garden?|N:Why?|B:He loves to hoe, hoe, hoe!|N:Hahaha!", "N:Look at the tree lights!|B:Twinkly.",
  "N:You make a great reindeer!|B:Barry is reindeer.|B:Barry did not agree to this.", "B:What do snowmen eat for breakfast?|N:What?|B:Frosted flakes.|N:Hehehe!",
  "N:What was your best Christmas?|B:1968. Astronauts went round moon.|N:AMAZING!|B:Barry burned turkey.", "B:Nom looks like Santa.|N:Ho ho ho! Have you been good?|B:Mostly.",
  "N:Should we send Bernard a card?|B:Yes, yes, yes... no.|N:Why not?|B:Card has return address.", "N:Santa Nom is here! What do you wish for?|B:Barry wishes for nap.|N:Wish granted!",
  "N:Can I open just ONE?|B:Yes, yes, yes... no.|N:A small one?", "B:What do elves learn at school?|N:What?|B:The elf-abet.|N:Hahaha! Elf-abet!", "B:What do you call an old snowman?|N:What?|B:Water.|N:Hahaha! Oh no!", "B:What do reindeer say before a joke?|N:What?|B:This one will sleigh you.|N:Hehehe! Sleigh!",
  "N:Mince pie?|B:Barry has had four.|N:So… five?|B:Yes, yes, yes.", "N:The tree smells like a forest!|B:Barry feels at home.", "B:Barry is caught in the lights.|N:You're so TWINKLY!|B:Leave it. Barry likes it.", "N:Is there any pudding left?|B:Barry would rather not say.",
  "N:Can we keep the tree forever?|B:Barry kept one until June once.", "N:Ho ho ho!|B:Yes, yes, yes.|N:You have to say ho!|B:Barry did it his way.", "N:Prawns or turkey?|B:Barry sees no \"or\".", "N:We're on holidays!|B:From what?|N:From everything!|B:Barry is good at this.",
  "B:Barry ate the gingerbread house.|N:The WHOLE house?|B:Barry left the door.", "N:Does your nose really glow?|B:Only when Barry is asked to help.", "N:Let's sing a carol!|B:Barry knows \"Silent Night\".|N:Sing it!|B:…|N:Hehe! Very silent.", "N:Beach day?|B:Barry will guard the esky.",
  "N:Are leftovers better?|B:Barry waits all year for leftovers.", "B:Barry got socks.|N:Do you like them?|B:Barry is wearing them on ears.", "N:Who's on the nice list?|B:Nom.|N:And you?|B:There was a discussion.", "N:Greg wants a candy cane!|B:Greg has enough teeth.",
];
const BEFORE = [
  "N:How many sleeps now?|B:Same as five minutes ago.", "N:I wrote Santa a letter!|B:How long is it?|N:Which half?", "N:Santa's watching, Barry!|B:Then Barry will sit up.", "N:What's in this one?|B:Stop shaking it.|N:It rattles!|B:It does now.",
  "N:Is it nearly Christmas?|B:Yes, yes, yes. Only a few more sleeps!", "N:What do you want for Christmas?|B:Barry wants quiet year.|N:That's it?|B:And money back from Vegas.",
  "N:Have you ever met Santa?|B:Barry met Santa in 1931.|N:WHAT WAS HE LIKE?!|B:Barry said red suit would suit him."];
const SKY = {
  r: ["N:Is the sky… leaking?|B:It's rain. Perfect cocoa weather.", "B:Hear that rain?|N:Cosy.", "N:BARRY! PUDDLES!|B:Barry will watch from here.", "N:Shall we go outside?|B:Yes, yes, yes... no. Wet.", "B:Did you bring umbrella?|N:I brought Greg.|B:Close enough.",
    "N:Can clouds run out?|B:Not this one.", "N:Rain's just sky confetti!|B:Barry will clean up later.", "B:Good day to stay in.|N:You say that every day!|B:Today sky agrees.", "N:Listen! It's drumming!|B:Barry likes this song.", "B:What goes up when rain comes down?|N:What?|B:An umbrella.|N:Hahaha! Clever!",
    "N:Let's jump in puddles!|B:Barry IS a puddle after.", "B:Wet bear smells like wet bear.|N:I like it!|B:You are good friend."],
  h: ["B:Phew. It's a scorcher.|N:Iced coffee?|B:Now you're talking.", "N:Do I look cool in these?|B:Coolest alien in town.", "N:It's SO hot!|B:Barry is wearing bear.", "N:Is Vegas this hot?|B:Barry was mostly indoors.", "B:Barry will not be moving today.|N:Because it's hot?|B:Also because it's hot.",
    "N:Can we live in the fridge?|B:Barry has measured. No.", "N:I'm melting!|B:You are fine.|N:I'm melting DRAMATICALLY!", "N:Ice cream for lunch?|B:Yes, yes, yes.|N:And dinner?|B:Barry sees no problem.", "B:Sunscreen on?|N:I'm already pink!|B:Barry is checking them.", "N:Shall I fan you?|B:Barry would be grateful.|N:FWOOSH! FWOOSH!",
    "B:Drink water. It is hot.|N:Barry said it, so it's law!", "N:Beach?|B:Barry will be the shade."],
  c: ["N:Brrr… it's chilly.|B:Good thing we're fluffy.", "N:Do you like my scarf?|B:Very dashing.", "B:Cold outside. Warm mug.|N:Best combination!", "N:Should bears be asleep in winter?|B:Barry has been saying this.", "N:Can we share a blanket?|B:Yes, yes, yes.",
    "N:I can see my breath!|B:Barry can see it too. Lots of it.", "N:My ears are cold!|B:There is lots of ear.", "N:Soup weather!|B:Barry has spoon.", "N:Can I sit in your hoodie?|B:You are already in it.|N:Hehehe! Cosy!", "B:Barry is not getting up.|N:Too cold?|B:Chair is warm now.", "N:Do you hibernate?|B:Barry calls it Tuesday.",
    "N:Hot water bottle?|B:Barry is one."],
};   // rain, hot (30 or more), cold (12 or less): the same rules as in the app
const DAYS = {
  eve: ["N:Is Santa coming tonight?!|B:Barry left out cookies.|N:For Santa?|B:For Barry. Later.",
    "N:I'm too excited to sleep!|B:Barry will sleep for both.", "N:Did you hear bells?|B:That was spoon in cocoa.|N:MAGIC spoon!", "N:Should we leave a carrot out?|B:Barry left pancake.|N:Do reindeer like those?|B:This one does."],
  xmas: ["N:Merry Christmas, Barry!|B:Merry Christmas, Nom!", "N:I got you a present!|B:Barry is pleased.|N:It's pancakes!|B:Barry is very pleased.",
    "N:It's CHRISTMAS! WAKE UP!|B:Barry was awake.|N:You were snoring!|B:Festively.", "N:Best Christmas EVER!|B:Barry has seen many. Yes, yes, yes.", "B:Barry is full.|N:There's pudding!|B:Barry was wrong."],
  nye: ["B:Any New Year's resolutions?|N:More coffee.|B:Excellent plan.",
    "N:Is it midnight yet?|B:No.|N:NOW?|B:Yes, yes, yes... no.", "N:What was the best bit of this year?|B:Nom.|N:Awww! And the worst?|B:Barry ran out of biscuits.", "B:Barry will nap now.|N:But the fireworks!|B:That is why.", "N:How many New Years have you had?|B:About a hundred.|N:Which was best?|B:Barry will tell you tomorrow.",
    "N:Party hat on!|B:Barry's head is ready."],
  newyear: ["N:Happy New Year!|B:Same coffee, brand new year.",
    "N:It's a whole NEW year!|B:Barry will try not to spill on it.", "N:Did you make a resolution?|B:More naps.|N:You did that last year!|B:Barry kept it, too.", "B:First coffee of the year.|N:First hug of the year!|B:Good start.", "N:What will this year bring?|B:Barry hopes not Bernard."],
  halloween: ["N:Barry… the pumpkin is looking at me.|B:It's friendly. Mostly.", "B:What do ghosts drink?|N:What?|B:Boo-berry juice.|N:Hahaha! Boo-berry!", "B:Why are mummies bad at holidays?|N:Why?|B:They can't unwind.|N:Hahaha! Unwind!",
    "N:BOO!|B:Hello, Nom.|N:Were you scared?|B:Very.", "N:Trick or treat?|B:Treat.|N:No, YOU give ME one!|B:Barry sees the problem."],
  lunar: ["N:Happy Lunar New Year!|B:Barry has hung lanterns.|N:They're so red!|B:Red is lucky. Barry needs luck.", "N:Can we do a lion dance?|B:Yes, yes, yes. Barry will be the back half.|N:You're always the back half!",
    "N:What's in the red envelope?|B:Luck.|N:It's chocolate!|B:Same thing.", "N:How many dumplings can you eat?|B:Barry is still in the first round."],
  pancake: ["B:It is Pancake Day.|N:Your favourite day!|B:Barry has been training all year.", "N:How many pancakes is too many?|B:Barry has not found out yet.", "B:Barry once flipped pancakes for a king.|N:Which king?|B:He did not say. He liked pancakes.",
    "N:That one's on the ceiling!|B:Barry is letting it rest."],
  pizza: ["N:It's Pizza Day!|B:Barry senses a pig is coming.", "B:Barry ate pizza in Naples, 1944.|N:Was it good?|B:Yes, yes, yes. Barry still thinks about it.",
    "N:Pineapple on pizza?|B:Barry moved countries over less.", "N:Last slice! Who gets it?|B:Barry already has."],
  pancakepizza: ["N:Wait. Pancake Day AND Pizza Day?|B:Barry has concerns.|N:Pizza pancakes?|B:Barry has more concerns.", "B:Barry will flip pancakes.|N:And pizza?|B:Barry will not flip pizza.|N:Coward!",
    "N:Best day EVER?|B:Yes, yes, yes. Barry needs bigger plate.", "N:Which one first?|B:Barry has two paws."],
  valentine: ["B:Barry made Nom a card.|N:Awww! What does it say?|B:\"Barry likes Nom adequately.\"|N:…adequately?|B:More than adequately.", "N:Happy Valentine's Day!|B:Barry has hearts everywhere.|N:That was me!|B:Barry suspected.", "B:Barry's heart goes thump.|N:Because of me?|B:Because of coffee. Also Nom.",
    "N:Who's your Valentine?|B:Nom.|N:And Greg?|B:And Greg."],
  pig: ["N:It's National Pig Day!|B:Barry has ordered pizza for the guest.", "B:Barry wonders if Puedco knows it is his day.|N:He knows. He always knows.",
    "N:What do pigs want most?|B:Barry thinks pizza.|N:Same as everybody!", "B:Be nice to a pig today.|N:I'm ALWAYS nice to pigs!"],
  easter: ["B:Barry got Nom bunny ears.|N:I am NOT a bunny.|B:They match.|N:I already HAVE ears!", "N:There are eggs everywhere!|B:Barry hid them.|N:One's on your head.|B:Barry is bad at hiding.", "N:Do bunnies really bring eggs?|B:Barry has never asked one.|N:Don't look at me!",
    "N:I found eleven eggs!|B:Barry hid twelve.|N:Where's the last one?|B:Barry ate evidence."],
  fools: ["N:Barry! Your coffee is decaf!|B:No.|N:April Fools!|B:Barry's heart has stopped.", "N:Barry, there's a spider on you!|B:Where?|N:April Fools!|B:Barry fell for it.", "N:They cancelled naps.|B:Barry will write a letter.|N:April Fools!|B:Barry was halfway through letter.",
    "N:Barry, you won the lottery!|B:…|N:April Fools!|B:Barry was already packing for Vegas."],
  croc: ["N:It's World Crocodile Day!|B:Happy Crocodile Day, Greg.|N:He says thank you.|B:Barry heard nothing.", "N:I made Greg a cake!|B:Greg looks pleased.|N:He always looks pleased.", "B:Barry met real crocodile once.|N:Was it nice like Greg?|B:Yes, yes, yes... no.",
    "N:Greg's the guest of honour!|B:Barry gave him the good cushion."],
  ufo: ["N:Barry! Is that a UFO?|B:Barry sees it.|N:Do you think it's… family?|B:Barry is your family.", "N:I waved at the UFO.|B:Did it wave back?|N:It went all wobbly.|B:Barry thinks that is a yes.", "B:Is today Nom's day?|N:I don't know! Maybe?|B:Barry will celebrate just in case.",
    "N:What if they came to say hi?|B:Barry will put kettle on."],
  chocolate: ["N:It's Chocolate Day!|B:Barry has switched to cocoa.", "B:Barry's favourite chocolate is all of it.|N:Same!", "N:More marshmallows?|B:Barry never says no to marshmallow.",
    "B:Barry has chocolate on nose.|N:That's just your nose!|B:Barry will keep checking."],
  teddy: ["N:Happy Teddy Bear Day, Barry!|B:Barry did not know.|N:It's YOUR day!|B:Barry is honoured.", "N:You're the best bear.|B:Barry is only bear.|N:Still the best!|B:Barry is moved.",
    "N:How are you celebrating?|B:Being bear.|N:You're so good at it!|B:Years of practice.", "N:Bear hug?|B:Barry was born for this."],
  pirate: ["N:Arrr!|B:Arrr.|N:You have to mean it!|B:Barry means everything.", "B:Barry sailed with pirates. Briefly.|N:What happened?|B:Seasick. They left Barry in Tortuga.", "N:Where's the treasure, matey?|B:Barry spent it in Vegas.",
    "B:Why are pirates called pirates?|N:Why?|B:Because they arrr.|N:Hahaha! ARRR!"],
  coffee: ["N:It's Coffee Day!!!|B:Every day is Coffee Day.|N:But today it's OFFICIAL!", "B:Barry made latte art.|N:A heart!|B:It was a bear.|N:Hehe! It's a lovely heart.", "N:How many coffees is this?|B:Barry stopped counting at four.|N:I feel FANTASTIC!",
    "N:To coffee!|B:To coffee. And who we drink it with."],
  friday13: ["N:A black cat! Is that bad luck?|B:Barry's luck cannot get worse.", "N:It's Friday the 13th…|B:Barry will stay in chair all day.|N:You do that every day!",
    "N:Don't walk under a ladder!|B:Barry was not going to walk.", "N:I found a lucky clover!|B:Keep it. Barry would only bet it."],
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
const festive = day => { const { month } = partsOf(day); return month === 12; };   // (Santa and reindeer are put away at New Year)
// The forecast is kept by the hour (state.wx: the first hour, and r, h, c or - for each), so 1 check early in the day is good for all of it.
const skyOf = (part, wx) => { if (!wx) return null; const slot = part % 9, first = Math.floor(part / 9) * 24 - wx.from, hours = wx.sky.slice(Math.max(0, first + STARTS[slot]), Math.max(0, first + (STARTS[slot + 1] ?? 24))); return ["r", "h", "c"].find(k => hours.includes(k)) || null; };
const chatOf = (part, n, wx) => { const day = Math.floor(part / 9), slot = part % 9, { month, weekday, n: date } = partsOf(day), turn = list => list[(day + n) % list.length];
  if (slot === 0 || slot === 8) return HOURS.late[(day * 2 + (slot ? 1 : 0) + n * 11) % HOURS.late.length];
  const special = DAYS[specialDay(day)];
  const sky = skyOf(part, wx);
  if (sky && (n === 1 || (n === 0 && !(special && slot % 2 === 1) && (slot === 1 || skyOf(part - 1, wx) !== sky)))) return SKY[sky][(part + n * 6) % SKY[sky].length];   // in the morning, and when it turns
  if (n === 0 && slot === 1 && !special) return turn(HOURS.morning);
  if (special && n === 0 && slot % 2 === 1) return special[((slot - 1) / 2) % special.length];
  if (festive(day) && !/^n/.test(specialDay(day)) && n % 4 === 0 && slot % 2 === 0) { const list = month === 12 && date < 24 ? [...FESTIVE, ...BEFORE] : FESTIVE; return list[(day * 3 + slot / 2 + n) % list.length]; }
  if (n === 0 && slot === 3) return WEEK[weekday][Math.floor(day / 7) % WEEK[weekday].length];
  if (n === 0 && slot === 5) return turn(HOURS.arvo);
  if (n === 0 && slot === 7) return turn(HOURS.evening);
  return ANY[(day * STEP[0] + slot * STEP[1] + n * STEP[2]) % ANY.length]; };
const STEP = [228, 62, 11];   // how far a day, a part of the day and a tap move through ANY: found by trying them out, so that a chat stays away as long as it can, also with many taps. Look for new ones when ANY gets longer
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



