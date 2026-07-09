// claude.ai: 응답 스트리밍 중에는 "응답 중지(Stop response)" 버튼이 떠 있음.
// 버튼이 있다가 사라지는 순간 = 응답 완료로 판단.

(() => {
  const CHECK_MS = 500;
  const MIN_STREAM_MS = 1200; // 너무 짧은 깜빡임은 무시

  let streamingSince = null;

  function isStreaming() {
    // 생성 중인 어시스턴트 메시지에 붙는 속성 (가장 확실한 신호)
    if (document.querySelector('[data-is-streaming="true"]')) return true;
    if (document.querySelector('[data-testid="stop-button"]')) return true;
    if (document.querySelector('button[aria-label*="stop" i]')) return true;
    if (document.querySelector('button[aria-label*="중지"]')) return true;
    return false;
  }

  console.debug("[ClaudeAlarm] claude.ai 감지 시작");

  setInterval(() => {
    const streaming = isStreaming();
    if (streaming) {
      if (streamingSince === null) {
        streamingSince = Date.now();
        console.debug("[ClaudeAlarm] 응답 생성 감지");
      }
      return;
    }
    if (streamingSince !== null) {
      const elapsed = Date.now() - streamingSince;
      streamingSince = null;
      if (elapsed >= MIN_STREAM_MS) {
        console.debug("[ClaudeAlarm] 응답 완료 → 알림 전송");
        chrome.runtime
          .sendMessage({
            type: "generation-done",
            source: "claude",
            title: "Claude",
            message: "응답이 완료됐어요",
          })
          .catch(() => {});
      }
    }
  }, CHECK_MS);
})();
