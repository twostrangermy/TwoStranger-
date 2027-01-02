import { Sim, type Op } from "@/components/sim";

const chat: Op[] = [["me", "Hi! How are you?"], ["them", "I'm good. And you?"]];
export const stories: { title: string; text: string[]; script: Op[] }[] = [
  { title: "How stranger search works", text: ["Tap Start chat and you join the queue. We look for another adult who is searching at the same moment and whose choices fit yours, such as country and language.", "When two people match, a private chat opens for both."],
    script: [["say", "Looking for someone..."], ["search"], ["note", "Stranger connected"], ["say", "Say hello"], ["me", "Hi! Where are you from?"], ["them", "Malaysia. And you?"], ["me", "I'm from Bangladesh 🇧🇩"], ["them", "Nice to meet you! 😄"]] },
  { title: "How Next works", text: ["Press Next whenever you want someone new. We ask first, so a wrong tap does not end a good chat."],
    script: [...chat, ["say", "Tap Next"], ["tap", "next"], ["say", "Confirm first"], ["sheet", "Leave this chat?", ["Stay", "Next"], "Next"], ["say", "A new search starts"], ["search"], ["note", "Stranger connected"], ["them", "Hello there! 👋"]] },
  { title: "How Block works", text: ["Block ends the chat and stops that person from being matched with you again."],
    script: [["them", "Send me your address now"], ["me", "No, thank you"], ["say", "Open the menu"], ["tap", "menu"], ["say", "Tap Block"], ["sheet", "Chat options", ["Save chat", "Block", "Report"], "Block"], ["sheet", "Block this stranger?", ["Yes, block"], "Yes, block"], ["note", "Stranger blocked."], ["say", "Find someone new"], ["search"]] },
  { title: "How Report works", text: ["Report sends your reason and the recent messages to our moderators, who can review them and ban accounts that break the rules.", "A spam filter also stops links, long phone numbers and some abusive words. No filter catches everything."],
    script: [["them", "Send me money first"], ["say", "Open the menu"], ["tap", "menu"], ["sheet", "Chat options", ["Save chat", "Block", "Report"], "Report"], ["say", "Pick a reason"], ["sheet", "Why are you reporting?", ["Harassment", "Spam", "Threats", "Inappropriate", "Impersonation", "Other"], "Spam"], ["note", "Report sent."]] },
  { title: "How saving a chat works", text: ["With a free account you can save a chat and read it again later. New messages in that chat are added automatically."],
    script: [...chat, ["me", "That was a great story!"], ["say", "Open the menu and tap Save"], ["tap", "menu"], ["sheet", "Chat options", ["Save chat", "Block", "Report"], "Save chat"], ["note", "Chat saved."], ["say", "Read it later in Saved chats"], ["screen", "Saved chats", ["Stranger: I'm good. And you?", "You: That was a great story!"]]] },
  { title: "How friends work", text: ["Enjoyed a conversation? If you both have accounts, send a friend request and message each other privately later."],
    script: [...chat, ["me", "Can we talk again?"], ["them", "Sure! 😊"], ["say", "Tap the add friend button"], ["tap", "friend"], ["note", "Friend request saved."], ["say", "Once accepted, you are friends"], ["screen", "Friends", ["🟢 Your new friend", "Message any time"]]] },
  { title: "Invite a friend to chat", text: ["Every user has a personal invite link. Share it on any messaging app; when your friend opens it and continues, a chat between you two can start straight away."],
    script: [["say", "Open your profile"], ["screen", "Your profile", ["Friends invited: 0", "🔗 Invite a friend to chat"]], ["say", "Share the link"], ["sheet", "Share link", ["Messaging app", "Copy link"], "Messaging app"], ["say", "Your friend opens it"], ["search"], ["note", "Your friend joined"], ["them", "Hey, it's me! 😄"], ["me", "Welcome! 🎉"]] },
];

export function Stories() {
  return (
    <>
      {stories.map(({ title, text, script }, i) => (
        <section key={title} className="grid items-center gap-6 py-10 md:grid-cols-2">
          <div className={i % 2 ? "md:order-2" : ""}>
            <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
            {text.map((t) => <p key={t} className="mt-3 text-muted">{t}</p>)}
          </div>
          <Sim script={script} label={title} />
        </section>
      ))}
    </>
  );
}
