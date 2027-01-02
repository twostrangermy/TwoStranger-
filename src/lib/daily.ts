const questions: Record<string, string[]> = {
  English: ["What made you smile today?", "What food could you eat every day?", "Which place do you want to visit most?", "What song are you playing on repeat?", "Are you a morning person or a night owl?", "What was your childhood dream job?", "What is the best movie you watched recently?"],
  Bangla: ["আজ কোন জিনিসটা আপনাকে হাসিয়েছে?", "কোন খাবার প্রতিদিন খেতে পারবেন?", "কোন জায়গায় সবচেয়ে বেশি যেতে চান?", "এখন কোন গান বারবার শুনছেন?", "আপনি সকালের মানুষ নাকি রাতজাগা?", "ছোটবেলায় কী হতে চাইতেন?", "সম্প্রতি দেখা সেরা সিনেমা কোনটি?"],
  Malay: ["Apa yang buat awak senyum hari ini?", "Makanan apa awak boleh makan setiap hari?", "Tempat mana awak paling ingin lawati?", "Lagu apa awak ulang-ulang sekarang?", "Awak suka bangun pagi atau berjaga malam?", "Apa cita-cita awak masa kecil?", "Filem terbaik yang baru awak tonton?"],
};
// One question per day (UTC), in the chosen language where we have it.
export const todaysQuestion = (language?: string) => (questions[language ?? ""] ?? questions.English)[Math.floor(Date.now() / 86400000) % 7];
export const hasQuestion = (language?: string) => !language || language in questions;
