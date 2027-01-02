// Quick messages and reply suggestions, only in the chosen chat language. Fixed phrases: no chat text leaves the app.
const intents = ["salam", "thanks", "sorry", "morning", "night", "bye", "eaten", "how", "doing", "sleep", "married", "work", "from", "home", "name", "age", "contact", "photo", "friend", "there", "like", "weather", "love", "fine", "hello", "yesno", "other"] as const;
type Intent = (typeof intents)[number] | "open";

// Checked in this order, so the more specific question wins. Covers each language plus common romanized typing.
const patterns: [Intent, RegExp][] = [
  ["salam", /\bass?alam|\bsalam\b|আসসালাম|সালাম|السلام|سلام/i],
  ["thanks", /\bthank|\bthx\b|dhonn?obad|ধন্যবাদ|terima kasih|makasih|shukriya|धन्यवाद|शुक्रिया|شکریہ|شكرا|谢谢|謝謝|நன்றி|nandri/i],
  ["sorry", /\bsorry\b|দুঃখিত|সরি|\bmaaf\b|माफ़|माफ|معاف|آسف|对不起|對不起|மன்னி/i],
  ["morning", /good morning|সুপ্রভাত|শুভ সকাল|selamat pagi|सुप्रभात|صبح بخیر|صباح|早上好|早安|காலை வணக்கம்/i],
  ["night", /good ?night|শুভ রাত্রি|selamat (tidur|malam)|शुभ रात्रि|شب بخیر|تصبح على|晚安|இரவு வணக்கம்/i],
  ["bye", /\bbye\b|see you|বিদায়|আল্লাহ হাফেজ|jumpa lagi|sampai jumpa|alvida|अलविदा|خدا حافظ|再见|再見|போய் வரு|مع السلامة|وداعا/i],
  ["eaten", /(have|did) (you|u) (eat|eaten|had)|had (lunch|dinner|breakfast)|kheye?(cho|chen|so|sen)|khaiso|খেয়েছ|খেয়েছেন|খাইছ|(dah|sudah|udah) makan|makan (dah|belum)|khana kha|खाना खा|کھانا کھا|吃饭了|吃了吗|吃了没|சாப்ட|சாப்பிட்ட|هل أكلت|أكلت/i],
  ["how", /how (are|r) (you|u)|how's (it going|your day)|what'?s up|kemon a|কেমন আছ|কেমন আছেন|কি খবর|কী খবর|apa k[ha]abar|kaise ho|kaisi ho|kaise hain|कैसे ह|कैसी ह|کیسے ہ|کیسی ہ|你好吗|你好嗎|最近怎么样|எப்படி இருக்க|eppadi iru|كيف حالك|كيفك|(gimana|bagaimana) kabar/i],
  ["doing", /what (are|r) (you|u) (doing|up to)|\bwyd\b|ki kor|কি কর|কী কর|(tengah )?buat apa|lagi (apa|ngapain)|kya kar|क्या कर|کیا کر|在干嘛|在做什么|என்ன பண்|என்ன செய்|ماذا تفعل|شو عم/i],
  ["sleep", /(did|do) (you|u) sleep|not sleep|still (up|awake)|ghumao|ঘুমা|ঘুমিয়|(belum|tak) tidur|so(ye|ya) nahi|सोए|सोये|سوئے|睡了|还没睡|தூங்க|نمت|لم تنم/i],
  ["married", /married|single\?|boyfriend|girlfriend|\bbf\b|\bgf\b|বিয়ে|বিবাহিত|\bbiye\b|kahwin|berkahwin|menikah|\bnikah\b|shaadi|शादी|شادی|结婚|單身|单身|கல்யாண|متزوج/i],
  ["work", /do (you|u) (work|study)|are (you|u) (a )?(student|working)|your job|\bjob\b|চাকরি|পড়াশোনা|পড়ালেখা|কি কাজ|kerja|belajar|pelajar|kuliah|padhai|naukri|पढ़ाई|नौकरी|काम करते|پڑھائی|نوکری|工作|上学|学生|வேலை|படிக்க|تعمل|تدرس|طالب/i],
  ["from", /where (are|r) (you|u) from|which country|kon desh|কোন দেশ|কোথা থেকে|\b(dari|asal) (mana|dari)|kahan se|कहाँ से|कहां से|کہاں سے|哪里人|哪裡人|哪个国家|எந்த ஊர்|எந்த நாடு|من أين|منين/i],
  ["home", /where (do (you|u) )?(live|stay)|your (house|home|address)|kothay thak|bas[ha] (kothay|koi)|বাসা|বাড়ি কোথায়|কোথায় থাক|tinggal (di )?mana|rumah|kahan reht|कहाँ रहत|कहां रहत|घर कहाँ|کہاں رہت|住哪|住在哪|எங்க இருக்க|வீடு|أين تسكن|أين تعيش/i],
  ["name", /your name|ur name|tomar nam|তোমার নাম|আপনার নাম|nama (awak|kamu|anda)|siapa nama|naam kya|नाम क्या|نام کیا|你叫什么|名字|உங்கள் பெயர்|உன் பெயர்|ما اسمك|اسمك/i],
  ["age", /how old|your age|\basl\b|boyos|বয়স|umur|\bumar\b|उम्र|عمر|几岁|多大|வயது|كم عمرك/i],
  ["contact", /(your|ur) (number|phone)|whats ?app|\binsta|facebook|\bfb\b|telegram|snapchat|imo\b|নাম্বার|নম্বর|nombor|nomor|नंबर|نمبر|号码|微信|நம்பர்|رقمك/i],
  ["photo", /\b(pic|pics|photo|selfie|picture)\b|ছবি|gambar|\bfoto\b|तस्वीर|फोटो|تصویر|照片|படம்|صورة|صورتك/i],
  ["friend", /be (my )?friends?|friendship|bondhu|বন্ধু|kawan|berteman|\bdost\b|दोस्त|دوست|朋友|நண்ப|صديق/i],
  ["there", /are (you|u) (there|busy|here)|busy\?|আছেন\?|আছো\?|ব্যস্ত|\bsibuk\b|masih (ada|di)|व्यस्त|مصروف|忙吗|在吗|இருக்கீங்களா|مشغول|هل أنت هنا/i],
  ["like", /do (you|u) (like|love)|(you|u) like|পছন্দ কর|ভালো লাগে|(awak|kamu) suka|suka tak|pasand (hai|he|karte)|पसंद है|पसंद करते|پسند ہے|喜欢.*吗|பிடிக்குமா|هل تحب/i],
  ["weather", /weather|raining|\brain\b|আবহাওয়া|বৃষ্টি|cuaca|hujan|mausam|मौसम|बारिश|موسم|بارش|天气|下雨|மழை|வானிலை|الطقس|مطر/i],
  ["love", /i (love|like|miss) (you|u)|ভালোবাসি|ভালবাসি|(sayang|cinta) (awak|kamu)|pyar karta|प्यार करत|محبت|我爱你|காதலிக்|أحبك/i],
  ["fine", /i('| a)?m (fine|good|ok|okay|great)|doing (good|great|well|fine)|ভালো আছি|khabar baik|kabar baik|theek h|ठीक हूँ|ठीक हूं|ٹھیک ہوں|我很好|நலம்|நல்லா இருக்|بخير/i],
  ["hello", /\b(hi|hii+|hello|hey|hai|halo|helo)\b|হাই|হ্যালো|नमस्ते|ہیلو|你好|வணக்கம்|مرحبا|أهلا/i],
  ["yesno", /^\s*(do|does|are|is|did|can|could|have|has|will|would|r u)\b|(আপনি|তুমি) কি |^(adakah|apakah|boleh|bisa)\b|^क्या .*(हो|हैं|है)|^کیا |吗[?？]?$|^هل |முடியுமா|ஆ\?$/i],
  // Any other question is personal: the person should answer it in their own words.
  ["open", /[?？؟]\s*$|^\s*(what|which|why|how|when|who|where)\b/i],
];

type Pack = { code: string; open: string[]; replies: string[] };
// `replies` follows the order of `intents`; choices are separated by "|". Empty means: answer it yourself.
const packs: Record<string, Pack> = {
  English: { code: "en", open: ["Hi! How are you?", "Where are you from?", "Have you eaten?", "What do you do for fun?"], replies: [
    "Wa alaikum assalam!|Wa alaikum assalam, how are you?", "You're welcome!|My pleasure.", "It's okay.|No problem at all.", "Good morning! How are you?|Good morning! Have a nice day.", "Good night! Sleep well.|Good night, talk soon.", "Bye! It was nice talking to you.|Take care!",
    "Yes, I have. And you?|Not yet.|I ate a little while ago.|No, I'm about to eat.", "I'm fine, thank you. How are you?|Doing great! And you?|Not too bad.|A bit tired today.", "Just relaxing. You?|Working right now.|Studying.|Chatting with you!", "Not yet, I can't sleep.|I'm about to sleep.|Yes, I just woke up.", "No, I'm single.|Yes, I'm married.|I'd rather not say.", "I'm working.|I'm studying.|I'm looking for a job.|I'd rather not say.",
    "I'm from {country}. And you?", "", "", "", "Sorry, I don't share contacts here.|Let's chat here for now.", "Sorry, I don't share photos.|Maybe after we know each other.", "Sure, let's be friends!|Let's chat more first.", "Yes, I'm here.|A bit busy, one moment.|Sorry for the late reply.",
    "Yes, I do!|Not really.|Sometimes.|What about you?", "It's nice here.|It's raining here.|It's very hot here.", "That's sweet, but we just met.|Let's get to know each other first.", "Good to hear!|What are you doing today?", "Hello! How are you?|Hi there!", "Yes.|No.|Maybe.|Why do you ask?", "Nice!|Really?|Tell me more.|I see." ] },
  Bangla: { code: "bn", open: ["হাই! কেমন আছেন?", "আপনি কোথা থেকে?", "খেয়েছেন?", "অবসরে কী করেন?"], replies: [
    "ওয়া আলাইকুম আসসালাম!|ওয়া আলাইকুম আসসালাম, কেমন আছেন?", "আপনাকেও ধন্যবাদ।|স্বাগতম!", "কোনো সমস্যা নেই।|ঠিক আছে, কিছু মনে করিনি।", "শুভ সকাল! কেমন আছেন?|শুভ সকাল! দিনটা ভালো কাটুক।", "শুভ রাত্রি! ভালো ঘুম হোক।|শুভ রাত্রি, আবার কথা হবে।", "আল্লাহ হাফেজ! কথা বলে ভালো লাগলো।|ভালো থাকবেন!",
    "হ্যাঁ, খেয়েছি। আপনি?|না, এখনও খাইনি।|একটু আগে খেয়েছি।|এখন খেতে বসবো।", "আমি ভালো আছি আলহামদুলিল্লাহ, আপনি কেমন আছেন?|ভালো আছি, আপনি কেমন আছেন?|মোটামুটি আছি।|আজ একটু ক্লান্ত।", "এই তো, বসে আছি। আপনি?|কাজ করছি।|পড়ছি।|আপনার সাথে কথা বলছি!", "না, ঘুম আসছে না।|একটু পরে ঘুমাবো।|এইমাত্র ঘুম থেকে উঠলাম।", "না, আমি অবিবাহিত।|হ্যাঁ, আমি বিবাহিত।|এটা বলতে চাচ্ছি না।", "চাকরি করি।|পড়াশোনা করি।|ব্যবসা করি।|কাজ খুঁজছি।",
    "আমি {country} থেকে। আপনি?", "", "", "", "দুঃখিত, এখানে নাম্বার বা আইডি শেয়ার করি না।|আপাতত এখানেই কথা বলি।", "দুঃখিত, ছবি শেয়ার করি না।|আগে একটু পরিচিত হই।", "অবশ্যই, বন্ধু হতে পারি!|আগে আরেকটু কথা বলি।", "হ্যাঁ, আছি।|একটু ব্যস্ত, এক মিনিট।|দেরিতে উত্তরের জন্য সরি।",
    "হ্যাঁ, পছন্দ করি!|না, তেমন না।|মাঝে মাঝে।|আপনার কেমন লাগে?", "এখানে আবহাওয়া ভালো।|এখানে বৃষ্টি হচ্ছে।|এখানে অনেক গরম।", "শুনে ভালো লাগলো, তবে মাত্রই পরিচয় হলো।|আগে একে অপরকে জানি।", "শুনে ভালো লাগলো!|আজ কী করছেন?", "হ্যালো! কেমন আছেন?|হাই!", "হ্যাঁ।|না।|হতে পারে।|কেন জিজ্ঞেস করছেন?", "বাহ!|তাই নাকি?|আরেকটু বলুন।|বুঝেছি।" ] },
  Malay: { code: "ms", open: ["Hai! Apa khabar?", "Awak dari mana?", "Dah makan?", "Masa lapang buat apa?"], replies: [
    "Waalaikumussalam!|Waalaikumussalam, apa khabar?", "Sama-sama!|Tak ada hal.", "Tak apa.|Tak ada masalah.", "Selamat pagi! Apa khabar?|Selamat pagi, semoga hari awak baik.", "Selamat malam, tidur lena.|Selamat malam, nanti kita sembang lagi.", "Jumpa lagi!|Jaga diri!",
    "Dah makan. Awak?|Belum lagi.|Baru makan tadi.|Nak makan sekejap lagi.", "Khabar baik, alhamdulillah. Awak?|Baik! Awak pula?|Boleh tahan.|Penat sikit hari ini.", "Tengah rehat. Awak?|Tengah kerja.|Tengah belajar.|Tengah sembang dengan awak!", "Belum, tak boleh tidur.|Nak tidur dah.|Baru bangun.", "Belum, masih bujang.|Dah kahwin.|Tak nak cakap.", "Saya bekerja.|Saya belajar.|Saya tengah cari kerja.",
    "Saya dari {country}. Awak?", "", "", "", "Maaf, saya tak kongsi nombor atau akaun.|Kita sembang di sini dulu.", "Maaf, saya tak kongsi gambar.|Kita kenal dulu.", "Boleh, jom berkawan!|Sembang lagi dulu.", "Ya, saya ada.|Sibuk sikit, sekejap.|Maaf lambat balas.",
    "Ya, suka!|Tak sangat.|Kadang-kadang.|Awak pula?", "Cuaca baik di sini.|Sini hujan.|Sini panas sangat.", "Sweetnya, tapi kita baru kenal.|Kita kenal dulu.", "Baguslah!|Hari ini buat apa?", "Hai! Apa khabar?|Helo!", "Ya.|Tidak.|Mungkin.|Kenapa tanya?", "Menarik!|Yeke?|Ceritalah lagi.|Faham." ] },
  Indonesian: { code: "id", open: ["Hai! Apa kabar?", "Kamu dari mana?", "Sudah makan?", "Hobi kamu apa?"], replies: [
    "Waalaikumsalam!|Waalaikumsalam, apa kabar?", "Sama-sama!", "Nggak apa-apa.", "Selamat pagi! Apa kabar?", "Selamat tidur.|Selamat malam, sampai nanti.", "Sampai jumpa!|Jaga diri ya!",
    "Sudah. Kamu?|Belum.|Baru saja makan.|Sebentar lagi mau makan.", "Baik, alhamdulillah. Kamu?|Baik! Kamu gimana?|Lumayan.|Agak capek.", "Lagi santai. Kamu?|Lagi kerja.|Lagi belajar.|Lagi ngobrol sama kamu!", "Belum, nggak bisa tidur.|Mau tidur.|Baru bangun.", "Belum menikah.|Sudah menikah.|Rahasia ya.", "Aku kerja.|Aku kuliah.|Lagi cari kerja.",
    "Aku dari {country}. Kamu?", "", "", "", "Maaf, aku nggak bagi nomor atau akun.|Ngobrol di sini dulu.", "Maaf, aku nggak kirim foto.|Kenalan dulu ya.", "Boleh, ayo berteman!|Ngobrol dulu ya.", "Iya, aku di sini.|Sebentar ya.|Maaf telat balas.",
    "Iya, suka!|Nggak terlalu.|Kadang-kadang.|Kalau kamu?", "Cuacanya bagus.|Di sini hujan.|Di sini panas.", "Manis sekali, tapi kita baru kenal.", "Syukurlah!|Hari ini ngapain?", "Halo! Apa kabar?", "Iya.|Nggak.|Mungkin.|Kenapa tanya?", "Menarik!|Masa sih?|Cerita lagi dong.|Oh begitu." ] },
  Hindi: { code: "hi", open: ["नमस्ते! आप कैसे हैं?", "आप कहाँ से हैं?", "खाना खाया?", "खाली समय में क्या करते हैं?"], replies: [
    "वालेकुम अस्सलाम!", "आपका स्वागत है!", "कोई बात नहीं।", "सुप्रभात! आप कैसे हैं?", "शुभ रात्रि!", "अलविदा!|अपना ध्यान रखना!",
    "हाँ, खा लिया। आपने?|अभी नहीं।|थोड़ी देर पहले खाया।|अब खाने वाला हूँ।", "मैं ठीक हूँ, आप कैसे हैं?|बढ़िया! और आप?|ठीक-ठाक।", "बस आराम। आप?|काम चल रहा है।|पढ़ाई चल रही है।", "नहीं, नींद नहीं आ रही।|अब सोने वाला हूँ।|अभी उठा हूँ।", "नहीं, सिंगल हूँ।|हाँ, शादीशुदा हूँ।|बताना नहीं चाहता।", "नौकरी करता हूँ।|पढ़ता हूँ।|काम ढूँढ रहा हूँ।",
    "मैं {country} से हूँ। और आप?", "", "", "", "माफ़ कीजिए, नंबर शेयर नहीं करता।|अभी यहीं बात करते हैं।", "माफ़ कीजिए, फोटो शेयर नहीं करता।", "ज़रूर, दोस्त बनते हैं!|पहले थोड़ी बात करें।", "हाँ, यहीं हूँ।|एक मिनट।|देर से जवाब के लिए माफ़ी।",
    "हाँ, पसंद है!|ज़्यादा नहीं।|कभी-कभी।|आपको?", "मौसम अच्छा है।|यहाँ बारिश हो रही है।|यहाँ बहुत गर्मी है।", "अभी तो हम मिले हैं।|पहले एक-दूसरे को जानें।", "सुनकर अच्छा लगा!", "हैलो! आप कैसे हैं?", "हाँ।|नहीं।|शायद।|क्यों पूछ रहे हैं?", "बहुत बढ़िया!|सच में?|और बताइए।|समझ गया।" ] },
  Urdu: { code: "ur", open: ["ہیلو! آپ کیسے ہیں؟", "آپ کہاں سے ہیں؟", "کھانا کھایا؟", "فارغ وقت میں کیا کرتے ہیں؟"], replies: [
    "وعلیکم السلام!", "کوئی بات نہیں، خوش رہیں!", "کوئی بات نہیں۔", "صبح بخیر! آپ کیسے ہیں؟", "شب بخیر!", "خدا حافظ!|اپنا خیال رکھیں!",
    "جی کھا لیا، آپ نے؟|ابھی نہیں۔|تھوڑی دیر پہلے کھایا۔|اب کھانے لگا ہوں۔", "الحمدللہ ٹھیک ہوں، آپ کیسے ہیں؟|بہت اچھا! اور آپ؟", "بس آرام۔ آپ؟|کام کر رہا ہوں۔|پڑھ رہا ہوں۔", "نہیں، نیند نہیں آ رہی۔|اب سونے لگا ہوں۔|ابھی اٹھا ہوں۔", "نہیں، سنگل ہوں۔|جی، شادی شدہ ہوں۔", "نوکری کرتا ہوں۔|پڑھتا ہوں۔|کام ڈھونڈ رہا ہوں۔",
    "میں {country} سے ہوں۔ اور آپ؟", "", "", "", "معذرت، نمبر شیئر نہیں کرتا۔", "معذرت، تصویر شیئر نہیں کرتا۔", "ضرور، دوست بنتے ہیں!", "جی، یہیں ہوں۔|ایک منٹ۔",
    "جی، پسند ہے!|زیادہ نہیں۔|کبھی کبھی۔|آپ کو؟", "موسم اچھا ہے۔|یہاں بارش ہو رہی ہے۔|یہاں بہت گرمی ہے۔", "ابھی تو ہم ملے ہیں۔", "سن کر اچھا لگا!", "ہیلو! آپ کیسے ہیں؟", "جی ہاں۔|نہیں۔|شاید۔|کیوں پوچھ رہے ہیں؟", "بہت خوب!|واقعی؟|اور بتائیں۔|اچھا۔" ] },
  Chinese: { code: "zh", open: ["你好！你好吗？", "你是哪里人？", "你吃饭了吗？", "平时喜欢做什么？"], replies: [
    "你好！", "不客气！", "没关系。", "早上好！你好吗？", "晚安，好梦。", "再见！|保重！",
    "吃了，你呢？|还没吃。|刚吃过。|正准备吃。", "我很好，你呢？|很不错！|还可以。|今天有点累。", "在休息，你呢？|在工作。|在学习。|在和你聊天！", "还没，睡不着。|准备睡了。|刚睡醒。", "没有，我单身。|我结婚了。|不方便说。", "我在工作。|我在上学。|我在找工作。",
    "我来自{country}。你呢？", "", "", "", "抱歉，我不分享联系方式。", "抱歉，我不发照片。", "好啊，交个朋友！|先多聊聊吧。", "在的。|有点忙，等一下。|抱歉回复晚了。",
    "喜欢！|不太喜欢。|有时候。|你呢？", "天气不错。|这里在下雨。|这里很热。", "我们才刚认识呢。", "那就好！", "你好！", "是的。|不是。|也许吧。|为什么问这个？", "不错！|真的吗？|多说一点吧。|明白了。" ] },
  Tamil: { code: "ta", open: ["வணக்கம்! எப்படி இருக்கீங்க?", "நீங்க எந்த ஊர்?", "சாப்பிட்டீங்களா?", "ஓய்வு நேரத்தில் என்ன செய்வீங்க?"], replies: [
    "வ அலைக்கும் ஸலாம்!", "பரவாயில்லை!", "பரவாயில்லை.", "காலை வணக்கம்!", "இனிய இரவு!", "போய் வருகிறேன்!",
    "சாப்பிட்டேன். நீங்க?|இன்னும் இல்லை.|கொஞ்ச நேரம் முன்பு சாப்பிட்டேன்.|இப்போ சாப்பிடப் போறேன்.", "நலமா இருக்கேன். நீங்க?|ரொம்ப நல்லா இருக்கேன்!|பரவாயில்லை.", "சும்மா இருக்கேன். நீங்க?|வேலை செய்றேன்.|படிக்கிறேன்.", "இல்லை, தூக்கம் வரல.|தூங்கப் போறேன்.|இப்போதான் எழுந்தேன்.", "இல்லை, திருமணம் ஆகவில்லை.|ஆமா, திருமணம் ஆகிவிட்டது.", "வேலை செய்கிறேன்.|படிக்கிறேன்.|வேலை தேடுகிறேன்.",
    "நான் {country}. நீங்க?", "", "", "", "மன்னிக்கவும், நம்பர் பகிர மாட்டேன்.", "மன்னிக்கவும், படம் அனுப்ப மாட்டேன்.", "நிச்சயமா, நண்பர்களாகலாம்!", "ஆமா, இருக்கேன்.|ஒரு நிமிடம்.",
    "ஆமா, பிடிக்கும்!|அவ்வளவா இல்லை.|சில நேரம்.|உங்களுக்கு?", "வானிலை நல்லா இருக்கு.|இங்க மழை.|இங்க ரொம்ப வெயில்.", "இப்போதானே பழகுறோம்.", "நல்லது!", "வணக்கம்!", "ஆமா.|இல்லை.|இருக்கலாம்.|ஏன் கேக்குறீங்க?", "அருமை!|அப்படியா?|இன்னும் சொல்லுங்க.|புரிகிறது." ] },
  Arabic: { code: "ar", open: ["مرحبا! كيف حالك؟", "من أين أنت؟", "هل أكلت؟", "ماذا تحب أن تفعل؟"], replies: [
    "وعليكم السلام!", "على الرحب والسعة!", "لا بأس.", "صباح النور!", "تصبح على خير.", "مع السلامة!",
    "نعم، وأنت؟|ليس بعد.|أكلت قبل قليل.|سآكل الآن.", "الحمد لله بخير، وأنت؟|بأفضل حال!|لا بأس.", "أرتاح، وأنت؟|أعمل الآن.|أدرس.", "لا، لا أستطيع النوم.|سأنام الآن.|استيقظت للتو.", "لا، لست متزوجا.|نعم، متزوج.", "أعمل.|أدرس.|أبحث عن عمل.",
    "أنا من {country}. وأنت؟", "", "", "", "آسف، لا أشارك رقمي.", "آسف، لا أرسل الصور.", "بالتأكيد، لنكن أصدقاء!", "نعم، أنا هنا.|لحظة من فضلك.",
    "نعم، أحب!|ليس كثيرا.|أحيانا.|وأنت؟", "الجو جميل.|إنها تمطر هنا.|الجو حار جدا.", "تعارفنا للتو.", "سعيد بذلك!", "أهلا! كيف حالك؟", "نعم.|لا.|ربما.|لماذا تسأل؟", "جميل!|حقا؟|أخبرني أكثر.|فهمت." ] },
};

const pack = (language?: string) => packs[language ?? ""] ?? packs.English;
export const openers = (language?: string) => pack(language).open;

export function replies(message: string, language?: string, country?: string | null): string[] {
  const p = pack(language);
  const intent = patterns.find(([, re]) => re.test(message.trim()))?.[0] ?? "other";
  if (intent === "open") return [];
  const text = p.replies[intents.indexOf(intent)];
  if (intent !== "from") return text ? text.split("|") : [];
  // Without a known country there is nothing truthful to suggest.
  return country ? [text.replace("{country}", new Intl.DisplayNames([p.code], { type: "region" }).of(country) ?? country)] : [];
}
