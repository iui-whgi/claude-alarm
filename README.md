# Claude Alarm (크롬 확장)

claude.ai 응답 완료 / NotebookLM 생성 완료를 감지해서, 어느 탭·창에 있든
**알림음 + 크롬 알림 배너**를 띄워주는 확장 프로그램. 로컬 서버 연결 없음.

- **클로드 완료**: 밝은 상승 딩-동 (높은음)
- **NotebookLM 완료**: 낮은 하강 동-딩 (낮은음)
- 알림 배너에 어느 탭인지 표시: "응답이 완료됐어요 (3번째 탭)", 창이 여러 개면 "(2번 창 3번째 탭)"
- 툴바 아이콘 클릭 = 수동 테스트 알림

## 설치 (개발자 모드 로드)

1. 이 레포를 클론하거나 다운로드
2. 크롬 주소창에 `chrome://extensions` 입력
3. 우측 상단 **개발자 모드** 켜기
4. **압축해제된 확장 프로그램을 로드합니다** 클릭 → 이 폴더 선택
5. macOS 시스템 설정 → 알림 → **Google Chrome 알림 허용** 확인
6. 이미 열려 있던 claude.ai / NotebookLM 탭은 새로고침

## 동작 원리

- **claude.ai**: 응답 생성 중 표시되는 `data-is-streaming` 속성과
  "응답 중지(Stop response)" 버튼이 사라지는 순간을 완료로 판단 (`content-claude.js`)
- **NotebookLM**: 진행 표시(progressbar/spinner)나 "생성 중" 텍스트가
  4초 이상 떠 있다가 사라지면 완료로 판단 (`content-notebooklm.js`)
- 신호를 받은 `background.js`가 크롬 알림을 띄우고, offscreen document에서
  `offscreen.js`가 WebAudio로 알림음을 합성 재생 (오디오 파일 불필요)

## 참고

- 같은 소스에서 4초 안에 연속 신호가 오면 한 번만 알림 (스팸 방지)
- 사이트 UI가 바뀌면 감지 선택자를 수정해야 할 수 있음
  (claude.ai: `content-claude.js`의 `isStreaming`,
  NotebookLM: `content-notebooklm.js`의 `isGenerating`)
- 음높이/길이는 `offscreen.js`의 `playChime`에서 조절
- 아이콘은 `scripts/gen_icon.py`로 생성 (의존성 없음, `python3 scripts/gen_icon.py`)
- 코드 수정 후에는 `chrome://extensions`에서 새로고침(↻) 버튼 클릭
