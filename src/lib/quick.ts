// Quick messages and reply suggestions, only in the chosen chat language. Fixed phrases: no chat text leaves the app.
type Intent = "salam" | "how" | "where" | "name" | "age" | "doing" | "food" | "fine" | "bye" | "hello" | "other";
type Pack = { code: string; open: string[] } & Record<Intent, string[]>;

// Checked in this order, so "hi, how are you" is answered as "how are you".
const patterns: [Intent, RegExp][] = [
  ["salam", /\bass?alam|\bsalam\b|আসসালাম|السلام|سلام/i],
  ["how", /how (are|r) (you|u)|how's it going|kemon a|কেমন আছ|apa k[ha]abar|kaise ho|kaisi ho|kaise hain|कैसे ह|कैसी ह|کیسے ہ|کیسی ہ|你好吗|你好嗎|最近怎么样|எப்படி இருக்க|eppadi iru|كيف حالك|كيفك|gimana kabar/i],
  ["where", /where (are|r) (you|u) from|where.*\bfrom\b|(kothay|kotha) (theke|thako)|কোথা থেকে|কোথায় থাক|\b(dari|awak dari) mana|kahan se|कहाँ से|कहां से|کہاں سے|哪里人|哪裡人|从哪|எங்கிருந்து|من أين|منين/i],
  ["name", /your name|ur name|tomar nam|তোমার নাম|আপনার নাম|nama (awak|kamu|anda)|siapa nama|naam kya|नाम क्या|نام کیا|你叫什么|名字|உங்கள் பெயர்|ما اسمك|اسمك/i],
  ["age", /how old|your age|\basl\b|boyos|বয়স|umur|umar|उम्र|عمر|几岁|多大|வயது|كم عمرك/i],
  ["doing", /what (are|r) (you|u) doing|wyd|ki kor|কি কর|কী কর|buat apa|lagi apa|kya kar|क्या कर|کیا کر|在干嘛|在做什么|என்ன பண்|ماذا تفعل/i],
  ["food", /\beat|\bfood|lunch|dinner|খেয়েছ|খাবার|makan|khana|खाना|کھانا|吃|சாப்ப|أكل|طعام/i],
  ["bye", /\bbye\b|good ?night|বিদায়|আল্লাহ হাফেজ|jumpa lagi|sampai jumpa|alvida|अलविदा|خدا حافظ|再见|再見|போய் வரு|مع السلامة|وداعا/i],
  ["fine", /i('| a)?m (fine|good|ok)|ভালো আছি|khabar baik|\bbaik\b|theek h|ठीक हूँ|ठीक हूं|ٹھیک ہوں|我很好|நலம்|بخير/i],
  ["hello", /\b(hi|hii+|hello|hey|hai|halo|helo)\b|হাই|হ্যালো|नमस्ते|ہیلو|你好|வணக்கம்|مرحبا|أهلا/i],
];

const packs: Record<string, Pack> = {
  English: { code: "en", open: ["Hi! How are you?", "Where are you from?", "What do you do for fun?", "Favourite food?"], salam: ["Wa alaikum assalam! How are you?"], how: ["I'm fine, thank you. How are you?", "Doing great! And you?"], where: ["I'm from {country}. And you?"], name: ["You can call me your new friend. What's your name?"], age: ["I'm over 18. And you?"], doing: ["Just relaxing and chatting. You?"], food: ["I love good food! What's your favourite?"], fine: ["Good to hear! What are you doing today?"], bye: ["Bye! It was nice talking to you."], hello: ["Hello! How are you?"], other: ["Nice!", "Tell me more.", "What about you?"] },
  Bangla: { code: "bn", open: ["হাই! কেমন আছেন?", "আপনি কোথা থেকে?", "অবসরে কী করেন?", "প্রিয় খাবার কী?"], salam: ["ওয়া আলাইকুম আসসালাম! কেমন আছেন?"], how: ["আমি ভালো আছি আলহামদুলিল্লাহ, আপনি কেমন আছেন?", "ভালো আছি, আপনি কেমন আছেন?"], where: ["আমি {country} থেকে। আপনি?"], name: ["আমাকে নতুন বন্ধু ডাকতে পারেন। আপনার নাম কী?"], age: ["আমার বয়স ১৮-এর বেশি। আপনার?"], doing: ["এই তো, বসে গল্প করছি। আপনি?"], food: ["ভালো খাবার আমার খুব পছন্দ! আপনার প্রিয় কী?"], fine: ["শুনে ভালো লাগলো! আজ কী করছেন?"], bye: ["আল্লাহ হাফেজ! কথা বলে ভালো লাগলো।"], hello: ["হ্যালো! কেমন আছেন?"], other: ["বাহ!", "আরেকটু বলুন।", "আপনার কী মনে হয়?"] },
  Malay: { code: "ms", open: ["Hai! Apa khabar?", "Awak dari mana?", "Masa lapang buat apa?", "Makanan kegemaran?"], salam: ["Waalaikumussalam! Apa khabar?"], how: ["Khabar baik, alhamdulillah. Awak pula?", "Baik! Awak apa khabar?"], where: ["Saya dari {country}. Awak?"], name: ["Panggil saja kawan baharu. Nama awak apa?"], age: ["Umur saya lebih 18. Awak?"], doing: ["Tengah santai sambil sembang. Awak?"], food: ["Saya suka makan! Awak suka apa?"], fine: ["Baguslah! Hari ini buat apa?"], bye: ["Jumpa lagi! Seronok berbual."], hello: ["Hai! Apa khabar?"], other: ["Menarik!", "Ceritalah lagi.", "Awak pula?"] },
  Indonesian: { code: "id", open: ["Hai! Apa kabar?", "Kamu dari mana?", "Hobi kamu apa?", "Makanan favorit?"], salam: ["Waalaikumsalam! Apa kabar?"], how: ["Kabar baik, alhamdulillah. Kamu?"], where: ["Aku dari {country}. Kamu?"], name: ["Panggil saja teman baru. Nama kamu siapa?"], age: ["Umurku di atas 18. Kamu?"], doing: ["Lagi santai sambil ngobrol. Kamu?"], food: ["Aku suka makan! Kamu suka apa?"], fine: ["Syukurlah! Hari ini ngapain?"], bye: ["Sampai jumpa! Senang ngobrol."], hello: ["Halo! Apa kabar?"], other: ["Menarik!", "Cerita lagi dong.", "Kalau kamu?"] },
  Hindi: { code: "hi", open: ["नमस्ते! आप कैसे हैं?", "आप कहाँ से हैं?", "खाली समय में क्या करते हैं?", "पसंदीदा खाना?"], salam: ["वालेकुम अस्सलाम! आप कैसे हैं?"], how: ["मैं ठीक हूँ, धन्यवाद। आप कैसे हैं?"], where: ["मैं {country} से हूँ। और आप?"], name: ["मुझे नया दोस्त कह सकते हैं। आपका नाम?"], age: ["मेरी उम्र 18 से ज़्यादा है। आपकी?"], doing: ["बस आराम से बातें कर रहे हैं। आप?"], food: ["मुझे अच्छा खाना पसंद है! आपको क्या पसंद है?"], fine: ["सुनकर अच्छा लगा! आज क्या कर रहे हैं?"], bye: ["अलविदा! बात करके अच्छा लगा।"], hello: ["हैलो! आप कैसे हैं?"], other: ["बहुत बढ़िया!", "और बताइए।", "आप क्या सोचते हैं?"] },
  Urdu: { code: "ur", open: ["ہیلو! آپ کیسے ہیں؟", "آپ کہاں سے ہیں؟", "فارغ وقت میں کیا کرتے ہیں؟", "پسندیدہ کھانا؟"], salam: ["وعلیکم السلام! آپ کیسے ہیں؟"], how: ["الحمدللہ میں ٹھیک ہوں، آپ کیسے ہیں؟"], where: ["میں {country} سے ہوں۔ اور آپ؟"], name: ["مجھے نیا دوست کہہ لیں۔ آپ کا نام؟"], age: ["میری عمر 18 سے زیادہ ہے۔ آپ کی؟"], doing: ["بس آرام سے باتیں کر رہے ہیں۔ آپ؟"], food: ["مجھے اچھا کھانا پسند ہے! آپ کو؟"], fine: ["سن کر اچھا لگا! آج کیا کر رہے ہیں؟"], bye: ["خدا حافظ! بات کر کے اچھا لگا۔"], hello: ["ہیلو! آپ کیسے ہیں؟"], other: ["بہت خوب!", "اور بتائیں۔", "آپ کا کیا خیال ہے؟"] },
  Chinese: { code: "zh", open: ["你好！你好吗？", "你是哪里人？", "平时喜欢做什么？", "最喜欢吃什么？"], salam: ["你好！你好吗？"], how: ["我很好，谢谢。你呢？"], where: ["我来自{country}。你呢？"], name: ["叫我新朋友吧。你叫什么名字？"], age: ["我超过18岁了。你呢？"], doing: ["在休息聊天。你呢？"], food: ["我喜欢美食！你爱吃什么？"], fine: ["那就好！今天在忙什么？"], bye: ["再见！很高兴和你聊天。"], hello: ["你好！你好吗？"], other: ["不错！", "多说一点吧。", "你呢？"] },
  Tamil: { code: "ta", open: ["வணக்கம்! எப்படி இருக்கீங்க?", "நீங்க எந்த ஊர்?", "ஓய்வு நேரத்தில் என்ன செய்வீங்க?", "பிடித்த உணவு?"], salam: ["வ அலைக்கும் ஸலாம்! எப்படி இருக்கீங்க?"], how: ["நலமா இருக்கேன், நன்றி. நீங்க?"], where: ["நான் {country}. நீங்க?"], name: ["புது நண்பர்னு கூப்பிடுங்க. உங்கள் பெயர்?"], age: ["எனக்கு 18 வயதுக்கு மேல். உங்களுக்கு?"], doing: ["சும்மா பேசிட்டு இருக்கேன். நீங்க?"], food: ["நல்ல சாப்பாடு பிடிக்கும்! உங்களுக்கு?"], fine: ["நல்லது! இன்று என்ன செய்றீங்க?"], bye: ["போய் வருகிறேன்! பேசியது மகிழ்ச்சி."], hello: ["வணக்கம்! எப்படி இருக்கீங்க?"], other: ["அருமை!", "இன்னும் சொல்லுங்க.", "நீங்க என்ன நினைக்கிறீங்க?"] },
  Arabic: { code: "ar", open: ["مرحبا! كيف حالك؟", "من أين أنت؟", "ماذا تحب أن تفعل؟", "ما هو طعامك المفضل؟"], salam: ["وعليكم السلام! كيف حالك؟"], how: ["الحمد لله بخير، وأنت كيف حالك؟"], where: ["أنا من {country}. وأنت؟"], name: ["نادني صديقك الجديد. ما اسمك؟"], age: ["عمري فوق 18. وأنت؟"], doing: ["أرتاح وأدردش. وأنت؟"], food: ["أحب الأكل الطيب! ماذا تحب؟"], fine: ["سعيد بذلك! ماذا تفعل اليوم؟"], bye: ["مع السلامة! سعدت بالحديث."], hello: ["أهلا! كيف حالك؟"], other: ["جميل!", "أخبرني أكثر.", "وما رأيك أنت؟"] },
};

const pack = (language?: string) => packs[language ?? ""] ?? packs.English;
export const openers = (language?: string) => pack(language).open;

export function replies(message: string, language?: string, country?: string | null) {
  const p = pack(language);
  const intent = patterns.find(([, re]) => re.test(message))?.[0] ?? "other";
  const place = country ? new Intl.DisplayNames([p.code], { type: "region" }).of(country) : undefined;
  // Without a known country there is nothing truthful to say about "where", so ask instead.
  return place || intent !== "where" ? p[intent].map((t) => t.replace("{country}", place ?? "")) : p.other;
}
