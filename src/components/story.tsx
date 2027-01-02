import { Bookmark, Flag, Globe, Heart, Link2, MessageCircle, Search, ShieldCheck, UserPlus, UserX, type LucideIcon } from "lucide-react";

type Item = { title: string; text: string[]; art: [LucideIcon, LucideIcon, LucideIcon] };
export const stories: Item[] = [
  { title: "How stranger search works", art: [Globe, Search, MessageCircle], text: ["Tap Start chat and you join the queue. We look for another adult who is searching at the same moment and whose choices fit yours, such as country and language.", "When two people match, a private chat opens for both. If nobody fits yet, keep the screen open or widen your choices. Press Next whenever you want someone new; we ask first, so a wrong tap does not end a good chat."] },
  { title: "How block and report work", art: [UserX, ShieldCheck, Flag], text: ["Block stops a person from being matched with you again. Report sends the problem to our moderators, who can review it and ban accounts that break the rules.", "A spam filter also stops links, long phone numbers and some abusive words before they are delivered. No filter catches everything, so keep personal details to yourself."] },
  { title: "Friends and saved chats", art: [UserPlus, Heart, Bookmark], text: ["Enjoyed a conversation? With a free account you can send a friend request and message each other privately later.", "You can also save a chat you want to read again. Guests can try the random chat first and create an account only when they need these features."] },
  { title: "Invite a friend to chat", art: [Link2, UserPlus, MessageCircle], text: ["Every user has a personal invite link. Share it on any messaging app; when your friend opens it and continues, a chat between you two can start straight away.", "Turn on notifications so you know when your friend arrives. Your profile shows how many people joined through your link."] },
];

export function Stories() {
  return (
    <>
      {stories.map(({ title, text, art }, i) => (
        <section key={title} className="reveal grid items-center gap-6 py-10 md:grid-cols-2">
          <div aria-hidden="true" className={`scene ${i % 2 ? "md:order-2" : ""}`}>
            {art.map((Icon, n) => <span key={n}><Icon className="size-8" /></span>)}
          </div>
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
            {text.map((t) => <p key={t} className="mt-3 text-muted">{t}</p>)}
          </div>
        </section>
      ))}
    </>
  );
}
