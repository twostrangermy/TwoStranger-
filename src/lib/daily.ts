const questions = [
  "What made you smile today?", "What food could you eat every day?", "Which place do you want to visit most?",
  "What song are you playing on repeat?", "Are you a morning person or a night owl?", "What was your childhood dream job?",
  "What is the best movie you watched recently?", "What is one thing you want to learn this year?", "Tea or coffee, and why?",
  "What does a perfect weekend look like?", "What is something your hometown is famous for?", "Which football or cricket team do you support?",
  "What small thing annoys you the most?", "If you had one free day, what would you do?",
];
// The same question for everyone on a given day (UTC).
export const todaysQuestion = () => questions[Math.floor(Date.now() / 86400000) % questions.length];
