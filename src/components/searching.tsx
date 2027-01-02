"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

const lines = ["Finding a stranger...", "Looking around the world...", "Matching your preferences...", "Almost there, hang on..."];

export function Searching() {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setLine((n) => (n + 1) % lines.length), 2500);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <div aria-hidden="true" className="radar mx-auto">
        <i /><i /><i />
        <b />
        <span className="orbit"><em>🙂</em><em>😄</em><em>👋</em></span>
        <Image src="/logo.png" alt="" width={72} height={72} />
      </div>
      <p role="status" className="my-5 font-semibold">{lines[line]}</p>
    </>
  );
}
