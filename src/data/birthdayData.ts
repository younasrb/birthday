export interface MemoryItem {
  num: string;
  title: string;
  desc: string;
  c1: string;
  c2: string;
}

export interface CatFamilyMember {
  name: string;
  color: string;
  wish: string;
}

export interface ChatLine {
  sender: 'me' | 'her';
  text: string;
}

export interface CouponItem {
  id: string;
  title: string;
  desc: string;
}

export interface ReportItem {
  subject: string;
  grade: string;
  isBad?: boolean;
}

export interface GallerySlot {
  id: number;
  label: string;
  c1: string;
  c2: string;
}

export interface MemoryLaneSlide {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  image: string;
  fallbackC1: string;
  fallbackC2: string;
}

export type GiftIllustrationKind =
  | 'star-moon'
  | 'floral-bouquet'
  | 'golden-crown'
  | 'teacup-joy'
  | 'lucky-charm'
  | 'cat-balloon';

export interface DigitalGiftCard {
  id: string;
  category: 'Birthday Wish' | 'Lucky Blessing';
  title: string;
  message: string;
  blessingNote: string;
  illustration: GiftIllustrationKind;
  accent1: string;
  accent2: string;
}

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  memoryNote: string;
}

export const BIRTHDAY_NAME = 'Hani';

// 15 December 2026, 00:00:00 local time
export const BIRTHDAY_TARGET_TIMESTAMP = new Date(2026, 11, 15, 0, 0, 0).getTime();

export const LETTER_TEXT =
  'Happy Birthday Hani. Allah tumhein hamesha khush rakhe, tumhari zindagi mein pyaar, kamyabi aur sukoon ho. Tum meri zindagi ka sab se khoobsurat hissa ho, aur main har din shukar karta hoon ke tum meri choti behna ho, meri sis from another mother. Hum door rehte hain, magar dil se hamesha qareeb hain. Tumhara bhai hamesha tumhare saath hai.';

export const MARQUEE_ITEMS = [
  'Happy Birthday Hani',
  'Sis from another mother',
  'Meri choti behna',
  'Love you lots',
];

export const MEMORIES: MemoryItem[] = [
  {
    num: '01',
    title: 'Pehli Mulaqat',
    desc: 'Wo din jab pehli baar mile, aur lagta hi nahi tha ke hum itne qareeb aa jayenge.',
    c1: '#ff7aa8',
    c2: '#7b5cff',
  },
  {
    num: '02',
    title: 'Jhagre aur Sulah',
    desc: 'Choti choti larai aur phir ek hi pal mein hansna. Yehi behna ka rishta hai.',
    c1: '#f4a259',
    c2: '#e8467c',
  },
  {
    num: '03',
    title: 'Late Night Calls',
    desc: 'Der raat tak phone aur chat par ki gayi baatein, raaz aur hansi ke fawwaray.',
    c1: '#5b6cff',
    c2: '#2a1b5e',
  },
  {
    num: '04',
    title: 'Jab Milte Hain',
    desc: 'Jab bhi milte hain, wo din yaadgar ban jata hai, khaane peene aur dher saari masti ke saath.',
    c1: '#29c7ac',
    c2: '#4dabff',
  },
  {
    num: '05',
    title: 'Door Reh Kar Bhi Saath',
    desc: 'Hum alag rehte hain, magar jab bhi zarurat padi, tum hamesha saath khadi rahi.',
    c1: '#e8467c',
    c2: '#b8832a',
  },
];

export const MEMORY_LANE_SLIDES: MemoryLaneSlide[] = [
  {
    id: 'cake-glow',
    title: 'Meethi Yaadein aur Cake',
    subtitle: 'Celebration Night',
    caption: 'Har saal ki tarah aaj bhi wahi khushi, wahi roshni aur tumhari pyari muskurahat.',
    image: '/src/assets/images/memory_lane_cake_1795181209951.jpg',
    fallbackC1: '#ff7aa8',
    fallbackC2: '#7b5cff',
  },
  {
    id: 'late-night-chai',
    title: 'Der Raat ki Chai aur Baatein',
    subtitle: 'Sibling Hangouts',
    caption: 'Baarish ki shaam, garam chai aur kabhi na khatam hone wali hamari guftagu.',
    image: '/src/assets/images/memory_lane_chai_1795181210436.jpg',
    fallbackC1: '#f4a259',
    fallbackC2: '#e8467c',
  },
  {
    id: 'ginger-cat-gifts',
    title: 'Billi aur Birthday Gifts',
    subtitle: 'Hani’s Favorite Things',
    caption: 'Pyaari si billi, gulaab ki khushboo aur bhai ki taraf se dher saare surprises.',
    image: '/src/assets/images/memory_lane_cat_1795181209352.jpg',
    fallbackC1: '#e8467c',
    fallbackC2: '#b8832a',
  },
  {
    id: 'twilight-terrace',
    title: 'Shaam ki Roshni aur Dua',
    subtitle: 'Always Close at Heart',
    caption: 'Door rehte hain magar har khubsurat shaam mein tumhein aur tumhari hansi ko yaad karta hoon.',
    image: '/src/assets/images/memory_lane_sunset_1795181207496.jpg',
    fallbackC1: '#5b6cff',
    fallbackC2: '#2a1b5e',
  },
];

export const GALLERY_SLOTS: GallerySlot[] = [
  { id: 1, label: 'Moment 1', c1: '#ff7aa8', c2: '#7b5cff' },
  { id: 2, label: 'Moment 2', c1: '#f4a259', c2: '#e8467c' },
  { id: 3, label: 'Moment 3', c1: '#29c7ac', c2: '#4dabff' },
  { id: 4, label: 'Moment 4', c1: '#5b6cff', c2: '#2a1b5e' },
  { id: 5, label: 'Moment 5', c1: '#e8467c', c2: '#b8832a' },
  { id: 6, label: 'Moment 6', c1: '#8e7cc3', c2: '#ff7aa8' },
];

export const WHY_SPECIAL: string[] = [
  'Tumhari hansi har mehfil ko roshan kar deti hai.',
  'Tum dusron ka dard apna samajh leti ho.',
  'Tumhare saath har pal ek yaadgar pal ban jata hai.',
  'Tum hamesha mujhe support karti ho, chahe kuch bhi ho.',
  'Tum meri choti behna hi nahi, meri best friend bhi ho.',
];

export const CAT_FAMILY: CatFamilyMember[] = [
  { name: 'Mimi', color: '#f4a259', wish: 'Purr... Happy Birthday!' },
  { name: 'Luna', color: '#8e7cc3', wish: 'Aaj cake mera bhi hai!' },
  { name: 'Oreo', color: '#5b5b73', wish: 'Best choti behna ever, Hani, meow!' },
];

export const JAR_WISHES: string[] = [
  'Is saal tumhara har khwab poora ho.',
  'Hamesha muskurati raho.',
  'Tumhein dher saari khushiyan milein.',
  'Jahan jao, kamyabi tumhare saath ho.',
  'Zindagi mein sirf pyaar hi pyaar ho.',
  'Sehat aur sukoon tumhare saath rahe.',
];

export const ROASTS: string[] = [
  "Ek selfie lene mein 40 takes, aur phir bhi kehti ho 'achhi nahi aayi'.",
  'Jab bhi milte hain, mera khaana tumhara ho jata hai. Ye kahan ka insaaf hai?',
  "Phone 1% pe bhi kehti ho 'bas 2 minute'.",
  'Mujh se zyada billiyon se pyaar karti ho. Maine note kar liya hai.',
  'Mera message seen kar ke jawab dene mein 3 din lagana tumhara talent hai.',
  "Tum jitni der mein 'ready hoon' bolti ho, utni der mein main poori movie dekh loon.",
  "Call karo to 'abhi busy hoon', aur 5 ghante baad 'sorry, miss ho gayi'.",
];

export const DODGE_TAUNTS: string[] = [
  'Galat button, dobara try karo!',
  'Nahi nahi, phir se socho!',
  'Itni jaldi haar maan li?',
];

export const CHAT_MESSAGES: ChatLine[] = [
  { sender: 'me', text: 'Assalam o alaikum Hani 😄' },
  { sender: 'her', text: 'Walaikum assalam bhai! Kya hua, kuch chahiye?' },
  { sender: 'me', text: 'Kuch nahi, bas yaad dilana tha ke aaj ek khaas din hai' },
  { sender: 'her', text: 'Kaun sa? 🤔' },
  { sender: 'me', text: 'Aaj tumhari birthday hai, choti behna! 🎂' },
  { sender: 'her', text: 'Haan haan, pata tha. Gift kahan hai? 😏' },
  { sender: 'me', text: 'Gift load ho raha hai... 99% pe atka hua hai 😂' },
  { sender: 'her', text: 'Hamesha yehi bahana 🙄' },
  {
    sender: 'me',
    text: 'Door hoon magar dil se hamesha saath. Happy Birthday meri sis from another mother ❤️',
  },
  { sender: 'her', text: 'Aww love you bhai ❤️ Treat pakki!' },
];

export const BALLOON_WISHES: { wish: string; color: string }[] = [
  { wish: 'Tumhari har dua qabool ho.', color: '#ff4d8d' },
  { wish: 'Tumhein dher saari khushiyan milein.', color: '#ffb300' },
  { wish: 'Hamesha healthy aur khush raho.', color: '#7b5cff' },
  { wish: 'Tumhare saare khwab poore hon.', color: '#29c7ac' },
  { wish: 'Tum jahan jao, kamyabi saath ho.', color: '#ff7a59' },
  { wish: 'Tumhari hansi kabhi kam na ho.', color: '#4dabff' },
  { wish: 'Zindagi mein sirf sukoon aur pyaar ho.', color: '#e8467c' },
  { wish: 'Billiyan hamesha tumhare saath khelein.', color: '#8e7cc3' },
];

export const COUPONS: CouponItem[] = [
  {
    id: 'treat',
    title: 'Treat Coupon',
    desc: '1 pizza ya biryani, bhai ki taraf se, jab bhi milein',
  },
  {
    id: 'tang',
    title: 'Tang Karne ki Chhoot',
    desc: '1 din bhai ko jitna chaho tang karo',
  },
  {
    id: 'raaz',
    title: 'Raaz Rakhne ka Waada',
    desc: 'Koi bhi raaz, bhai ka muh band',
  },
  {
    id: 'gaana',
    title: 'Gaana Request',
    desc: 'Call pe jo gaana kaho, bhai gaayega (bura hi sahi)',
  },
];

export const REPORT_CARD: ReportItem[] = [
  { subject: 'Selfie banana', grade: 'A+' },
  { subject: 'Treat mangna', grade: 'A+' },
  { subject: 'Billiyon se pyaar', grade: '100%' },
  { subject: 'Bhai ko yaad karna', grade: 'B-' },
  { subject: 'Message ka jawab dena', grade: 'D', isBad: true },
  { subject: 'Phone charge rakhna', grade: 'F', isBad: true },
];

export const DARES: string[] = [
  'Abhi bhai ko 1 minute ki voice note bhejo.',
  'Bhai ko apni sab se funny selfie bhejo.',
  'Bhai se apni pasandida treat maango.',
  'Bhai ko 5 compliments do, sach mein 5.',
  'Bhai ko call karke Happy Birthday gaana sunao.',
  'Bhai ki tareef karo, poore 1 minute, bina ruke.',
  'Bhai ke message ka jawab abhi do, 3 din baad nahi.',
];

export const LIE_DETECTOR_RESULTS: string[] = [
  'JHOOT PAKDA GAYA! Tumne miss kiya, bas maanogi nahi.',
  'Result: Sach! Aww, bhai bhi tumhein miss karta hai.',
  'Machine confused hai: itna pyaar machine ne pehle kabhi nahi dekha.',
];

export const BIRTHDAY_TERMS: string[] = [
  'Aaj ke din bhai ko tang karna mana hai, kal se phir normal.',
  'Treat bhai ko deni hai, ye shart badal nahi sakti.',
  'Bhai ke message ka jawab 3 din ke andar dena zaroori hai.',
  'Billiyon ki photos bhai ko bhejna lazmi hai.',
  'Ye shartein sirf aaj ke liye hain... magar asal mein hamesha ke liye hain.',
];

export const DAILY_AFFIRMATIONS: string[] = [
  'Hani, you are stronger than you realize, kinder than you know, and deeply loved every single day.',
  'Tumhari muskurahat mein ek alag hi noor hai — kabhi khud ko kam mat samajhna, choti behna.',
  'Every step you take, no matter how small, is bringing you closer to the beautiful life you deserve.',
  'Mushkil din hamesha nahi rehte, lekin tumhara hosla aur tumhara bhai hamesha tumhare saath hai.',
  'You bring warmth and light into every room you walk into — never dim your sparkle for anyone.',
  'Aaj ka din bhi tumhara hai, kal ka din bhi. Keep dreaming big, Hani, you are meant for wonderful things.',
  'It is okay to rest, okay to take things slowly, and okay to be proud of how far you have already come.',
  'Tum jaisi ho, bilkul perfect ho — sis from another mother, aur sab se pyaari insaan.',
  'May peace find your heart, joy fill your mornings, and quiet confidence guide every choice you make.',
  'Whenever you doubt yourself, remember there is a bhai cheering for you louder than anyone else.',
];

export const DIGITAL_GIFT_CARDS: DigitalGiftCard[] = [
  {
    id: 'wish-starlight',
    category: 'Birthday Wish',
    title: 'Har Khwab Sitaron Sa Chamke',
    message:
      'May every quiet dream you carry in your heart unfold effortlessly this year, lighting up your days with wonder and joy.',
    blessingNote: 'Aasman ke sitaron se zyada roshan ho tumhara aane wala saal, Hani.',
    illustration: 'star-moon',
    accent1: '#7b5cff',
    accent2: '#ff7aa8',
  },
  {
    id: 'blessing-bloom',
    category: 'Lucky Blessing',
    title: 'Phoolon Jaisi Khushbu aur Sukoon',
    message:
      'Wherever you step this year, may kindness greet you first, gentle doors open for you, and peace always wrap around your heart.',
    blessingNote: 'Allah tumhari zindagi mein hamesha khushiyan aur barkat rakhe.',
    illustration: 'floral-bouquet',
    accent1: '#e8467c',
    accent2: '#f4a259',
  },
  {
    id: 'wish-crown',
    category: 'Birthday Wish',
    title: 'Queen of Every Room',
    message:
      'Stay unapologetically bright, fearless, and warm. You deserve every celebration, every sweet surprise, and every bit of applause.',
    blessingNote: 'Choti behna ho, magar dil ki rani ho hamesha!',
    illustration: 'golden-crown',
    accent1: '#d99b26',
    accent2: '#e8467c',
  },
  {
    id: 'blessing-chai',
    category: 'Lucky Blessing',
    title: 'Endless Warmth & Cozy Days',
    message:
      'Here is to slow rainy evenings, laughter that makes your cheeks hurt, warm chai cups, and memories we will talk about for decades.',
    blessingNote: 'Har shaam sukoon bhari aur har subah nayi umeed ke saath aaye.',
    illustration: 'teacup-joy',
    accent1: '#f4a259',
    accent2: '#7b5cff',
  },
  {
    id: 'blessing-lucky-star',
    category: 'Lucky Blessing',
    title: 'Chaar Guna Kamyabi aur Luck',
    message:
      'Consider this your official Lucky Blessing charm for the entire year ahead — good news, unexpected smiles, and golden opportunities.',
    blessingNote: 'Jis kaam mein haath dalo, us mein kamyabi aur aasani ho. Ameen.',
    illustration: 'lucky-charm',
    accent1: '#29c7ac',
    accent2: '#4dabff',
  },
  {
    id: 'wish-cat-party',
    category: 'Birthday Wish',
    title: 'Purrs, Balloons & Extra Cake',
    message:
      'May your year be packed with fluffy cat cuddles, zero low-battery moments, instant good-hair days, and unlimited birthday treats.',
    blessingNote: 'Mimi, Luna aur Oreo ki taraf se bhi dher saari birthday wishes!',
    illustration: 'cat-balloon',
    accent1: '#ff7aa8',
    accent2: '#b8832a',
  },
];

export const BIRTHDAY_TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'trivia-sulah',
    question: 'Hamari choti choti larai aur jhagron ke baad hamesha kya hota hai?',
    options: [
      'Ek hi pal mein hansna aur sulah ho jana',
      'Poora hafta baat band rehna',
      'Sirf formal salam dua',
      'Bhai chup chaap bhaag jata hai',
    ],
    correctIndex: 0,
    memoryNote: 'Yehi to behna-bhai ka rishta hai — 2 minute ka jhagra aur phir wahi hansi!',
  },
  {
    id: 'trivia-gift-99',
    question: 'Bhai ka Birthday Gift loader hamesha kis percentage par atak jata hai?',
    options: ['50%', '75%', '99% (network issue!)', '100% foran load ho jata hai'],
    correctIndex: 2,
    memoryNote: '99% pe wallet khali ho jata hai... magar duayein aur chocolate udhaar 100% pakki hain!',
  },
  {
    id: 'trivia-cats',
    question: 'Cat Corner mein Hani ki teenon pyaari billiyon ke naam kya hain?',
    options: [
      'Mimi, Luna aur Oreo',
      'Bella, Kitty aur Snowy',
      'Simba, Coco aur Leo',
      'Daisy, Mochi aur Ginger',
    ],
    correctIndex: 0,
    memoryNote: 'Mimi, Luna aur Oreo — teenon aaj birthday cake ka hissa maang rahi hain!',
  },
  {
    id: 'trivia-reply',
    question: 'Hani ke Report Card ke mutabiq, bhai ke message ka jawab dene ka famous talent kya hai?',
    options: [
      '3 seconds mein instant reply',
      'Seen karke 3 din mein jawab dena',
      'Sirf voice note bhejna',
      'Hamesha sirf sticker bhejna',
    ],
    correctIndex: 1,
    memoryNote: 'Pinky Promise yaad rakhna — ab 3 din ke andar jawab dena lazmi hai!',
  },
  {
    id: 'trivia-bond',
    question: 'Tum bhai ke liye sirf choti behna hi nahi, aur kya ho?',
    options: [
      'Sirf selfie partner',
      'Pizza aur biryani rival',
      'Meri Best Friend bhi ho',
      'Phone battery reminder',
    ],
    correctIndex: 2,
    memoryNote: 'Sis from another mother, meri choti behna, aur hamesha ki Best Friend!',
  },
];

export const LANTERN_WISHES: string[] = [
  'Har khwab poora ho, Hani',
  'Hamesha muskurati raho',
  'Endless joy & quiet peace',
  'Allah hamesha khush rakhe',
  'Best choti behna ever',
  'May your year sparkle bright',
  'Sukoon aur barkat hamesha',
  'Dream big, shine brighter',
  'Bhai hamesha saath hai',
  'Dher saari kamyabiyan',
  'Warm chai & cozy nights',
  'Pure magic all year long',
];

export const COMPATIBILITY_QUIZ_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'compat-hangout',
    question: 'Jab hum dono aamne saamne milte hain, to hamara favorite combo kya hota hai?',
    options: [
      'Khaana peena, dher saari masti aur yaadgar pal',
      'Sirf khamosh baith kar phone chalana',
      '10 minute mein bye bol kar chal dena',
      'Sirf serious padhai ki baatein karna',
    ],
    correctIndex: 0,
    memoryNote: 'Jab bhi milte hain, wo din khaane peene aur masti ke saath yaadgar ban jata hai!',
  },
  {
    id: 'compat-chai',
    question: 'Baarish ki shaam mein hamari sab se pasandida hangout vibe kya hoti hai?',
    options: [
      'Subah 5 baje jogging karna',
      'Garam chai aur kabhi na khatam hone wali baatein',
      'Bina baat kiye movie dekhna',
      'Traffic mein baithe rehna',
    ],
    correctIndex: 1,
    memoryNote: 'Baarish ki shaam, garam chai aur der raat tak hamari guftagu — unbeatable vibe!',
  },
  {
    id: 'compat-battery',
    question: 'Jab Hani ka phone 1% battery pe hota hai, to uska classic dialogue kya hota hai?',
    options: [
      '"Abhi charger lagati hoon"',
      '"Baad mein baat karte hain"',
      '"Bas 2 minute!"',
      '"Phone band kar rahi hoon"',
    ],
    correctIndex: 2,
    memoryNote: '1% battery par bhi "bas 2 minute" — ye classic Hani moment hai!',
  },
  {
    id: 'compat-treat',
    question: 'Special Coupons mein bhai ne Hani se kis birthday treat ka waada kiya hai?',
    options: [
      'Sirf ek glass paani',
      'Green salad aur soup',
      '1 pizza ya biryani, jab bhi milein',
      'Agle saal ki promise',
    ],
    correctIndex: 2,
    memoryNote: '1 pizza ya biryani — bhai ki taraf se pakki treat jab bhi milein!',
  },
  {
    id: 'compat-distance',
    question: 'Hum dono alag alag rehte hain, phir bhi hamara rishta kaisa hai?',
    options: [
      'Door reh kar bhi dil se hamesha qareeb aur saath',
      'Sirf Eid pe salam dua hoti hai',
      'Kabhi kabhi yaad aata hai',
      'Sirf formal rishta hai',
    ],
    correctIndex: 0,
    memoryNote: 'Chahe jitni bhi doori ho, hum dono dil se hamesha ek dusre ke saath hain!',
  },
];

export const GUIDE_SECTION_MESSAGES: { id: string; text: string }[] = [
  { id: 'cake', text: 'Candles bujhao aur dil mein wish maango!' },
  { id: 'letter', text: 'Ye letter bhai ne dil se likha hai.' },
  { id: 'mem', text: 'Yaadein swipe karke dekho.' },
  { id: 'chats', text: 'Hani aur bhai ki chat, dekho!' },
  { id: 'fun', text: 'Tabs badlo, tang karai aur games hain!' },
  { id: 'gift-box', text: '3D Gift Box pe click karo, andar ek khaas wish chhupi hai!' },
  { id: 'dua', text: 'Bhai ki dua... Ameen.' },
  { id: 'keep', text: 'Pinky promise aur keepsake card zaroor banana!' },
];

export const NAV_ITEMS: { id: string; label: string }[] = [
  { id: 'cake', label: 'Cake' },
  { id: 'letter', label: 'Letter' },
  { id: 'mem', label: 'Yaadein' },
  { id: 'chats', label: 'Chats' },
  { id: 'fun', label: 'Fun' },
  { id: 'gift-box', label: 'Gift' },
  { id: 'dua', label: 'Dua' },
  { id: 'keep', label: 'Keepsake' },
];
