/* All words, orders and drivers live here, so the slang can be changed without touching the game code.
   Every line has:  ta = Tamil,  tl = how it sounds,  en = meaning  */

const L = (ta, tl, en) => ({ ta, tl, en });

const TICKET = 3000;          // party entry for two
const ORDER_TIME = 120;       // seconds for one order

/* place = [road start, road end, how far along 0-1, side: -1 left / 1 right] */
const ORDERS = [
  { name: 'Tea and bajji', who: 'Shop owner', pay: 200, sky: 'morning', traffic: 14, bad: ['auto'],
    pick: ['H3', 'H4', .2, -1], drop: ['G', 'N1', .55, -1], from: '100 Feet Road tea stall', to: 'Gandhipuram bus stand',
    note: 'Tea getting cold. Go!',
    ride: [L('மச்சா, ஒரு பஜ்ஜி மட்டும் டேஸ்ட் பாக்கறேன்!', 'Machaa, oru bajji mattum taste paakkaren!', 'Just tasting one bajji, bro!')],
    end: [['cust', L('ஏனுங் தம்பி, ஆறு பஜ்ஜி சொன்னேன். அஞ்சு தான் இருக்கு!', 'Yenung thambi, aaru bajji sonnen. Anju thaan irukku!', 'I ordered six bajjis. There are only five!')],
          ['friend', L('அது… காத்துல பறந்துருச்சுங்ணா!', 'Adhu… kaathula parandhuruchunganna!', 'That one… flew away in the wind, brother!')]] },
  { name: 'Forgotten lunch box', who: 'Office worker', pay: 250, sky: 'morning', traffic: 18, bad: ['bus', 'auto'],
    pick: ['G', 'B1', .7, -1], drop: ['CC2', 'CC3', .6, -1], from: 'Gandhipuram, Bharathiar Road', to: 'Cross Cut Road textile shop',
    note: 'Lunch time in 2 minutes!',
    ride: [L('வாசனைய பாத்தா… முருங்கக்கா சாம்பார்! பத்துக்கு எட்டு!', 'Vaasanaiya paatha… murungakka sambar! Pathukku ettu!', 'By the smell… drumstick sambar! Eight out of ten!')],
    end: [['friend', L('அண்ணா, ரசத்துல கொஞ்சம் உப்பு கம்மிங்!', 'Anna, rasathula konjam uppu kammi-ng!', 'Brother, the rasam needs a little salt!')],
          ['cust', L('டப்பாவ தொறந்தியா நீ?!', 'Dabbava thorandhiya nee?!', 'You opened my lunch box?!')]] },
  { name: 'Wedding saree', who: "Bride's mother", pay: 300, sky: 'noon', traffic: 20, bad: ['uncle', 'auto'], gag: 'saree',
    pick: ['CC1', 'CC2', .25, -1], drop: ['D2', 'D3', .9, -1], from: 'Cross Cut Road silk shop', to: 'RS Puram, DB Road',
    note: 'The wedding cannot start without it!',
    ride: [L('டேய், எனக்கு ஒண்ணுமே தெரியல! நான் சூப்பர்மேனா?', 'Dei, enakku onnume theriyala! Naan superhero-va?', "I can't see anything! Am I a superhero now?")],
    end: [['cust', L('தம்பி, சேலைய நீ ஏன் கட்டிட்டு இருக்க?', 'Thambi, selaiya nee yen kattittu irukka?', 'Boy, why are YOU wearing the saree?')],
          ['friend', L('ட்ரையல் பாத்தேங்மா. செமயா இருக்கு!', 'Trial paathen-gma. Semaya irukku!', 'Just a trial, madam. Fits great!')]] },
  { name: 'Birthday cake', who: 'Birthday child', pay: 350, sky: 'noon', traffic: 20, bad: ['phone', 'uncle'], gag: 'cake', fragile: 3,
    pick: ['D1', 'D2', .5, -1], drop: ['R0', 'R1', .15, -1], from: 'RS Puram bakery', to: 'Race Course',
    note: 'Three hard hits and the cake is gone!',
    ride: [L('என் தலைய விட கேக்கு முக்கியம்டா!', 'En thalaiya vida cake-u mukkiyam-da!', 'This cake matters more than my head!')],
    end: [['cust', L('அங்கிள், கேக்குக்கு எதுக்கு ஹெல்மெட்?', 'Uncle, cake-ukku edhukku helmet?', 'Uncle, why is the cake wearing a helmet?')],
          ['friend', L('அங்கிளா?! நான் அண்ணாடா!', 'Uncle-aa?! Naan anna-da!', 'Uncle?! Call me brother!')]] },
  { name: 'Cricket trophy', who: 'Cricket coach', pay: 400, sky: 'sunset', traffic: 20, bad: ['boys', 'phone'], gag: 'trophy', closed: ['U-A1', 'AS-R3'], wind: true,
    pick: ['R1', 'R2', .3, 1], drop: ['AS', 'B2', .3, -1], from: 'Race Course ground', to: 'Anna Statue, by the flyover',
    note: 'Avinashi Road is blocked. Take the flyover!',
    ride: [L('தேங்க்யூ கோயம்புத்தூர்! இந்தக் கப்பு உங்களுக்காக!', 'Thank you Coimbatore! Indha cup-u ungalukkaaga!', 'Thank you Coimbatore! This cup is for you!')],
    end: [['cust', L('நீங்க எந்த டீம்ல வெளையாடுனீங்க?', 'Neenga endha team-la velayaadineenga?', 'Which team did you play for?')],
          ['friend', L('டெலிவரி டீம்ங்ணா. கேப்டன்!', 'Delivery team-nganna. Captain!', 'Delivery team, brother. Captain!')]] },
  { name: 'Urgent medicine', who: 'Grandfather', pay: 450, sky: 'rain', traffic: 20, bad: ['bus', 'uncle'],
    pick: ['AS', 'A1', .5, -1], drop: ['M2', 'M3', .4, -1], from: 'Anna Statue medical shop', to: 'RS Puram',
    note: 'Road is wet. Brake early!',
    ride: [L('மழைல நனைஞ்சா முடி போயிரும்டா!', 'Mazhai-la nanainja mudi poyirum-da!', "My hairstyle won't survive this rain!")],
    end: [['cust', L('எனக்கு ஒண்ணும் இல்ல தம்பி. பேச ஆள் இல்ல, அதான் கூப்பிட்டேன்.', 'Enakku onnum illa thambi. Pesa aal illa, adhaan kooptten.', "I'm fine, boy. I had no one to talk to, so I called.")],
          ['friend', L('தாத்தா! நாளைக்கு வந்து பேசறோம், ப்ராமிஸ்!', 'Thaatha! Naalaikku vandhu pesarom, promise!', "Grandpa! We'll come and talk tomorrow, promise!")]] },
  { name: 'Hot biryani', who: 'Hostel students', pay: 500, sky: 'night', traffic: 22, bad: ['phone', 'boys', 'auto'], gag: 'dogs', closed: ['M2-N1'],
    pick: ['M1', 'M2', .5, 1], drop: ['R0', 'R1', .4, -1], from: 'RS Puram biryani shop', to: 'Race Course hostel',
    note: 'One road is closed. Do not look behind!',
    ride: [L('மச்சா, பின்னாடி பாக்காத. நமக்கு ஃபேன்ஸ் வந்துருக்காங்க!', 'Machaa, pinnaadi paakkaadha. Namakku fans vandhurukkaanga!', "Don't look back, bro. We have fans now!")],
    end: [['cust', L('பிரியாணி சரி… இந்த நாய்ங்க எங்க இருந்து வந்துச்சு?', 'Biryani seri… indha naainga enga irundhu vandhuchu?', 'Biryani is fine… where did these dogs come from?')],
          ['friend', L('சைடு டிஷ்ஷுக்கு வெயிட்டிங்!', 'Side dish-ukku waiting!', 'They are waiting for the side dish!')]] },
  { name: 'Wedding ring', who: 'Nervous groom', pay: 550, sky: 'night', traffic: 26, bad: ['bus', 'auto', 'uncle', 'phone', 'boys'],
    pick: ['R1', 'R2', .8, -1], drop: ['G', 'H1', .5, -1], from: 'Race Course jewellery shop', to: 'Gandhipuram wedding hall',
    note: 'Every bad driver in Kovai is out tonight!',
    ride: [L('மச்சா… மோதிரம் வெரல்ல மாட்டிக்கிச்சு!', 'Machaa… modhiram veralla maattikkichu!', 'Bro… the ring is stuck on my finger!')],
    end: [['cust', L('மோதிரம் எங்க? ஏன் கைய மறைக்கற?', 'Modhiram enga? Yen kaiya maraikkara?', 'Where is the ring? Why are you hiding your hand?')],
          ['friend', L('சோப்பு இருக்குங்களா? இல்லேனா நான் தான் பொண்ணு!', 'Soap-u irukkungala? Illenaa naan thaan ponnu!', "Do you have soap? If not, I'm the bride!")]] },
  { name: 'PARTY TIME!', who: 'Hotel Rooftop Machaan', pay: 0, sky: 'night', traffic: 24, bad: ['uncle', 'bus', 'boys', 'phone'], final: true,
    pick: null, drop: ['R2', 'R3', .5, -1], from: 'Gandhipuram', to: 'Hotel Rooftop Machaan, Race Course',
    note: 'The gate closes in 2 minutes!',
    ride: [L('மூவாயிரம் ரூவா! இன்னைக்கு நம்ம நைட்டுடா!', 'Moovaayiram roova! Innaikku namma night-u da!', 'Three thousand rupees! Tonight is OUR night!')], end: [] }
];

/* What the friend says the money can buy */
const JAR = {
  1: L('இந்தக் காசுக்கு ஒரு சோடா, ரெண்டு ஸ்ட்ரா!', 'Indha kaasukku oru soda, rendu straw!', 'This buys one soda with two straws!'),
  2: L('பார்க்கிங் கட்டலாம். உள்ள போக முடியாது!', 'Parking kattalaam. Ulla poga mudiyaadhu!', "We can pay for parking. We can't go in!"),
  3: L('வாட்ச்மேன் கூட செல்ஃபி எடுக்கலாம்!', 'Watchman kooda selfie edukkalaam!', 'We can take a selfie with the watchman!'),
  4: L('வெளிய நின்னு பாட்டு கேக்கலாம்!', 'Veliya ninnu paattu kekkalaam!', 'We can stand outside and enjoy the bass!'),
  5: L('ஒருத்தர் உள்ள போலாம். நான் தான் போவேன்!', 'Oruthar ulla polaam. Naan thaan poven!', 'One person can go in. That is me!'),
  6: L('சரி சரி, நீயும் வா. ஆனா பாதி உடம்பு தான்!', 'Seri seri, neeyum vaa. Aana paadhi odambu thaan!', 'Fine, you come too. But only half of you!'),
  7: L('இன்னும் ஒரே ஆர்டர்! சட்டைய அயர்ன் பண்ணு!', 'Innum ore order! Sattaiya iron pannu!', 'One more order! Iron the party shirt!'),
  8: L('ஜாடி ஃபுல்! பார்ட்டி சட்டைய போடுடா!', 'Jaadi full! Party sattaiya podu da!', 'The jar is full! Party shirt on!')
};

/* Three shout levels: 0 polite, 1 hot, 2 full fire */
const SHOUTS = [
  [L('ஏனுங்கண்ணா, இண்டிகேட்டர் போட மாட்டீங்களா?', 'Yenunganna, indicator poda maatteengala?', "Brother, won't you use the indicator?"),
   L('ஏனுங், கொஞ்சம் ஓரமா போங்!', 'Yenung, konjam orama pong!', 'Please move a little to the side!'),
   L('அண்ணா, இது ஒன்வேங்க!', 'Anna, idhu one-way-nga!', 'Brother, this is a one-way!'),
   L('உங்க வண்டி அழகா இருக்குங். ஆனா நகருங்!', 'Unga vandi azhaga irukkung. Aana nagarung!', 'Your vehicle is lovely. Now please move!'),
   L('அண்ணா, ரோட்டுக்கு நாங்களும் டேக்ஸ் கட்டறோம்ங்!', 'Anna, road-ukku naangalum tax kattarom-ng!', 'Brother, we pay road tax too!'),
   L('ஏனுங்ணா, அவசரமே இல்லீங்களா? எங்களுக்கு இருக்குங்!', 'Yenunganna, avasarame illeengala? Engalukku irukkung!', 'No hurry at all, brother? We have plenty!'),
   L('அண்ணா, வழி விட்டா உங்களுக்கு ஒரு டீ வாங்கித் தர்றோம்!', 'Anna, vazhi vitta ungalukku oru tea vaangi tharrom!', 'Give way, brother, and the tea is on us!'),
   L('கொஞ்சம் தள்ளி நின்னா கோயிலுக்கு தேங்கா ஒடைப்போம்ங்!', 'Konjam thalli ninna koyilukku thenga odaippom-ng!', 'Move a little and we will break a coconut for you!'),
   L('அண்ணா, நீங்க ஹாரன் சத்தத்துக்கு தூங்கறீங்களா?', 'Anna, neenga horn satthathukku thoongareengala?', 'Brother, does the horn put you to sleep?'),
   L('ஏனுங், இது பார்க்கிங் இல்லீங், ரோடுங்!', 'Yenung, idhu parking illeeng, road-ung!', 'Sir, this is not parking. It is a road!'),
   L('அண்ணா, உங்க பின்னாடி ஒரு ஊரே நிக்குதுங்!', 'Anna, unga pinnaadi oru oore nikkudhung!', 'Brother, a whole town is waiting behind you!'),
   L('தயவுசெஞ்சு நகருங், பஜ்ஜி ஆறுதுங்!', 'Dhayavusenju nagarung, bajji aarudhung!', 'Please move, the bajji is getting cold!'),
   L('அண்ணா, சைடு குடுத்தா புண்ணியமா போகும்!', 'Anna, side kudutha punniyama pogum!', 'Give us side, brother. It is a good deed!'),
   L('ஏனுங்ணா, ஸ்டியரிங்க பாத்து பிடிங், தூக்கம் வருதா?', 'Yenunganna, steering-a paathu pidingna, thookkam varudha?', 'Hold the steering well, brother. Feeling sleepy?'),
   L('அண்ணா, ஃபோட்டோக்கு நிக்கறீங்களா? அழகா வந்துருச்சு, போங்!', 'Anna, photo-ku nikkareengala? Azhaga vandhuruchu, pong!', 'Posing for a photo, brother? It came out well. Please go!'),
   L('உங்க பொறுமைக்கு ஒரு அவார்டே குடுக்கலாம்ங்ணா!', 'Unga porumaikku oru award-e kudukkalaam-nganna!', 'Your patience deserves an award, brother!'),
   L('அண்ணா, ரெண்டடி தள்ளுனா நாங்க ரெண்டு பேரும் பொழைச்சுக்குவோம்!', 'Anna, rendadi thalluna naanga rendu perum pozhaichukkuvom!', 'Move two feet, brother, and we both survive!'),
   L('ஏனுங், நல்ல நேரம் பாத்து தான் நகருவீங்களா?', 'Yenung, nalla neram paathu thaan nagaruveengala?', 'Are you waiting for a lucky hour to move?'),
   L('அண்ணா, எங்க வண்டிக்கு வெக்கமா இருக்கு, முன்னாடி விடுங்!', 'Anna, enga vandikku vekkama irukku, munnaadi vidung!', 'Our bike is shy, brother. Let it go first!'),
   L('சாமி, வழி விடுங்! அடுத்த பொங்கலுக்கு வீட்டுக்கு வாங்!', 'Saami, vazhi vidung! Adutha Pongal-ukku veettukku vaang!', 'Give way, sir, and come home for Pongal!')],
  [L('யோவ், கண்ணு தெரியலையா?', 'Yov, kannu theriyalaiya?', "Can't you see?"),
   L('வண்டி ஓட்டறீங்களா, படம் காட்டறீங்களா?', 'Vandi ottareengala, padam kaattareengala?', 'Are you driving or showing off?'),
   L('பிரேக்கை அடகு வெச்சிட்டீங்களா?', 'Brake-ai adagu vechitteengala?', 'Did you pawn your brakes?'),
   L('ஃபோன்ல பேசுங்க, ரோட்ட விடுங்க!', 'Phone-la pesunga, road-a vidunga!', 'Talk on the phone, but leave the road!'),
   L('ஹலோ! ரிவர்ஸ்ல போறீங்களா, இல்ல யோசிக்கறீங்களா?', 'Hello! Reverse-la poreengala, illa yosikkareengala?', 'Hello! Are you reversing, or just thinking?'),
   L('என்ன, கல்யாண ஊர்வலமா போறீங்க?', 'Enna, kalyaana oorvalama poreenga?', 'What is this, a wedding procession?'),
   L('ரோட்ட அளந்துட்டு இருக்கீங்களா?', 'Road-a alandhuttu irukkeengala?', 'Are you measuring the road?'),
   L('ஆமை கூட ஓவர்டேக் பண்ணிட்டு போகுது!', 'Aamai kooda overtake pannittu pogudhu!', 'Even a tortoise just overtook you!'),
   L('ஸ்டியரிங் இருக்கா, இல்ல ஊட்ல வெச்சுட்டு வந்துட்டீங்களா?', 'Steering irukka, illa oot-la vechuttu vandhutteengala?', 'Got a steering wheel, or did you leave it at home?'),
   L('கண்ணாடி எதுக்கு? பவுடர் போடவா?', 'Kannaadi edhukku? Powder podava?', 'What is that mirror for? Putting on powder?'),
   L('இண்டிகேட்டர் ரைட்ல, கை லெஃப்ட்ல, மனசு எங்க?', 'Indicator right-la, kai left-la, manasu enga?', 'Indicator right, hand left. Where is your mind?'),
   L('பஞ்சர் வண்டி கூட இதவிட வேகமா போகும்!', 'Puncture vandi kooda idha-vida vegama pogum!', 'Even a punctured bike goes faster than this!'),
   L('ரோடு நடுவுல என்ன தியானமா?', 'Road naduvula enna dhyaanama?', 'Meditating in the middle of the road?'),
   L('வண்டிய ஓட்டச் சொன்னா உருட்டிட்டு இருக்கீங்க!', 'Vandiya otta sonna uruttittu irukkeenga!', 'You are meant to drive it, not roll it!'),
   L('யோவ், கிளட்ச்சா அது, கால் மிதியடியா?', 'Yov, clutch-aa adhu, kaal midhiyadiya?', 'Is that a clutch or a doormat?'),
   L('ஹாரன் அடிச்சா வழி விடணும், ஆட்டோகிராஃப் குடுக்கக் கூடாது!', 'Horn adicha vazhi vidanum, autograph kudukka koodaadhu!', 'When we honk, give way. Do not wave at your fans!'),
   L('இந்த வேகத்துக்கு எங்க பாட்டி நடந்தே போயிருவாங்க!', 'Indha vegathukku enga paatti nadandhe poyiruvaanga!', 'At this speed our grandma would walk past you!'),
   L('வளைஞ்சு வளைஞ்சு போறீங்களே, கோலமா போடறீங்க?', 'Valainju valainju poreengale, kolama podareenga?', 'Going round and round. Are you drawing a kolam?'),
   L('யோவ், அது ஆக்ஸிலேட்டர், அலங்காரப் பொருள் இல்ல!', 'Yov, adhu accelerator, alangaara porul illa!', 'That is an accelerator, not a decoration!'),
   L('கூகுள் மேப்பே உங்கள பாத்து பயந்துருச்சு!', 'Google map-e ungala paathu bayandhuruchu!', 'Even the map app is scared of you!')],
  [L('ரோடு என்ன உங்க ஊட்டு ஹாலா?', 'Road-u enna unga oottu hall-aa?', 'Is the road your living room?'),
   L('லைசென்ஸ் லாட்டரில விழுந்துச்சா?', 'Licence lottery-la vizhundhucha?', 'Did you win your licence in a lottery?'),
   L('ஹீரோவா நீ? வில்லன் கூட இப்படி ஓட்டமாட்டான்!', 'Hero-va nee? Villain kooda ippadi ottamaattaan!', "You think you're the hero? Even villains drive better!"),
   L('டேய்! எமனே வெயிட்டிங்ல இருக்கான், நீ ஏன்டா அவசரப்படற?', 'Dei! Yemane waiting-la irukkaan, nee yenda avasarapadara?', 'Even the god of death is on waiting. Why are you in a hurry?'),
   L('ரோட்டுக்கு நடுவுல என்ன ரியல் எஸ்டேட்டா போடற?', 'Road-ukku naduvula enna real estate-aa podara?', 'Are you selling plots in the middle of the road?'),
   L('வண்டிக்கு பிரேக் இல்ல சரி, உனக்கு மூளைக்கு ஹாரன் இருக்கா?', 'Vandikku brake illa seri, unakku moolaikku horn irukka?', 'Your bike has no brakes, fine. Does your brain have a horn?'),
   L('சைக்கிள் கத்துக்கற வயசுல ராக்கெட் ஓட்டறியா?', 'Cycle kathukkara vayasula rocket ottariya?', 'You should be learning to cycle. Who gave you a rocket?'),
   L('பறக்கணும்னா பீளமேடு ஏர்போர்ட்டுக்கு போ!', 'Parakkanum-na Peelamedu airport-ukku po!', 'If you want to fly, the airport is in Peelamedu!'),
   L('உன் ஹாரன் சத்தத்துல மருதமலை முருகனே எந்திரிச்சுட்டார்!', 'Un horn satthathula Marudhamalai Murugane endhirichuttaar!', 'Your horn woke up the whole of Marudhamalai!'),
   L('இது ரேஸ் கோர்ஸ்னு பேர் தான்டா, ரேஸ் விடற எடம் இல்ல!', 'Idhu Race Course-nu per thaanda, race vidara edam illa!', 'It is only NAMED Race Course. You cannot race here!'),
   L('நீ ஓட்டறது வண்டியா, வாஷிங் மெஷினா? இந்த ஆட்டம் ஆடுது!', 'Nee ottaradhu vandiya, washing machine-aa? Indha aattam aadudhu!', 'Is that a bike or a washing machine? Look at it shake!'),
   L('வீரம்னா வேகம் இல்லடா, பிரேக் புடிக்கறது!', 'Veeram-na vegam illada, brake pudikkaradhu!', 'Speed is not courage. Braking is courage!'),
   L('எனக்கே பார்ட்டி லேட்டு, உனக்கு என்ன பட்டாபிஷேகமா?', 'Enakke party late-u, unakku enna pattaabishegama?', 'We are late for a party. Are you late for your coronation?'),
   L('ஒரே வண்டில மூணு பேரு, மூணு பேருக்கும் மூளை ஒண்ணு!', 'Ore vandi-la moonu peru, moonu perukkum moolai onnu!', 'Three on one bike, sharing one brain!'),
   L('சைலன்சர கழட்டிட்டு சத்தத்த மட்டும் ஓட்டறியா?', 'Silencer-a kazhattittu satthatha mattum ottariya?', 'You removed the silencer and now you ride only the noise?'),
   L('ஸ்டண்ட் பண்ணா கைதட்ட மாட்டோம், கட்டு தான் போடுவாங்க!', 'Stunt panna kai thatta maattom, kattu thaan poduvaanga!', 'Stunts get you a bandage, not applause!'),
   L('நீ போற வேகத்துக்கு உன் நெழலே பின்னாடி வருதுடா!', 'Nee pora vegathukku un nezhale pinnaadi varudhuda!', 'You are so fast, your own shadow is running late!'),
   L('ரோடு எல்லாருக்கும் பொதுடா! உன் பேர்ல பட்டா இருக்கா?', 'Road ellaarukkum podhuda! Un per-la patta irukka?', 'The road belongs to everyone! Do you have the land papers?'),
   L('ஹெல்மெட் கைல எதுக்கு? முட்டிக்கு அடி படும்னா?', 'Helmet kai-la edhukku? Muttikku adi padum-na?', 'Why is the helmet on your arm? Protecting your elbow?'),
   L('ஓட்டுடா ஓட்டு! அடுத்த சிக்னல்ல ஆம்புலன்ஸ் ஃப்ரீ!', 'Ottuda ottu! Adutha signal-la ambulance free!', 'Go on, race! The next signal gives a free ambulance!')]
];
const SHOUT_NAMES = ['Polite', 'Hot', 'Full fire'];

/* best = which shout works */
const DRIVERS = {
  bus:   { name: 'Town bus', best: 1, hint: 'He only hears a HOT shout', model: 'bus', speed: 8,
           reply: [L('ஓரம் போ தம்பி, ஓரம் போ!', 'Oram po thambi, oram po!', 'Move aside, boy!'),
             L('பஸ்சுக்கு பின்னாடி நிக்கறதும் ஒரு பாக்கியம் தம்பி!', 'Bus-ukku pinnaadi nikkaradhum oru baakkiyam thambi!', 'Standing behind my bus is a blessing, boy!'),
             L('சில்லறை இல்ல, வழியும் இல்ல!', 'Sillarai illa, vazhiyum illa!', 'No change, and no way through!')],
           ok: [L('ரைட் ரைட்! போலாம் ரைட்!', 'Right right! Polaam right!', 'Okay okay, go ahead!'),
          L('யப்பா, இந்த சத்தத்துக்கு டிக்கெட்டே வேண்டாம், போ!', 'Yappa, indha satthathukku ticket-e vendaam, po!', 'With a voice like that you ride free. Go!')] },
  auto:  { name: 'Share auto', best: 1, hint: 'Give him a HOT one', model: 'auto', speed: 7,
           reply: [L('அவசரம்னா பறந்து போ தம்பி!', 'Avasaram-na parandhu po thambi!', "If you're in a hurry, fly!"),
             L('இன்னும் ஒரு ஆள் ஏறணும், இரு தம்பி!', 'Innum oru aal eranum, iru thambi!', 'One more passenger will fit. Wait, boy!'),
             L('ஆட்டோ எங்க திரும்பும்னு ஆட்டோவுக்கே தெரியாது!', 'Auto enga thirumbum-nu auto-vukke theriyaadhu!', 'Even the auto does not know where it will turn!')],
           ok: [L('சரி சரி, கோவிச்சுக்காத!', 'Seri seri, kovichukkaadha!', "Okay okay, don't be angry!"),
          L('போ ராசா போ, மீட்டர் எனக்கு ஓடட்டும்!', 'Po raasa po, meter enakku odattum!', 'Go, my king, go. Let my meter run!')] },
  uncle: { name: 'Wrong-side uncle', best: 0, hint: 'He is an elder. Be POLITE', model: 'scooter', speed: 4, wrong: true,
           reply: [L('எல்லாரும் இப்படித்தானே போறாங்க!', 'Ellarum ippadi-thaane poraanga!', 'Everyone goes like this!'),
             L('நான் சரியா தான் வர்றேன், ரோடு தான் தப்பா போகுது!', 'Naan seriya thaan varren, road thaan thappa pogudhu!', 'I am going the right way. The road is wrong!'),
             L('நாப்பது வருசமா இப்படித்தான் வர்றேன் தம்பி!', 'Naappadhu varusama ippadithaan varren thambi!', 'I have come this way for forty years, boy!')],
           ok: [L('மரியாதையா சொன்ன. வழி விடறேன்!', 'Mariyaadhaiya sonna. Vazhi vidaren!', 'You asked with respect. I will give way!'),
          L('தங்கமான பசங்க! போங்க, பாத்துப் போங்க!', 'Thangamaana pasanga! Ponga, paathu ponga!', 'Golden boys! Go, go carefully!')] },
  phone: { name: 'Phone-talking car', best: 1, hint: 'Shout HOT, he is on a call', model: 'car', speed: 7.5,
           reply: [L('இரு மச்சி, யாரோ கத்தறான்!', 'Iru machi, yaaro kattharaan!', 'Hold on, someone is shouting!'),
             L('ஆங்… சிக்னல் இல்ல மச்சி. ரோட்ல இல்ல, ஃபோன்ல!', 'Aang… signal illa machi. Road-la illa, phone-la!', 'No signal, bro. Not on the road, on the phone!'),
             L('மீட்டிங்ல இருக்கேன், அப்புறம் திட்டுங்க!', 'Meeting-la irukken, appuram thittunga!', 'I am in a meeting. Scold me later!')],
           ok: [L('அய்யோ, சாரி சாரி!', 'Ayyo, sorry sorry!', 'Oh no, sorry sorry!'),
          L('மச்சி வெச்சிடறேன், உசுரு முக்கியம்!', 'Machi vechidaren, usuru mukkiyam!', 'Hanging up, bro. Life comes first!')] },
  boys:  { name: 'Speed bike boys', best: 2, hint: 'Only FULL FIRE works on them', model: 'racer', speed: 10,
           reply: [L('என்ன பாஸ், ரேஸ் வரியா?', 'Enna boss, race variya?', 'What boss, want to race?'),
             L('ரீல்ஸ் ஓடுது பாஸ், நடுவுல வராத!', 'Reels odudhu boss, naduvula varaadha!', 'We are filming a reel, boss. Get out of the shot!'),
             L('உன் வண்டி ஸ்டார்ட் ஆகறதுக்குள்ள நாங்க ஊட்டி!', 'Un vandi start aagaradhukkulla naanga Ooty!', 'Before your bike starts, we will be in Ooty!')],
           ok: [L('அண்ணா, மன்னிச்சிருங்ணா!', 'Anna, mannichirunganna!', 'Sorry, big brother!'),
          L('அண்ணா, அப்பாட்ட மட்டும் சொல்லிராதீங்ணா!', 'Anna, appa-tta mattum solliraadheenganna!', 'Please do not tell my father, brother!')] }
};

const LINES = {
  crash: [L('ஐயோ! என் பார்ட்டி சட்டை!', 'Aiyo! En party sattai!', 'Oh no! My party shirt!'),
          L('மச்சா, உயிரோட தான் இருக்கோமா?', 'Machaa, uyiroda thaan irukkoma?', 'Bro, are we still alive?'),
          L('யூடியூப்ல ஓட்ட கத்துக்கிட்டியா?', 'YouTube-la otta kathukkittiya?', 'Did you learn riding on YouTube?'),
          L('இடிச்சது வண்டி இல்லடா, என் கனவு!', 'Idichadhu vandi illada, en kanavu!', 'You did not hit a vehicle. You hit my dreams!'),
          L('நான் பின்னாடி இருக்கேன்னு ஞாபகம் இருக்கா?', 'Naan pinnaadi irukken-nu nyaabagam irukka?', 'Do you remember that I am sitting behind you?')],
  cow: L('கோமாதா, வழி விடு தாயே!', 'Gomaadha, vazhi vidu thaaye!', 'Mother cow, please let us go!'),
  half: L('டேய், ஒரு நிமிஷம் தான்டா!', 'Dei, oru nimisham thaanda!', 'Only one minute left!'),
  thirty: L('டேய், முப்பது செகண்டு தான்டா!', 'Dei, muppadhu second-u thaanda!', 'Only thirty seconds left!'),
  ten: L('பத்து! ஓட்டுடா ஓட்டுடா!', 'Pathu! Ottuda ottuda!', 'Ten! Ride, ride!'),
  got: L('பார்சல் வந்துருச்சு, போலாம் ரைட்!', 'Parcel vandhuruchu, polaam right!', 'Got the parcel, go go!'),
  dance: L('ஸ்டெப்பு எப்படி மச்சா?', 'Step-u eppadi machaa?', "How's my dance step?"),
  dad: L('டேய், எங்கடா இருக்க?', 'Dei, engada irukka?', 'Where are you, son?'),
  library: L('அப்பா, லைப்ரரில இருக்கேன்பா!', 'Appa, library-la irukken-pa!', "Dad, I'm at the library!"),
  dad2: L('லைப்ரரில எதுக்குடா பஸ் ஹாரன்?', 'Library-la edhukkuda bus horn?', 'Why is there a bus horn in the library?'),
  angry: L('தொண்டை போச்சுடா! கொஞ்சம் தண்ணி குடு!', 'Thondai pochuda! Konjam thanni kudu!', 'My throat is gone! Give me water!'),
  police: L('ஏய்! என்ன சத்தம் இங்க?', 'Ei! Enna sattham inga?', 'Hey! What is this noise?'),
  right: L('மச்சா, அக்கட்ட திரும்பு!', 'Machaa, akkatta thirumbu!', 'Bro, turn that side! (right)'),
  left: L('மச்சா, இக்கட்ட திரும்பு!', 'Machaa, ikkatta thirumbu!', 'Bro, turn this side! (left)'),
  back: L('டேய், வந்த வழியே திரும்புடா!', 'Dei, vandha vazhiye thirumbuda!', 'Hey, turn around!'),
  cakehit: L('கேக்கு அழுவுதுடா!', 'Cake-u azhuvudhu-da!', 'The cake is crying!'),
  out: [L('பார்ட்டி போச்சு, பரோட்டா தான் மிச்சம்!', 'Party pochu, parotta thaan micham!', 'No party, only parotta is left!'),
        L('போச்சு! எல்லாம் போச்சு!', 'Pochu! Ellaam pochu!', 'Gone! Everything is gone!'),
        L('உன்ன நம்பி சட்டை வேற அயர்ன் பண்ணேன்!', 'Unna nambi sattai vera iron pannen!', 'I even ironed my shirt, trusting you!')],
  start: L('மச்சா, வண்டி எடு! பார்ட்டிக்கு காசு வேணும்!', 'Machaa, vandi edu! Partykku kaasu venum!', 'Bro, take the bike! We need party money!')
};

/* Small talk on quiet roads: the friend starts, the rider answers */
const CHAT = [
  [L('மச்சா, பார்ட்டில நான் ஹீரோ மாதிரி என்ட்ரி குடுக்கணும்!', 'Machaa, party-la naan hero maadhiri entry kudukkanum!', 'Bro, I need a hero entry at that party!'), L('மொதல்ல செருப்ப மாத்து!', 'Modhalla seruppa maathu!', 'First change your slippers!')],
  [L('மச்சா, வண்டில ஏதோ சத்தம் வருதே?', 'Machaa, vandi-la edho sattham varudhe?', 'Bro, what is that noise from the bike?'), L('அது வண்டி இல்ல, உன் வயிறு!', 'Adhu vandi illa, un vayiru!', 'That is not the bike. That is your stomach!')],
  [L('என்ன விட்டா இந்த ஊர்ல அழகன் யாரு?', 'Enna vitta indha oor-la azhagan yaaru?', 'Who in this town is more handsome than me?'), L('கண்ணாடி இல்லாத ஊருக்கு போலாம் வா!', 'Kannaadi illaadha oorukku polaam vaa!', 'Let us move to a town with no mirrors!')],
  [L('மச்சா, டிப்ஸ் வந்தா ஆளுக்கு பாதி!', 'Machaa, tips vandha aalukku paadhi!', 'Bro, we split the tips half and half!'), L('நீ ஒக்காந்து வர்றதுக்கு எதுக்கு பாதி?', 'Nee okkaandhu varradhukku edhukku paadhi?', 'Half? For sitting?')],
  [L('எனக்கு டான்ஸ் ஆடத் தெரியும்னு சொன்னேனா?', 'Enakku dance aada theriyum-nu sonnena?', 'Did I tell you I can dance?'), L('ஆமா, டாக்டர் கூட பயந்துட்டார்!', 'Aama, doctor kooda bayandhuttaar!', 'Yes. Even the doctor got scared!')],
  [L('மச்சா, வேகமா போ! ஆனா மெதுவா போ!', 'Machaa, vegama po! Aana medhuva po!', 'Bro, go fast! But go slowly!'), L('அப்ப நீ எறங்கி நடந்து வா!', 'Appa nee erangi nadandhu vaa!', 'Then get down and walk!')],
  [L('நாளைக்கு இருந்து நான் ஜிம்முக்கு போறேன்!', 'Naalaikku irundhu naan gym-ukku poren!', 'From tomorrow I am going to the gym!'), L('மூணு வருசமா அந்த நாளைக்கு வரவே இல்ல!', 'Moonu varusama andha naalaikku varave illa!', 'That tomorrow has not come for three years!')],
  [L('மச்சா, நம்ம பேர்ல ஒரு சிலை வெப்பாங்களா?', 'Machaa, namma per-la oru silai veppaangala?', 'Bro, will they put up a statue of us?'), L('வெப்பாங்க, ஸ்பீட் பிரேக்கரா!', 'Veppaanga, speed breaker-aa!', 'They will. As a speed breaker!')]
];

/* Party ending, line by line */
const PARTY = [
  ['friend', L('வந்துட்டோம் மச்சா, உள்ள போலாம் வா!', 'Vandhuttom machaa, ulla polaam vaa!', "We made it, let's go in!")],
  ['uncle', L('ஏந்தம்பி, நீங்களா? இது ஒன்வே டான்ஸ் ஃப்ளோர்!', 'Yen thambi, neengala? Idhu one-way dance floor!', 'You two? This is a one-way dance floor!')],
  ['conductor', L('டிஜே கண்டக்டர் பேசறேன்! எல்லாரும் உள்ள போங்க, படில நிக்காதீங்க!', 'DJ Conductor pesaren! Ellarum ulla ponga, padi-la nikkaadheenga!', 'DJ Conductor here! Move inside, no standing on the steps!')],
  ['auto', L('மீட்டருக்கு மேல டான்ஸ் ஆடலாம்!', 'Meter-ukku mela dance aadalaam!', "Tonight we dance above the meter!")],
  ['dad', L('டேய்… இது தான் உன் லைப்ரரியா?', 'Dei… idhu thaan un library-aa?', 'So… THIS is your library?')],
  ['friend', L('அப்பா! நீங்க எப்படி இங்க?!', 'Appa! Neenga eppadi inga?!', 'Dad! How are YOU here?!')],
  ['dad', L('அம்மாட்ட சொல்லாத. நானும் லைப்ரரில தான் இருக்கேன்!', 'Amma-tta sollaadha. Naanum library-la thaan irukken!', "Don't tell your mother. I'm at the library too!")]
];

/* Invented shop names for the signboards */
const SIGNS = [
  ['சும்மா சில்க்ஸ்', 'SUMMA SILKS'], ['லொள்ளு டெக்ஸ்டைல்ஸ்', 'LOLLU TEXTILES'], ['அம்மிணி சாரீஸ்', 'AMMINI SAREES'], ['மச்சான் மொபைல்ஸ்', 'MACHAAN MOBILES'],
  ['மாமா மெஸ்', 'MAMA MESS'], ['ஏனுங் பேக்கரி', 'YENUNG BAKERY'], ['சோம்பேறி டீ கடை', 'SOMBERI TEA'], ['பஞ்சாயத்து பரோட்டா', 'PANCHAYAT PAROTTA'],
  ['பளபள ஜுவல்லரி', 'PALA PALA JEWELS'], ['தம்பி டெய்லர்ஸ்', 'THAMBI TAILORS'], ['ஜாலி டிராவல்ஸ்', 'JOLLY TRAVELS'], ['அக்கா இட்லி கடை', 'AKKA IDLI'],
  ['கிழிஞ்ச நோட்டு பேங்க்', 'KIZHINJA FINANCE'], ['ரைட் ரைட் ஆட்டோஸ்', 'RIGHT RIGHT AUTOS'], ['சூப்பரு சலூன்', 'SUPERU SALOON'], ['தலைவலி மெடிக்கல்ஸ்', 'THALAIVALI MEDICALS'],
  ['அண்ணாச்சி மளிகை', 'ANNACHI STORES'], ['பூ மார்க்கெட்', 'POO MARKET'], ['வெயிட் பண்ணு ஹோட்டல்', 'WAIT PANNU HOTEL'], ['கொங்கு கூல் பார்', 'KONGU COOL BAR'],
  ['படிப்பு டியூஷன்', 'PADIPPU TUITION'], ['ஷாக் எலக்ட்ரிக்கல்ஸ்', 'SHOCK ELECTRICALS'], ['தூக்கம் மெத்தைகள்', 'THOOKKAM BEDS'], ['சிரிப்பு டென்டல்', 'SIRIPPU DENTAL'],
  ['ஓசி காபி', 'OSI COFFEE'], ['காத்து பம்ப்ஸ்', 'KAATHU PUMPS'], ['வாங்க வாங்க', 'VAANGA VAANGA'], ['நல்ல நேரம் வாட்ச்', 'NALLA NERAM WATCH'],
  ['பட்டாசு பாய்ஸ்', 'PATTAASU BOYS'], ['கம்முனு பர்னிச்சர்', 'GAMMUNU FURNITURE'], ['செம ஷூஸ்', 'SEMA SHOES'], ['மழை குடைகள்', 'MAZHAI UMBRELLAS']
];
