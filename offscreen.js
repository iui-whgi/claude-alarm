// WebAudio로 알림음 합성 (오디오 파일 불필요)
// - 클로드: 밝은 상승 딩-동 (사인파, 높은음)
// - 노트북LM: 낮은 하강 동-딩 (삼각파, 낮은음)

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === "play-sound") {
    playChime(msg.source || "claude");
    sendResponse({ ok: true });
  }
});

function playChime(source) {
  const ctx = new AudioContext();
  if (ctx.state === "suspended") ctx.resume();

  if (source === "notebooklm") {
    // 낮은 하강: E5 → A4
    tone(ctx, 659.3, 0, 0.35, "triangle");
    tone(ctx, 440.0, 0.2, 0.5, "triangle");
  } else {
    // 밝은 상승: A5 → E6
    tone(ctx, 880.0, 0, 0.35, "sine");
    tone(ctx, 1318.5, 0.2, 0.5, "sine");
  }

  setTimeout(() => ctx.close(), 1200);
}

function tone(ctx, freq, start, dur, wave) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(0.3, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}
