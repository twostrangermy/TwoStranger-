export type Post = { slug: string; title: string; summary: string; date: string; lang?: string; image?: string; sections: [string, string][] };

export const posts: Post[] = [
  { slug: "stay-safe-chatting-with-strangers", title: "How to stay safe when chatting with strangers", summary: "Simple habits that protect your privacy in anonymous chat.", date: "2027-01-02", sections: [
    ["Keep personal details private", "Do not share your home address, workplace, phone number, identity card, passwords or bank details. Small clues add up, so think twice before naming your school or your street."],
    ["Money is a warning sign", "Be very careful when someone you just met talks about an emergency, an investment or a gift that needs a fee. Do not send money or one-time codes."],
    ["Leave early", "You do not owe anyone a conversation. Press Next, Block or Report when something feels wrong. If you are in danger, contact your local police."],
  ] },
  { slug: "conversation-starters", title: "Conversation starters that work better than hi", summary: "Easy questions that help a new chat keep going.", date: "2027-01-02", sections: [
    ["Ask about everyday life", "Try asking what food people love where they live, what a normal weekend looks like, or which song they are playing lately. These are easy to answer and not too personal."],
    ["Share something too", "A chat feels like an interview when one person only asks. Answer your own question in a line, then let the other person reply."],
    ["Accept a quiet ending", "Some chats are short. That is normal with random matching, and the next person may be a better fit."],
  ] },
  { slug: "practise-english-by-chatting", title: "Practise English or Malay by chatting", summary: "Use short text chats to build confidence in a new language.", date: "2027-01-02", sections: [
    ["Choose your language", "Pick the language you want to practise before you start. Quick messages then appear in that language and give you a starting point."],
    ["Do not wait to be perfect", "Short sentences are fine. Say that you are learning, and many people will be patient."],
    ["Review what you learned", "With an account you can save a good chat and read the phrases again later."],
  ] },
  { slug: "block-report-explained", title: "Block and report: what is the difference?", summary: "When to use each button and what happens next.", date: "2027-01-02", sections: [
    ["Block", "Block is for you. It ends the chat and stops that person from being matched with you again."],
    ["Report", "Report is for the community. It sends your reason and recent messages to moderators, who can review them and take action."],
    ["Use both", "If someone is abusive or asks for money, report first and then block."],
  ] },
  { slug: "nirapode-chat", title: "অচেনা মানুষের সাথে নিরাপদে চ্যাট করবেন যেভাবে", summary: "পরিচয় গোপন রেখে কথা বলার কয়েকটি সহজ নিয়ম।", date: "2027-01-02", lang: "bn", sections: [
    ["ব্যক্তিগত তথ্য দেবেন না", "বাসার ঠিকানা, ফোন নম্বর, পাসওয়ার্ড বা ব্যাংকের তথ্য কাউকে দেবেন না।"],
    ["টাকা চাইলে সাবধান", "নতুন পরিচিত কেউ টাকা বা ওটিপি চাইলে দেবেন না। রিপোর্ট করে ব্লক করুন।"],
    ["অস্বস্তি হলে বেরিয়ে আসুন", "যেকোনো সময় Next, Block বা Report চাপতে পারেন। বিপদে পড়লে স্থানীয় পুলিশের সাহায্য নিন।"],
  ] },
];
