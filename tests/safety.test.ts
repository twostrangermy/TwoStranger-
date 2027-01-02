import { describe, expect, it } from "vitest";
import { flag } from "../src/lib/options";
import { openers, replies } from "../src/lib/quick";
import { languages } from "../src/lib/options";
import { isBlocked } from "../src/lib/safety";

describe("chat filter", () => {
  it.each(["visit https://bad.example", "go to scam.com", "call 012-345 6789"])("blocks %s", (text) => expect(isBlocked(text)).toBe(true));
  it.each(["Hello, how are you?", "I am 25 years old", "কেমন আছেন?"])("allows %s", (text) => expect(isBlocked(text)).toBe(false));
  it("never blocks a quick message or suggestion", () => {
    const asked = ["hi", "how are you", "where are you from", "have you eaten?", "thanks", "are you married?", "do you like tea?", "send photo", "bye", "i am fine", "salam", "xyz"];
    const all = languages.flatMap(([l]) => [...openers(l), ...asked.flatMap((m) => replies(m, l, "BD"))]);
    expect(all.filter(isBlocked)).toEqual([]);
  });
  it("matches everyday questions", () => {
    expect(replies("আপনি কি খাবার খেয়েছেন?", "Bangla")).toContain("না, এখনও খাইনি।");
    expect(replies("Have you eaten?", "English")).toContain("Not yet.");
    expect(replies("আপনার বাসা কোথায়?", "Bangla")).toEqual([]);
    expect(replies("Where do you live?", "English")).toEqual([]);
    expect(replies("Hi! How are you?", "English")[0]).toContain("I'm fine");
    expect(replies("Doing great! And you?", "English")).not.toContain("Yes, I have. And you?");
  });
  it("answers in the chosen language only", () => {
    expect(replies("কেমন আছেন", "Bangla")[0]).toBe("আমি ভালো আছি আলহামদুলিল্লাহ, আপনি কেমন আছেন?");
    expect(replies("how are you?", "Malay")[0]).toContain("Khabar baik");
    expect(replies("Where are you from?", "English", "MY")[0]).toBe("I'm from Malaysia. And you?");
  });
});

describe("country flag", () => {
  it("builds a flag from a code", () => expect(flag("MY")).toBe("🇲🇾"));
  it("is empty for bad input", () => expect([flag(""), flag(null), flag("Music")]).toEqual(["", "", ""]));
});
