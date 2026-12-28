/* All words, orders and drivers live here, so the slang can be changed without touching the game code.
   Every line has:  ta = Tamil,  tl = how it sounds,  en = meaning  */

const L = (ta, tl, en) => ({ ta, tl, en });

const TICKET = 680;           // a full day: all six fares
const ORDER_TIME = 120;       // seconds for one ride

/* place = [road start, road end, how far along 0-1, side: -1 left / 1 right]
   who = the customer's voice, look = [PEOPLE key, changes]. end = lines at the drop: ['cust' | 'hero', line] */
const ORDERS = [
  { name: 'College exam ride', who: 'student', man: 'College boy', look: ['Hostel', {}], pay: 80, sky: 'morning', traffic: 16, bad: [],
    start: ['CC1', 'CC2', .72, 1], pick: ['CC1', 'CC2', .25, -1], drop: ['D2', 'D3', .9, -1], from: 'Cross Cut Road auto stand', to: 'RS Puram, DB Road',
    note: 'Exam at ten. Do not get seen!',
    talk: [['cust', L('அண்ணா, எக்ஸாமுக்கு லேட்டு. ஆட்டோ அண்ணாவுக்கு அதுல டவுட்டு!', 'Anna, exam-ukku late-u. Auto anna-vukku adhula doubt-u!', 'I am late for my exam. The auto brother has doubts!')],
           ['hero', L('நீ பாஸ் ஆகறியோ இல்லையோ, நான் தப்பிக்கணும்!', 'Nee pass aagariyo illaiyo, naan thappikkanum!', 'Pass or fail, I need to escape!')]],
    end: [['cust', L('அண்ணா, பரீட்சைல பைக் டாக்ஸி பத்தி கட்டுரை வந்தா நீங்க தான் ஹீரோ!', 'Anna, pareetchai-la bike taxi pathi katturai vandha neenga thaan hero!', 'If the exam asks about bike taxis, you are my hero!')],
          ['hero', L('மார்க் வேணாம்பா, ஃபைவ் ஸ்டார் குடு!', 'Mark venaam-pa, five star kudu!', 'No marks needed, give five stars!')]] },
  { name: 'Shopping akka', who: 'akka', man: 'Akka with ten bags', look: ["Bride's", {}], pay: 90, sky: 'noon', traffic: 18, bad: [],
    start: ['G', 'N1', .24, -1], pick: ['G', 'B1', .7, -1], drop: ['CC2', 'CC3', .6, -1], from: 'Gandhipuram, Bharathiar Road', to: 'Cross Cut Road',
    note: 'Ten shopping bags on one bike!',
    talk: [['cust', L('தம்பி, பத்து பை இருக்கு. பதினோராவது நீ வெச்சுக்கோ!', 'Thambi, pathu pai irukku. Padhinoraavadhu nee vechukko!', 'I have ten bags. You hold the eleventh!')],
           ['hero', L('அக்கா, இது பைக்கா, லாரியா?', 'Akka, idhu bike-aa, lorry-aa?', 'Sister, is this a bike or a lorry?')]],
    end: [['cust', L('ஐயோ! ஒன்பது பை தான் இருக்கு!', 'Aiyo! Onbadhu pai thaan irukku!', 'Oh no! Only nine bags!')],
          ['hero', L('பத்தாவது ஆட்டோ அண்ணா கைல. போய் வாங்கிக்கோங்க!', 'Pathaavadhu auto anna kai-la. Poi vaangikkonga!', 'The auto brother has the tenth. Go and get it!')]] },
  { name: 'Bus stand rush', who: 'paati', man: 'Paati', look: ["Bride's", { hair: '#e9e6e0', saree: '#2f6b47', fat: 1.2 }], pay: 120, sky: 'noon', traffic: 20, bad: [],
    start: ['CC2', 'CC3', .6, -1], pick: ['H3', 'H4', .2, -1], drop: ['G', 'N1', .24, -1], from: '100 Feet Road auto stand', to: 'Gandhipuram town bus stand',
    note: 'The biggest auto stand. Sneak in!',
    talk: [['cust', L('பேராண்டி, இன்னும் வேகமா போடா! நான் சின்ன வயசுல சைக்கிள் ரேஸ் சாம்பியன்!', 'Peraandi, innum vegama poda! Naan chinna vayasula cycle race champion!', 'Faster, grandson! I was a cycle race champion!')],
           ['hero', L('பாட்டி, புடிச்சுக்கோங்க. பல்லு விழுந்தா நான் பொறுப்பு இல்ல!', 'Paati, pudichukkonga. Pallu vizhundhaa naan poruppu illa!', 'Hold tight, granny. I am not responsible for your teeth!')]],
    end: [['cust', L('சூப்பர் ரைடு டா! ரிட்டர்ன்ல வீலிங் பண்ணு!', 'Super ride da! Return-la wheeling pannu!', 'Super ride! Do a wheelie on the way back!')],
          ['hero', L('பாட்டி, உங்களுக்கு ஆட்டோ தான் சேஃப்டி!', 'Paati, ungalukku auto thaan safety!', 'Granny, an auto is safer for you!')]] },
  { name: 'Loud phone sir', who: 'talker', man: 'Phone sir', look: ['Office', {}], pay: 110, time: 130, sky: 'sunset', traffic: 20, bad: [],
    start: ['D2', 'D3', .9, -1], pick: ['D1', 'D2', .5, -1], drop: ['R0', 'R1', .15, -1], from: 'RS Puram auto stand', to: 'Race Course',
    note: 'He cannot stop talking loudly!',
    talk: [['cust', L('ஹலோ! ஆமா, பைக் டாக்ஸில தான் வரேன்! ரொம்ப ரகசியமா!', 'Hello! Aama, bike taxi-la thaan varen! Romba ragasiyama!', 'Hello! Yes, I am coming by bike taxi! Very secretly!')],
           ['hero', L('சார், ரகசியத்த மைக் வெச்சு சொல்றீங்களே!', 'Sir, ragasiyatha mic vechu solreengale!', 'Sir, you are announcing the secret on a mic!')]],
    end: [['cust', L('ஹலோ! டிரைவர் சூப்பர், ஆனா பயந்தாங்கொள்ளி!', 'Hello! Driver super, aana bayandhaangolli!', 'Hello! Great driver, but a scaredy cat!')],
          ['hero', L('சார், அத ஃபோன் வெச்சதுக்கு அப்புறம் சொல்லுங்க!', 'Sir, adha phone vechadhukku appuram sollunga!', 'Sir, say that after you hang up!')]] },
  { name: 'Rainy day uncle', who: 'maama', man: 'Maama', look: ['uncle', {}], pay: 130, sky: 'rain', traffic: 20, bad: [],
    start: ['AS', 'B2', .3, -1], pick: ['AS', 'A1', .5, -1], drop: ['M2', 'M3', .4, -1], from: 'Anna Statue auto stand', to: 'RS Puram',
    note: 'Road is wet. Brake early!',
    talk: [['cust', L('தம்பி, மழைல குடை புடிக்கட்டுமா? உனக்கு இல்ல, எனக்கு!', 'Thambi, mazhai-la kudai pudikkattuma? Unakku illa, enakku!', 'Shall I open the umbrella? For me, not for you!')],
           ['hero', L('மாமா, குடைய விரிச்சா நம்ம ஊட்டிக்கே பறந்துருவோம்!', 'Maama, kudaiya viricha namma Ooty-kke parandhuruvom!', 'Open it and we will fly to Ooty!')]],
    end: [['cust', L('நனைஞ்சுட்டேன். ஆனா ஆட்டோ மீட்டர விட கம்மி தான்!', 'Nananjutten. Aana auto meter-a vida kammi thaan!', 'I am soaked. Still cheaper than the auto meter!')],
          ['hero', L('மெதுவா மாமா! அந்த வார்த்தைய சொன்னா எனக்கு தான் அடி!', 'Medhuva maama! Andha vaarthaiya sonna enakku thaan adi!', 'Quietly! If they hear that, I get beaten!')]] },
  { name: 'The last ride', who: 'machi', man: 'Night shift guy', look: ['Cricket', {}], pay: 150, sky: 'night', traffic: 20, bad: [], final: true,
    start: ['R0', 'R1', .4, -1], pick: ['R1', 'R2', .8, -1], drop: ['G', 'H1', .5, -1], from: 'Race Course auto stand', to: 'Gandhipuram',
    note: 'One last ride for today.',
    talk: [['cust', L('ப்ரோ, இன்னைக்கு ஆட்டோ அண்ணாங்க கூட்டமா இருக்காங்க!', 'Bro, innaikku auto anna-nga koottama irukkaanga!', 'Bro, there is a crowd of auto drivers today!')],
           ['hero', L('பயப்படாத. நான் தான் பயப்படறேனே, அது போதும்!', 'Bayappadaadha. Naan thaan bayappadarene, adhu podhum!', 'Do not worry. I am scared enough for both of us!')]],
    end: [] }
];

/* What the rider says about the money after each ride */
const NOTE = {
  1: L('முதல் சவாரி காசு! டீ குடிக்கலாம், பஜ்ஜி கிடையாது!', 'Mudhal savaari kaasu! Tea kudikkalaam, bajji kidaiyaadhu!', 'First fare! Tea yes, bajji no!'),
  2: L('பெட்ரோல் காசு வந்துருச்சு!', 'Petrol kaasu vandhuruchu!', 'Petrol money is in!'),
  3: L('அம்மா மருந்துக்கு ஆச்சு!', 'Amma marundhukku aachu!', 'That covers mum medicine!'),
  4: L('EMI-ல பாதி வந்துருச்சு!', 'EMI-la paadhi vandhuruchu!', 'Half the EMI is in!'),
  5: L('இன்னும் ஒரே சவாரி, வாடகை ஓகே!', 'Innum ore savaari, vaadagai okay!', 'One more ride and the rent is done!'),
  6: L('இன்னைக்கு போதும்!', 'Innaikku podhum!', 'Enough for today!')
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
  crash: [L('ஐயோ! EMI வண்டி!', 'Aiyo! EMI vandi!', 'Oh no! The bike is still on EMI!'),
          L('உயிரோட தான் இருக்கோமா?', 'Uyiroda thaan irukkoma?', 'Are we still alive?'),
          L('ஆட்டோ கிட்ட தப்பிச்சு செவுத்துல மாட்டிக்கிட்டேனே!', 'Auto kitta thappichu sevuthula maattikkittene!', 'I escaped the auto and found a wall!')],
  half: L('ஒரு நிமிஷம் தான் இருக்கு!', 'Oru nimisham thaan irukku!', 'Only one minute left!'),
  thirty: L('முப்பது செகண்டு தான்!', 'Muppadhu second-u thaan!', 'Only thirty seconds!'),
  ten: L('பத்து! ஓட்டுடா ஓட்டுடா!', 'Pathu! Ottuda ottuda!', 'Ten! Ride, ride!'),
  right: L('ரைட்ல திரும்பணும்!', 'Right-la thirumbanum!', 'Turn right!'),
  left: L('லெஃப்ட்ல திரும்பணும்!', 'Left-la thirumbanum!', 'Turn left!'),
  back: L('வழி தப்பு, திரும்பு!', 'Vazhi thappu, thirumbu!', 'Wrong way, turn around!'),
  angry: L('தொண்டை போச்சுடா! கொஞ்சம் தண்ணி குடு!', 'Thondai pochuda! Konjam thanni kudu!', 'My throat is gone! Give me water!'),
  police: L('ஏய்! என்ன சத்தம் இங்க?', 'Ei! Enna sattham inga?', 'Hey! What is this noise?'),
  out: [L('கஸ்டமர் நடந்தே போயிட்டாரு!', 'Customer nadandhe poyittaaru!', 'The customer walked instead!'),
        L('ஒரு ஸ்டார் ரேட்டிங் கன்ஃபார்ம்!', 'Oru star rating confirm!', 'A one star rating for sure!'),
        L('போச்சு! எல்லாம் போச்சு!', 'Pochu! Ellaam pochu!', 'Gone! Everything is gone!')]
};

/* The opening story, about a minute: [who speaks, the card shown on screen, the line, seconds, camera shot] */
const STORY = [
  ['anna', 'காலை 6 மணி · ஆட்டோ ஸ்டாண்ட்', L('காலையில இருந்து உக்காந்திருக்கேன், ஒரு சவாரி கூட இல்ல.', 'Kaalaiyila irundhu ukkaandhirukken, oru savaari kooda illa.', 'Waiting since morning, not one ride.'), 6, 'wide'],
  ['anna', 'இன்றைய வருமானம் ₹0 · டீசல் செலவு ₹300', L('டீசல் விலை ஏறுது, மீட்டர் ஓட மாட்டேங்குது!', 'Diesel vilai erudhu, meter oda maattengudhu!', 'Diesel goes up, the meter does not move!'), 6, 'anna'],
  ['anna', 'ஆட்டோ லோன் · பசங்க ஸ்கூல் ஃபீஸ்', L('லோன் கட்டணும், பசங்க ஃபீஸ் கட்டணும். எங்க போவேன் நானு?', 'Loan kattanum, pasanga fees kattanum. Enga poven naanu?', 'The loan, the school fees. Where do I go?'), 7, 'auto'],
  ['anna', 'ஸ்டாண்ட்ல காத்திருப்பு · 9 மணி நேரம்', L('முன்னாடி டீ குடிக்க நேரம் இருக்காது. இப்போ டீ மட்டும் தான் இருக்கு.', 'Munnaadi tea kudikka neram irukkaadhu. Ippo tea mattum thaan irukku.', 'Once there was no time for tea. Now there is only tea.'), 7, 'anna'],
  ['hero', 'அதே ஊர்ல, இன்னொருத்தன்…', L('டிகிரி முடிச்சு ரெண்டு வருஷம். இன்னும் வேலை இல்ல.', 'Degree mudichu rendu varusham. Innum velai illa.', 'Two years after my degree, still no job.'), 6, 'hero'],
  ['hero', 'வீட்டு வாடகை ₹6,000 · பைக் EMI ₹2,850', L('EMI மட்டும் மாசம் தவறாம என்னை தேடி வருது!', 'EMI mattum maasam thavaraama ennai thedi varudhu!', 'Only the EMI comes looking for me, every month!'), 6, 'bike'],
  ['hero', 'அம்மா மருந்து · தங்கச்சி ஃபீஸ்', L('வேற வழி இல்ல. பைக் டாக்ஸி ஓட்டித்தான் ஆகணும்.', 'Vera vazhi illa. Bike taxi ottithaan aaganum.', 'No other way. I have to ride a bike taxi.'), 6, 'hero'],
  ['hero', 'ஒரே ஒரு பிரச்சனை…', L('ஆனா ஆட்டோ அண்ணாங்க பாத்தா, என் முதுகு டோலக் ஆகிடும்!', 'Aana auto anna-nga paathaa, en mudhugu dolak aagidum!', 'But if the auto brothers see me, my back becomes a drum!'), 6, 'bike'],
  ['anna', 'ரெண்டு பேருக்கும் கஷ்டம் · யாரும் வில்லன் இல்ல', L('பைக் டாக்ஸி மட்டும் கண்ல பட்டா… விடவே மாட்டேன்!', 'Bike taxi mattum kanla patta… vidave maatten!', 'If I spot a bike taxi, I will not let it go!'), 6, 'wide'],
  ['hero', 'TRAPIDO · முதல் ரைடு வருது', L('ரைடு வந்துருச்சு. கடவுளே, காப்பாத்து!', 'Ride vandhuruchu. Kadavule, kaappaathu!', 'A ride has come. God, save me!'), 5, 'hero']
];

/* The stand, the pickup and the chase */
const STAND = {
  hello: L('அண்ணா, TRAPIDO நீங்க தானே?', 'Anna, TRAPIDO neenga thaane?', 'Brother, are you the TRAPIDO?'),
  hush: L('அய்யோ, மெதுவா! நான் உங்க சித்தி பையன்!', 'Aiyo, medhuva! Naan unga sithi paiyan!', 'Quietly! I am your cousin!'),
  doubt: L('சித்தி பையனா? OTP சொல்லி ஏறுற சித்தி பையன நான் பாத்ததே இல்ல!', 'Sithi paiyanaa? OTP solli erura sithi paiyana naan paathadhe illa!', 'A cousin who boards with an OTP? Never seen one!'),
  act: L('மாமா! ஊர்ல இருந்து எப்ப வந்தீங்க?', 'Maama! Oorla irundhu eppa vandheenga?', 'Uncle! When did you come from the village?'),
  otp: L('OTP சொல்லுங்க, ஆனா காதுல சொல்லுங்க.', 'OTP sollunga, aana kaadhula sollunga.', 'Tell me the OTP, but whisper it in my ear.'),
  spotted: L('அதோ பைக் டாக்ஸி! விடாதீங்க!', 'Adho bike taxi! Vidaadheenga!', 'There is a bike taxi! Do not let him go!')
};
const CHASE = [
  ['anna', L('டேய் நில்லுடா! மீட்டர் போடாமலே துரத்துறேன்!', 'Dei nilluda! Meter podaamale thurathuren!', 'Stop! I am chasing you without the meter!')],
  ['anna2', L('அண்ணே, அந்த வயலட் சட்டைய புடிங்க!', 'Anne, andha violet sattaiya pudinga!', 'Catch that violet shirt!')],
  ['cust', L('அண்ணா, ஆட்டோ கண்ணாடில என் மூஞ்சி தெரியுது!', 'Anna, auto kannaadi-la en moonji theriyudhu!', 'I can see my face in the auto mirror!')],
  ['anna', L('உன் சித்தி பையன் லிஸ்ட்ல இது ஏழாவது!', 'Un sithi paiyan list-la idhu ezhaavadhu!', 'That is your seventh cousin today!')],
  ['hero', L('அண்ணா, கனவுன்னு நெனச்சுக்கோங்க!', 'Anna, kanavu-nu nenachukkonga!', 'Brother, just think it was a dream!')],
  ['anna2', L('என் ஆட்டோ பழசுடா, கோபம் புதுசு!', 'En auto pazhasuda, kobam pudhusu!', 'My auto is old, my anger is new!')]
];
const ESCAPE = [L('ச்சே! கேஸ் தீர்ந்துடுச்சு! நாளைக்கு வாடா!', 'Chae! Gas theerndhuduchu! Naalaikku vaada!', 'Out of gas! Come tomorrow!'),
  L('மூச்சு வாங்குது… எனக்கு இல்ல, ஆட்டோவுக்கு!', 'Moochu vaangudhu… enakku illa, auto-vukku!', 'Out of breath. Not me, the auto!')];
const CAUGHT = L('மாட்டுனியா! இந்த சவாரி காசு எங்க டீ செலவுக்கு!', 'Maattuniyaa! Indha savaari kaasu enga tea selavukku!', 'Got you! This fare pays for our tea!');

/* The last ride: they catch him, sit down and talk. [who, line] */
const PEACE = [
  ['anna', L('டேய்! ஏன்டா தினமும் எங்க பொழப்புல கை வைக்கற?', 'Dei! Yenda dhinamum enga pozhappula kai vaikkara?', 'Why do you take our living every day?')],
  ['hero', L('அண்ணா, அடிக்கறதுக்கு முன்னாடி ஒரு டீ. அப்புறம் என் கதைய கேளுங்க.', 'Anna, adikkaradhukku munnaadi oru tea. Appuram en kadhaiya kelunga.', 'One tea before you hit me. Then hear my story.')],
  ['hero', L('வேலை இல்ல அண்ணா. வாடகை, EMI, அம்மா மருந்து. வேற வழி தெரியல.', 'Velai illa anna. Vaadagai, EMI, amma marundhu. Vera vazhi theriyala.', 'No job. Rent, EMI, medicine. I saw no other way.')],
  ['anna', L('எனக்கும் அதே கதை தான்டா. சவாரி இல்ல, லோன் இருக்கு, ஃபீஸ் இருக்கு.', 'Enakkum adhe kadhai thaanda. Savaari illa, loan irukku, fees irukku.', 'My story is the same. No rides, a loan, school fees.')],
  ['hero', L('அப்ப நம்ம ரெண்டு பேரும் ஒரே படகு தான் அண்ணா.', 'Appa namma rendu perum ore padagu thaan anna.', 'So we are both in the same boat.')],
  ['anna', L('படகு இல்லடா, ஒரே ரோடு. சண்டை போட்டா ரெண்டு பேருக்கும் நஷ்டம்.', 'Padagu illada, ore road-u. Sandai pottaa rendu perukkum nashtam.', 'Not a boat, the same road. Fighting costs us both.')],
  ['anna', L('சரி! நீ பைக்ல ஓட்டு, நான் ஆட்டோல ஓட்டுறேன்!', 'Seri! Nee bike-la ottu, naan auto-la otturen!', 'Done! You ride the bike, I will drive the auto!')],
  ['hero', L('டீ காசு மட்டும் நீங்க குடுங்க அண்ணா!', 'Tea kaasu mattum neenga kudunga anna!', 'But you pay for the tea!')],
  ['anna', L('அது மட்டும் முடியாதுடா!', 'Adhu mattum mudiyaadhu-da!', 'That, never!')]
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
