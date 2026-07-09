// 완료 신호를 받아 크롬 알림 + 소리를 재생하는 서비스 워커

const COOLDOWN_MS = 4000; // 같은 소스에서 연속 신호가 와도 4초에 한 번만 알림
const lastNotified = {};

// 툴바 아이콘 클릭 시에만 수동 테스트
chrome.action.onClicked.addListener(() => {
  notify("Claude Alarm", "테스트 알림입니다", { source: "claude" });
});

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === "generation-done") {
    const key = msg.source || "unknown";
    const now = Date.now();
    if (lastNotified[key] && now - lastNotified[key] < COOLDOWN_MS) return;
    lastNotified[key] = now;
    handleDone(msg, sender);
  }
});

async function handleDone(msg, sender) {
  const loc = await describeTab(sender);
  const message = loc ? `${msg.message} (${loc})` : msg.message;
  notify(msg.title || "완료", message || "작업이 완료됐어요", {
    source: msg.source,
  });
}

// "2번 창 3번째 탭" 같은 위치 설명 생성
async function describeTab(sender) {
  if (!sender || !sender.tab) return "";
  const tabNum = sender.tab.index + 1;
  try {
    const wins = await chrome.windows.getAll();
    if (wins.length > 1) {
      const winNum = wins.findIndex((w) => w.id === sender.tab.windowId) + 1;
      if (winNum > 0) return `${winNum}번 창 ${tabNum}번째 탭`;
    }
  } catch (e) {}
  return `${tabNum}번째 탭`;
}

async function notify(title, message, sound) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon128.png",
    title,
    message,
    priority: 2,
  });
  await playSound(sound || {});
}

async function playSound(sound) {
  await ensureOffscreen();
  // offscreen 문서의 리스너 등록이 끝나기 전일 수 있어 짧게 재시도
  for (let i = 0; i < 5; i++) {
    try {
      await chrome.runtime.sendMessage({
        type: "play-sound",
        source: sound.source || "claude",
      });
      return;
    } catch (e) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
}

let creatingOffscreen = null;

async function ensureOffscreen() {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });
  if (contexts.length > 0) return;
  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }
  creatingOffscreen = chrome.offscreen
    .createDocument({
      url: "offscreen.html",
      reasons: ["AUDIO_PLAYBACK"],
      justification: "완료 알림음 재생",
    })
    .catch(() => {})
    .finally(() => {
      creatingOffscreen = null;
    });
  await creatingOffscreen;
}
