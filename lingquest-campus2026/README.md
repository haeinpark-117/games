# LingQuest Campus

A self-paced final-review game for *Introduction to English Linguistics* (AELTS, Kyung Hee University).
Students create a player, answer 10-question rounds on each course topic, and **claim** KHU Seoul-campus
buildings by beating the current holder's best score. The game does not affect grades.

| Building | Topic |
|---|---|
| Cheongwoon Building (청운관) | Word Formation |
| Administration Building (본관) | Morphology |
| Central Library (중앙도서관) | Language History & Change |
| College of Humanities (문과대학) | Prescriptive vs. Descriptive Grammar |
| Hotel & Tourism Mgmt. (호텔관광대학) | Syntax & Grammar |
| Political Science & Econ. (정경대학) | Language & the Brain |
| Orbis Hall (오비스홀) | First Language Acquisition |
| Grand Peace Palace (평화의전당) | Final · all topics (opens when a player holds 4 buildings at once) |

**Rules.** 20 questions per round: 14 multiple-choice (+70) and 6 short-answer (+140); +10 for each correct answer
from the 3rd in a row; Skip −20; max 2,000. A round counts only if it is **cleared** (at least 14 correct).
A building goes to the player with the highest cleared score (ties: whoever reached it first). Ranking = buildings held, then the sum of best scores.

## Structure

```
index.html, app.js, style.css, config.js, img/   static front end (GitHub Pages)
apps-script/    backend (Google Apps Script bound to the game's Google Sheet)
test/           local test harness (runs Code.gs in Node with Apps Script shims)
```

The question bank (with answers) lives **only in the Google Sheet**, never in this repository.

## Setup (설치 순서)

1. **Google Sheet 만들기** (haeinpark@khu.ac.kr 계정)
   - 새 스프레드시트 → 파일 › 가져오기 › 업로드 → `LingQuest_Campus_QuestionBank.xlsx` → "새 시트 삽입".
   - `Questions` 탭이 생겼는지 확인합니다. (Summary·Notes 탭은 있어도 무방)
   - 문항을 빼려면 Review 열에 `DELETE`라고 적으면 출제되지 않습니다.
2. **Apps Script 붙이기**
   - 확장 프로그램 › Apps Script → `Code.gs` 내용을 `apps-script/Code.gs`로 교체.
   - 프로젝트 설정에서 "appsscript.json 표시" 후 `apps-script/appsscript.json` 내용으로 교체.
   - 함수 `setup` 실행 → 권한 승인. `Users`, `Scores` 탭이 생기고 로그에 문항 수가 표시됩니다.
3. **웹 앱 배포**
   - 배포 › 새 배포 › 웹 앱 · 실행 사용자: 나 · 액세스: 모든 사용자(Anyone).
   - `/exec`로 끝나는 URL을 복사합니다.
4. **GitHub Pages**
   - `config.js`의 `API_URL`에 위 URL을 붙여 넣습니다.
   - 게임 주소: https://haeinpark-117.github.io/games/lingquest-campus2026/ (저장소 Settings › Pages › main 브랜치 / root)

### Admin functions (Apps Script 편집기에서 직접 실행)

- `resetPassword('username', 'temp1234')` — 학생 비밀번호 초기화
- `resetScores()` — 점수 전체 초기화(계정 유지)

Code.gs를 수정한 뒤에는 **배포 › 배포 관리 › 수정 › 버전: 새 버전**으로 같은 URL을 유지한 채 갱신합니다.

## Local test

```
cd test && node server.js     # http://localhost:8787 (uses test/questions.json, git-ignored)
node unit.js                  # backend checks: register/login, grading, claim/tie, palace lock, resubmit
```
