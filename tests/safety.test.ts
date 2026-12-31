import { describe, expect, it } from "vitest";
import { flag } from "../src/lib/options";
import { icebreakers, isBlocked } from "../src/lib/safety";

describe("chat filter", () => {
  it.each(["visit https://bad.example", "go to scam.com", "call 012-345 6789"])("blocks %s", (text) => expect(isBlocked(text)).toBe(true));
  it.each(["Hello, how are you?", "I am 25 years old", "কেমন আছেন?"])("allows %s", (text) => expect(isBlocked(text)).toBe(false));
  it("never blocks a quick message", () => expect(icebreakers.filter(isBlocked)).toEqual([]));
});

describe("country flag", () => {
  it("builds a flag from a code", () => expect(flag("MY")).toBe("🇲🇾"));
  it("is empty for bad input", () => expect([flag(""), flag(null), flag("Music")]).toEqual(["", "", ""]));
});
