// Applied when sending and receiving, so a modified sender is still filtered.
const blocked = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|xyz|my|bd)\b|(\+?\d[\s-]?){9,}|\b(fuck\w*|bitch\w*|babi|pukimak|chudi|magi)\b)/i;
export const isBlocked = (text: string) => blocked.test(text);

export const icebreakers = ["Hi! How are you?", "Where are you from?", "Apa khabar?", "কেমন আছেন?", "What do you do for fun?", "Favourite food?"];
export const intents = [["friendship", "Friendship"], ["chat", "Casual chat"], ["relationship", "Serious relationship"]];
export const clock = () => Date.now();
