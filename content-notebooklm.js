// NotebookLM: 스튜디오에서 생성(오디오 개요 등)이 진행되는 동안
// 진행 표시(progressbar/spinner)나 "생성 중" 텍스트가 떠 있음.
// 일정 시간 이상 떠 있다가 사라지는 순간 = 생성 완료로 판단.

(() => {
  const CHECK_MS = 1000;
  const MIN_GENERATING_MS = 4000; // 페이지 로딩 스피너 등 짧은 표시는 무시
  const STARTUP_GRACE_MS = 8000; // 접속 직후 로딩은 무시

  const loadedAt = Date.now();
  let generatingSince = null;

  function isGenerating() {
    if (
      document.querySelector(
        'mat-progress-bar, mat-spinner, mat-progress-spinner, [role="progressbar"]'
      )
    ) {
      return true;
    }
    // "생성 중..." / "Generating..." 텍스트를 페이지 전체에서 감지
    const text = document.body ? document.body.innerText : "";
    return /생성 중|생성하는 중|만드는 중|Generating|Creating your/i.test(text);
  }

  console.debug("[ClaudeAlarm] NotebookLM 감지 시작");

  setInterval(() => {
    if (Date.now() - loadedAt < STARTUP_GRACE_MS) return;
    const generating = isGenerating();
    if (generating) {
      if (generatingSince === null) {
        generatingSince = Date.now();
        console.debug("[ClaudeAlarm] 생성 감지");
      }
      return;
    }
    if (generatingSince !== null) {
      const elapsed = Date.now() - generatingSince;
      generatingSince = null;
      if (elapsed >= MIN_GENERATING_MS) {
        console.debug("[ClaudeAlarm] 생성 완료 → 알림 전송");
        chrome.runtime
          .sendMessage({
            type: "generation-done",
            source: "notebooklm",
            title: "NotebookLM",
            message: "생성이 완료됐어요",
          })
          .catch(() => {});
      }
    }
  }, CHECK_MS);
})();
