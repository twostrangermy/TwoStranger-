let audio: AudioContext | undefined;
const tones = { send: [660, 990], receive: [880, 660], typing: [520] };

export function play(kind: keyof typeof tones) {
  try {
    if (localStorage.getItem("muted") === "1") return;
    audio ??= new AudioContext();
    void audio.resume();
    tones[kind].forEach((hz, i) => {
      const osc = audio!.createOscillator(), gain = audio!.createGain(), at = audio!.currentTime + i * 0.08;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(kind === "typing" ? 0.03 : 0.09, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.12);
      osc.connect(gain).connect(audio!.destination);
      osc.start(at);
      osc.stop(at + 0.12);
    });
  } catch {}
}
export const toggleMute = () => {
  try {
    const muted = localStorage.getItem("muted") === "1";
    localStorage.setItem("muted", muted ? "0" : "1");
    return !muted;
  } catch { return false; }
};

// Browsers only allow sound after a tap, so unlock audio on the first one.
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => { try { audio ??= new AudioContext(); void audio.resume(); } catch {} }, { once: true });
}
