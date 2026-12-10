/* LingQuest Campus · front end (GitHub Pages). Talks to the Apps Script API in config.js. */
(function () {
  'use strict';
  var CFG = window.LQ_CONFIG || {};
  var SECTIONS = CFG.SECTIONS || ['00', '01'];
  var INK = '#111', RED = '#D7263D';

  /* ---------- buildings & text ---------- */
  var B = {
    cheong:  { en: 'Cheongwoon Building',      ko: '청운관',      topic: 'Word Formation' },
    main:    { en: 'Administration Building',  ko: '본관',        topic: 'Morphology' },
    lib:     { en: 'Central Library',          ko: '중앙도서관',  topic: 'Language History & Change' },
    libarts: { en: 'College of Humanities',    ko: '문과대학',    topic: 'Prescriptive vs. Descriptive' },
    hotel:   { en: 'Hotel & Tourism Mgmt.',    ko: '호텔관광대학', topic: 'Syntax & Grammar' },
    poli:    { en: 'Political Science & Econ.', ko: '정경대학',   topic: 'Language & the Brain' },
    orbis:   { en: 'Orbis Hall',               ko: '오비스홀',    topic: 'First Language Acquisition' },
    peace:   { en: 'Grand Peace Palace',       ko: '평화의전당',  topic: 'Final · All Topics' }
  };
  var ORDER = ['cheong', 'main', 'lib', 'libarts', 'hotel', 'poli', 'orbis'];

  var T = {
    en: {
      sub: 'FINAL REVIEW', create: 'Create your player.', welcome: 'Welcome back.',
      username: 'Username · shown on the ranking', usernameHint: '3–16 letters, numbers, _ or .', password: 'Password', pwHint: 'At least 4 characters. Do not reuse an important password.',
      section: 'Section', start: 'Start playing', login: 'Log in', haveAcc: 'Already have a player?', noAcc: 'New here?', signup: 'Create a player',
      held: function (n) { return n + (n === 1 ? ' building held' : ' buildings held'); }, rank: function (r) { return 'Rank #' + r; },
      clearedOf: function (n, k) { return n + ' / ' + k + ' cleared'; }, opens: function (k) { return 'Clear ' + k + ' + total ' + ptNeed() + ' → Peace Palace'; }, totalOf: function () { return 'Total ' + ptMine() + ' / ' + ptNeed(); },
      claimCta: 'Claim a building', pick: 'Pick a building.', pickSub: 'Beat the score to claim it; a tie opens a duel. Yours have a red outline.',
      youHold: 'You hold it', toBeat: 'To beat', yourBest: 'Your best', open: 'Open', unclaimed: 'Unclaimed · be the first',
      palaceLocked: function (k) { return 'Clear ' + k + ' different buildings and reach a total of ' + ptNeed() + ' to enter'; }, holdK: function (k) { return 'Clear ' + k + ' + ' + ptNeed(); },
      holder: 'Holder', best: 'Your best', go: 'Start quest', back: 'Back',
      rules: function (R) { return 'Quit any time: your score so far still counts toward the ranking. <b>' + (R.round.MC + R.round.SA) + ' questions</b>: ' + R.round.MC + ' multiple choice (+' + R.points.MC + ') and ' + R.round.SA + ' short answer (+' + R.points.SA + '). From the <b>3rd correct answer in a row</b>, each correct answer adds +' + R.points.STREAK + '. Skip: ' + R.points.SKIP + '.'; },
      claimRule: function (R) { return 'To clear a round, get <b>at least ' + R.minCorrect + ' correct</b>. A cleared round with a <b>higher</b> score than the holder claims the building; a <b>tie</b> opens a 3-question duel.'; },
      quit: 'Quit now? Your score so far will be saved and counted in the ranking. (A quit round cannot claim a building.)', quitYes: 'Save and quit', quitNo: 'Keep playing', quitNone: 'Quit this round? You have not answered anything yet.', quitNoneYes: 'Quit', quitT: 'Score saved.', quitTag: 'QUIT · SAVED', quitSub: function (a, n, k) { return a + ' of ' + n + ' answered. Claiming needs ' + k + ' correct in a full round.'; },
      typeAnswer: 'Type your answer · case does not matter', treeHint: 'Tap the first and last word of a phrase (or one word), then tap its label. Build every node, including word categories. Tap a node to delete it.', treeWrong: 'Red nodes in your tree are wrong; red nodes in the correct tree are the ones you missed.', treeYours: 'YOUR TREE', treeCorrect: 'CORRECT TREE', treeReset: 'Start over', treeSelectFirst: 'Select the word(s) first.', treeUndo: '↶ Undo', treeDemo: '▶ How to build a tree', treeDemoCap: 'Example: start with S over the whole sentence, split it into NP and VP, then work down to word categories.', treeDemoClose: 'Got it', treeDelete: 'Delete', treeCancel: 'Cancel', treeDup: 'That node already exists.', treeStep1: '① Tap a word, or swipe across several words', treeTip: 'Tip: the same label can be used more than once (e.g., an NP inside an NP, or A on top of A).', treeChosen: function (w) { return '② <b>' + esc(w) + '</b> selected → tap a label below'; }, treePicked: function (l, w) { return '<b>' + l + '</b> over "' + esc(w) + '"'; }, submit: 'Submit', next: 'Next', finish: 'See result', skip: 'Skip −20',
      correct: 'Correct!', wrong: 'Wrong', skipped: 'Skipped', answer: 'Answer: ',
      claimed: 'CLAIMED', claimedT: "It's yours now!", defended: 'STILL YOURS', defendedT: 'You kept your building.',
      newBest: 'NEW BEST', duelBtn: function (n) { return '⚔ Tie-break duel · get all ' + n + ' right to take it'; }, duelOpen: '⚔ Duel available', duelTie: 'You tied the holder!', duelMeta: function (n) { return '⚔ DUEL · all ' + n + ' must be right'; }, duelVs: function (u, s) { return 'vs @' + u + ' · ' + s; }, duelWon: 'DUEL WON', duelWonT: 'You took the building!', duelLost: 'DUEL LOST', duelLostT: function (u) { return '@' + u + ' kept the building.'; }, duelLostSub: 'Tie the score again for another duel.', duelVoid: 'NO DUEL', duelVoidT: 'The building changed hands during your duel.', duelNeed: 'needed', notYet: 'NOT YET', notYetT: function (s) { return 'Beat ' + s + ' to claim it (a tie opens a duel).'; },
      firstT: 'Clear the round to claim it.', failT: function (k) { return 'Get at least ' + k + ' correct to clear.'; }, failed: 'NOT CLEARED', score: 'Score', correctN: 'Correct', heldN: 'Held',
      palaceOpen: '✦ Peace Palace unlocked ✦', again: 'Play again', toCampus: 'Back to campus',
      ranking: 'Ranking', rankSub: 'Most buildings held first; ties broken by your summed best scores.', all: 'All',
      bld: 'bldg', pts: 'pts', you: 'you', none: 'No players yet.', logout: 'Log out', lang: '한국어',
      loading: 'LOADING', saving: 'SAVING', streak: function (n) { return 'Streak ×' + n; },
      errors: { BAD_USERNAME: 'Use 3–16 letters, numbers, _ or .', BAD_PASSWORD: 'Password must be at least 4 characters.', BAD_SECTION: 'Choose your section.',
        USERNAME_TAKEN: 'That username is taken.', WRONG_PASSWORD: 'Wrong password.', NO_SUCH_USER: 'No player with that username.',
        AUTH: 'Please log in again.', ROUND_EXPIRED: 'This round expired. Start a new one.', PALACE_LOCKED: 'Peace Palace is still locked.', NO_DUEL: 'No duel available here right now.',
        NETWORK: 'Connection problem. Try again.', SERVER_ERROR: 'Server error. Try again.', NOT_CONFIGURED: 'The game server is not set up yet.' }
    },
    ko: {
      sub: '기말 복습', create: '플레이어를 만드세요.', welcome: '다시 오셨네요.',
      username: '아이디 · 랭킹에 표시됩니다', usernameHint: '영문 소문자·숫자·_·. 3–16자', password: '비밀번호', pwHint: '4자 이상. 중요한 비밀번호는 쓰지 마세요.',
      section: '분반', start: '시작하기', login: '로그인', haveAcc: '이미 플레이어가 있나요?', noAcc: '처음인가요?', signup: '플레이어 만들기',
      held: function (n) { return '점령 건물 ' + n + '개'; }, rank: function (r) { return r + '위'; },
      clearedOf: function (n, k) { return '클리어 ' + n + ' / ' + k; }, opens: function (k) { return k + '곳 클리어 + 총점 ' + ptNeed() + ' → 평화의전당'; }, totalOf: function () { return '총점 ' + ptMine() + ' / ' + ptNeed(); },
      claimCta: '건물 점령하러 가기', pick: '건물을 고르세요.', pickSub: '현재 점수보다 높으면 점령, 같으면 연장전입니다. 내 건물은 빨간 테두리로 표시됩니다.',
      youHold: '내가 점령 중', toBeat: '점령 점수', yourBest: '내 최고', open: '도전', unclaimed: '빈 건물 · 첫 점령자가 되세요',
      palaceLocked: function (k) { return '서로 다른 건물 ' + k + '곳 클리어 + 총점 ' + ptNeed() + '점 이상이면 열립니다'; }, holdK: function (k) { return k + '곳 + ' + ptNeed() + '점'; },
      holder: '점령자', best: '내 최고', go: '퀘스트 시작', back: '뒤로',
      rules: function (R) { return '중간에 그만둬도 그때까지의 점수는 랭킹에 반영됩니다. <b>' + (R.round.MC + R.round.SA) + '문제</b>: 객관식 ' + R.round.MC + '개(+' + R.points.MC + '), 단답형 ' + R.round.SA + '개(+' + R.points.SA + '). <b>3연속 정답부터</b> 정답마다 +' + R.points.STREAK + '. 건너뛰기 ' + R.points.SKIP + '.'; },
      claimRule: function (R) { return '<b>' + R.minCorrect + '문제 이상 맞혀야</b> 클리어입니다. 클리어한 판의 점수가 현재 점령자보다 <b>높으면</b> 점령하고, <b>같으면</b> 3문제 연장전에 도전할 수 있습니다.'; },
      quit: '지금 그만둘까요? 지금까지의 점수는 저장되어 랭킹에 반영됩니다. (중도 종료한 판으로는 건물을 점령할 수 없습니다.)', quitYes: '저장하고 그만두기', quitNo: '계속하기', quitNone: '이번 판을 그만둘까요? 아직 푼 문제가 없습니다.', quitNoneYes: '그만두기', quitT: '점수를 저장했습니다.', quitTag: '중도 종료 · 저장됨', quitSub: function (a, n, k) { return n + '문제 중 ' + a + '문제 풀이. 점령하려면 끝까지 풀어 ' + k + '문제 이상 맞혀야 합니다.'; },
      typeAnswer: '답을 입력하세요 · 대소문자 무관', treeHint: '구의 첫 단어와 마지막 단어를 누르고(한 단어면 그 단어만) 라벨을 누르세요. 품사까지 모든 노드를 직접 만들어야 합니다. 만든 노드를 누르면 지워집니다.', treeWrong: '내 트리의 빨간 노드는 틀린 노드이고, 정답 트리의 빨간 노드는 빠뜨린 노드입니다.', treeYours: '내가 그린 트리', treeCorrect: '정답 트리', treeReset: '처음부터 다시', treeSelectFirst: '먼저 단어를 선택하세요.', treeUndo: '↶ 되돌리기', treeDemo: '▶ 트리 그리는 법 보기', treeDemoCap: '예시: 문장 전체를 S로 묶고, NP와 VP로 나눈 뒤, 품사까지 내려가며 만듭니다.', treeDemoClose: '알겠어요', treeDelete: '삭제', treeCancel: '취소', treeDup: '이미 있는 노드입니다.', treeStep1: '① 단어를 누르거나, 여러 단어를 손가락으로 쓸어 선택하세요', treeTip: '같은 라벨을 여러 번 쓸 수 있습니다 (예: NP 안에 NP, A 위에 또 A).', treeChosen: function (w) { return '② <b>' + esc(w) + '</b> 선택됨 → 아래에서 라벨을 누르세요'; }, treePicked: function (l, w) { return '<b>' + l + '</b> 노드 ("' + esc(w) + '")'; }, submit: '제출', next: '다음', finish: '결과 보기', skip: '건너뛰기 −20',
      correct: 'Correct!', wrong: 'Wrong', skipped: '건너뜀', answer: '정답: ',
      claimed: 'CLAIMED', claimedT: '점령 성공!', defended: '수성 성공', defendedT: '건물을 지켰습니다.',
      newBest: '최고 기록', duelBtn: function (n) { return '⚔ 연장전 도전 · ' + n + '문제 모두 맞히면 점령'; }, duelOpen: '⚔ 연장전 도전 가능', duelTie: '점령자와 동점입니다!', duelMeta: function (n) { return '⚔ 연장전 · ' + n + '문제 모두 맞혀야 점령'; }, duelVs: function (u, s) { return 'vs @' + u + ' · ' + s + '점'; }, duelWon: '연장전 승리', duelWonT: '건물을 가져왔습니다!', duelLost: '연장전 패배', duelLostT: function (u) { return '@' + u + '님이 건물을 지켰습니다.'; }, duelLostSub: '다시 동점을 내면 연장전에 또 도전할 수 있습니다.', duelVoid: '연장전 무효', duelVoidT: '도전하는 사이 건물 주인이 바뀌었습니다.', duelNeed: '필요', notYet: '점령 실패', notYetT: function (s) { return s + '점보다 높으면 점령, 같으면 연장전입니다.'; },
      firstT: '클리어하면 점령합니다.', failT: function (k) { return k + '문제 이상 맞혀야 클리어입니다.'; }, failed: '클리어 실패', score: '점수', correctN: '정답', heldN: '점령',
      palaceOpen: '✦ 평화의전당이 열렸습니다 ✦', again: '다시 도전', toCampus: '캠퍼스로',
      ranking: '랭킹', rankSub: '점령 건물 수가 많은 순, 같으면 건물별 최고 점수 합계 순입니다.', all: '전체',
      bld: '개', pts: '점', you: '나', none: '아직 플레이어가 없습니다.', logout: '로그아웃', lang: 'English',
      loading: '불러오는 중', saving: '저장 중', streak: function (n) { return n + '연속'; },
      errors: { BAD_USERNAME: '영문 소문자·숫자·_·. 3–16자로 입력하세요.', BAD_PASSWORD: '비밀번호는 4자 이상이어야 합니다.', BAD_SECTION: '분반을 선택하세요.',
        USERNAME_TAKEN: '이미 있는 아이디입니다.', WRONG_PASSWORD: '비밀번호가 틀렸습니다.', NO_SUCH_USER: '없는 아이디입니다.',
        AUTH: '다시 로그인해 주세요.', ROUND_EXPIRED: '시간이 지나 이번 판이 만료되었습니다. 새로 시작하세요.', PALACE_LOCKED: '평화의전당은 아직 잠겨 있습니다.', NO_DUEL: '지금은 이 건물에 연장전을 도전할 수 없습니다.',
        NETWORK: '연결에 문제가 있습니다. 다시 시도하세요.', SERVER_ERROR: '서버 오류입니다. 다시 시도하세요.', NOT_CONFIGURED: '게임 서버가 아직 설정되지 않았습니다.' }
    }
  };

  /* ---------- storage (never required) ---------- */
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }

  var S = {
    lang: sget('lq_lang') || 'en',
    token: sget('lq_token'),
    state: null, screen: 'boot',
    auth: { mode: sget('lq_token') ? 'login' : 'signup', char: 'bloom', section: SECTIONS[0], err: '' },
    building: null, round: null, result: null, rankFilter: 'all'
  };
  function t() { return T[S.lang]; }
  function bname(id) { return B[id][S.lang]; }

  /* ---------- API ---------- */
  function api(action, payload) {
    var url = CFG.API_URL;
    if (!url || /PASTE_/.test(url)) return Promise.reject(new Error('NOT_CONFIGURED'));
    var body = Object.assign({ action: action, token: S.token }, payload || {});
    return fetch(url, { method: 'POST', body: JSON.stringify(body) })   // text/plain: no CORS preflight
      .catch(function () { throw new Error('NETWORK'); })
      .then(function (r) { return r.json().catch(function () { throw new Error('SERVER_ERROR'); }); })
      .then(function (d) {
        if (!d.ok) {
          if (d.error === 'AUTH') { logout(true); }
          throw new Error(d.error || 'SERVER_ERROR');
        }
        return d;
      });
  }
  function ptNeed() { return ((S.state && S.state.palaceTotal) || 0).toLocaleString('en-US'); }
  function ptMine() { return ((S.state && S.state.myTotal) || 0).toLocaleString('en-US'); }
  /* two-condition progress toward the Peace Palace: clears (segments) + total (fill) */
  function palaceProg() {
    var st = S.state, ko = S.lang === 'ko', need = st.palaceNeed, n = Math.min((st.cleared || []).length, need);
    var tot = st.myTotal || 0, goal = st.palaceTotal || 1, gap = Math.max(0, goal - tot), pct = Math.min(100, Math.round(tot / goal * 100));
    var seg = Array.apply(null, Array(need)).map(function (_, i) { return '<i class="' + (i < n ? 'me' : '') + '"></i>'; }).join('');
    var ok = '<em class="ok">✓ ' + (ko ? '달성' : 'done') + '</em>';
    var r1 = n >= need ? ok : (ko ? (need - n) + '곳 남음' : (need - n) + ' to go');
    var r2 = gap === 0 ? ok : (ko ? gap.toLocaleString('en-US') + '점 남음' : gap.toLocaleString('en-US') + ' to go');
    var head = st.palaceUnlocked ? (ko ? '✦ 평화의전당 개방 ✦' : '✦ Peace Palace unlocked ✦') : (ko ? '평화의전당 개방 조건 · 둘 다 충족' : 'To unlock the Peace Palace · both needed');
    return '<div class="prog"><div class="phd' + (st.palaceUnlocked ? ' on' : '') + '">' + head + '</div>' +
      '<div class="bar">' + seg + '</div><div class="lab"><span>' + (ko ? '① 서로 다른 건물 클리어 ' : '① Buildings cleared ') + n + ' / ' + need + '</span><span>' + r1 + '</span></div>' +
      '<div class="tbar"><i style="width:' + pct + '%"></i></div><div class="lab"><span>' + (ko ? '② 총점 ' : '② Total ') + ptMine() + ' / ' + ptNeed() + '</span><span>' + r2 + '</span></div></div>';
  }
  function errText(e) { var m = (e && e.message) || 'SERVER_ERROR'; return t().errors[m] || t().errors.SERVER_ERROR; }

  /* ---------- svg bits ---------- */
  function flowerPath() { return 'M0 -40 C14 -40 22 -30 22 -22 C30 -22 40 -14 40 0 C40 14 30 22 22 22 C22 30 14 40 0 40 C-14 40 -22 30 -22 22 C-30 22 -40 14 -40 0 C-40 -14 -30 -22 -22 -22 C-22 -30 -14 -40 0 -40 Z'; }
  function body(kind, fill, sw) {
    var st = 'fill="' + fill + '" stroke="' + INK + '" stroke-width="' + (sw || 3.2) + '" stroke-linejoin="round"';
    return {
      bloom: '<path d="' + flowerPath() + '" ' + st + '/>',
      kiwi: '<circle r="36" ' + st + '/>',
      boba: '<path d="M-34 36 V-2 A34 34 0 0 1 34 -2 V36 Z" ' + st + '/>',
      zap: '<path d="M-18 -34 H18 L38 0 L18 34 H-18 L-38 0 Z" ' + st + '/>',
      mango: '<rect x="-35" y="-35" width="70" height="70" rx="22" ' + st + '/>'
    }[kind] || '';
  }
  function face(calm) {
    if (calm) return '<g fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" transform="translate(0 -2)"><path d="M-15 -2 q5 5 10 0"/><path d="M5 -2 q5 5 10 0"/><path d="M-5 9 q5 4 10 0"/></g>';
    return '<g transform="translate(0 -2)"><circle cx="-9" r="7.5" fill="#fff" stroke="' + INK + '" stroke-width="2.6"/><circle cx="9" r="7.5" fill="#fff" stroke="' + INK + '" stroke-width="2.6"/><circle cx="-7" cy="1" r="3.4" fill="' + INK + '"/><circle cx="11" cy="1" r="3.4" fill="' + INK + '"/></g>';
  }
  // me = drawn in red with the calm face; everyone else white with open eyes
  function char(kind, size, me) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="-46 -46 92 92" style="overflow:visible;flex-shrink:0" aria-hidden="true">' + body(kind, me ? RED : '#fff') + face(me) + '</svg>';
  }
  function sparkle(x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 -14 C2 -4 4 -2 14 0 C4 2 2 4 0 14 C-2 4 -4 2 -14 0 C-4 -2 -2 -4 0 -14 Z" fill="' + INK + '"/>'; }
  var ICON = {
    map: '<path d="M-10 -7 L-3 -10 L3 -7 L10 -10 V7 L3 10 L-3 7 L-10 10 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M-3 -10 V7 M3 -7 V10" stroke="currentColor" stroke-width="2.4"/>',
    trophy: '<path d="M-7 -9 H7 V-2 A7 7 0 0 1 -7 -2 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M-7 -6 H-11 A4 4 0 0 0 -7 0 M7 -6 H11 A4 4 0 0 1 7 0 M0 5 V8 M-5 10 H5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    user: '<circle cy="-4" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M-9 10 A9 8 0 0 1 9 10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    back: '<path d="M5 -8 L-4 0 L5 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    out: '<path d="M-2 -9 H-9 V9 H-2 M3 -5 L8 0 L3 5 M8 0 H-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    lock: '<rect x="-7" y="-2" width="14" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M-4 -2 V-5 A4 4 0 0 1 4 -5 V-2" fill="none" stroke="currentColor" stroke-width="2.4"/>'
  };
  function ic(n, s) { s = s || 22; return '<svg width="' + s + '" height="' + s + '" viewBox="-12 -12 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function flagSvg(fill) {
    return '<g><path d="M0 46 V-28" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M2 -28 H40 L31 -17 L40 -6 H2 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/></g>';
  }
  // question text markup: __word__ = the word the question is about (red underline)
  function fmt(s) { return esc(s).replace(/(^|[^_])__([^_]+?)__(?!_)/g, '$1<u class="hl">$2</u>'); }
  /* key terms in question stems → red (not inside quoted examples or __target__ marks) */
  var TERMS = ['neologism','borrowing','calque','loan translation','loan-translation','compounding','compound','blending','blend','clipping','hypocorism','backformation','back-formation','conversion','category change','functional shift','coinage','eponym','acronym','derivation','prefix','suffix','infix','infixing','affix','phonetic symbolism','sound symbolism','Bouba-Kiki effect','lexicon','morpheme','free morpheme','bound morpheme','bound stem','bound root','lexical morpheme','functional morpheme','derivational','inflectional','allomorph','allophone','zero-morph','internal modification','assimilation','complete assimilation','voicing assimilation','epenthesis','sibilant','reduplication','open class','closed class','underlying form','diachronic','synchronic','cognate','cognate set','proto-language','proto-form','majority principle','metathesis','prothesis','sound loss','narrowing','broadening','shift in meaning','semantic change','Great Vowel Shift','Indo-European','double negation','double negative','loss of inflections','prescriptive','descriptive','prescriptivism','prescriptivist','descriptivist','split infinitive','dialect','standard variety','prestige dialect','reference grammar','grammaticality judgment','corpus','generative grammar','generative','constituent','constituency test','pro-form','phrase structure rule','determiner','quantifier','demonstrative','structurally ambiguous','structural ambiguity','daughter','lexical head','word order','neurolinguistics','lateralization','localization','dichotic listening','right-ear advantage','left-ear advantage',"Broca's area","Wernicke's area",'arcuate fasciculus','motor cortex','aphasia',"Broca's aphasia","Wernicke's aphasia",'conduction aphasia','anomia','slip of the tongue','slips of the tongue','slip of the ear','tip of the tongue','tip-of-the-tongue','malapropism','perseveration','critical period','child-directed speech','parentese','motherese','cooing','babbling','canonical babbling','reduplicated babbling','variegated babbling','conversational babbling','holophrastic','one-word stage','two-word stage','telegraphic speech','telegraphic','overgeneralization','overextension','U-shaped learning','social gating','statistical learning','vocabulary spurt','citizens of the world','lateralized'];
  var TERM_RE = new RegExp('(^|[^A-Za-z\\-])(' + TERMS.slice().sort(function (a, b) { return b.length - a.length; }).map(function (t) { return t.replace(/[.*+?^${}()|[\]\\']/g, function (c) { return c === "'" ? "(?:'|&#39;|’)" : '\\' + c; }); }).join('|') + ')((?:e?s)?)(?![A-Za-z])', 'gi');
  var ABBR_RE = /(^|[^A-Za-z])(NP|VP|PP)s?(?![A-Za-z])/g;
  function termHi(h) { return h.replace(TERM_RE, '$1<b class="kt">$2$3</b>').replace(ABBR_RE, function (m, a, t) { return a + '<b class="kt">' + m.slice(a.length) + '</b>'; }); }
  function fmtQ(s) {
    var out = '', str = String(s == null ? '' : s), re = /(^|[^_])__([^_]+?)__(?!_)|"[^"]*"|“[^”]*”/g, last = 0, m;
    while ((m = re.exec(str))) {
      var start = m.index + (m[1] ? m[1].length : 0);
      out += termHi(esc(str.slice(last, start)));
      out += m[2] != null ? '<u class="hl">' + esc(m[2]) + '</u>' : fmt(m[0]);
      last = re.lastIndex;
    }
    return out + termHi(esc(str.slice(last)));
  }
  function plain(s) { return String(s == null ? '' : s).replace(/(^|[^_])__([^_]+?)__(?!_)/g, '$1$2'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- render helpers ---------- */
  var app = document.getElementById('app');
  function hdr(left, title, sub, right) { return '<header class="hdr">' + left + '<div class="c"><b>' + title + '</b><span>' + sub + '</span></div>' + right + '</header>'; }
  function blank() { return '<span class="rb ghost"></span>'; }
  function dock(on) {
    return '<nav class="dock">' + [['campus', 'map'], ['ranking', 'trophy'], ['home', 'user']].map(function (x) {
      return '<button data-go="' + x[0] + '" class="' + (on === x[0] ? 'on' : '') + '" aria-label="' + x[0] + '">' + ic(x[1], 26) + '</button>';
    }).join('') + '</nav>';
  }
  function setScreen(s) { S.screen = s; render(); window.scrollTo(0, 0); }
  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }
  function loader(label) {
    return '<div class="loading"><svg class="spin" width="54" height="54" viewBox="-46 -46 92 92">' + body('bloom', '#fff', 4) + '</svg>' + label + '</div>';
  }
  function myRankRow() {
    if (!S.state) return null;
    var me = S.state.me.username;
    return S.state.ranking.filter(function (r) { return r.username === me; })[0] || null;
  }

  /* ---------- screens ---------- */
  function vAuth() {
    var a = S.auth, L = t(), signup = a.mode === 'signup';
    var picks = ['bloom', 'kiwi', 'boba', 'zap', 'mango'].map(function (k) {
      return '<button class="pk' + (a.char === k ? ' on' : '') + '" data-char="' + k + '" aria-label="' + k + '">' + char(k, 42, a.char === k) + '</button>';
    }).join('');
    var sec = SECTIONS.map(function (s) { return '<button type="button" data-sec="' + s + '" class="' + (a.section === s ? 'on' : '') + '">' + s + '</button>'; }).join('');
    var langSeg = '<div class="seg lang"><button data-lang="en" class="' + (S.lang === 'en' ? 'on' : '') + '">English</button><button data-lang="ko" class="' + (S.lang === 'ko' ? 'on' : '') + '">한국어</button></div>';
    var form = '<form id="authf" autocomplete="on">' +
      '<div class="ttl center" style="padding-top:18px">' + (signup ? L.create : L.welcome) + '</div>' +
      (signup ? '<div class="picks">' + picks + '</div>' : '') +
      '<div class="fld"><label for="u">' + L.username + '</label><input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16" required>' + (signup ? '<small>' + L.usernameHint + '</small>' : '') + '</div>' +
      '<div class="fld"><label for="p">' + L.password + '</label><input id="p" name="password" type="password" autocomplete="' + (signup ? 'new-password' : 'current-password') + '" required>' + (signup ? '<small>' + L.pwHint + '</small>' : '') + '</div>' +
      (signup ? '<div class="fld"><label>' + L.section + '</label><div class="seg">' + sec + '</div></div>' : '') +
      '<div class="err" id="err">' + esc(a.err) + '</div>' +
      '<button class="cta" type="submit">✦ ' + (signup ? L.start : L.login) + ' ✦</button>' +
      '</form>' +
      '<button class="link" data-mode="' + (signup ? 'login' : 'signup') + '">' + (signup ? L.haveAcc + ' <b>' + L.login + '</b>' : L.noAcc + ' <b>' + L.signup + '</b>') + '</button>';
    if (isWide()) return vAuthWide(form, langSeg);
    return hdr(blank(), 'LingQuest Campus', L.sub, blank()) + langSeg + authStrip() + form;
  }
  function vAuthWide(form, langSeg) {
    var X = SHOW[S.lang], ko = S.lang === 'ko';
    var cells = ORDER.map(function (id, i) {
      return '<div class="wc lc">' + miniFlag(i) + '<img src="img/' + id + '.webp?v=2" alt=""><div class="wt"><div class="n">' + bname(id) + '</div><div class="tp">' + B[id].topic + '</div></div></div>';
    }).join('') + '<div class="wc lc pal locked"><img src="img/peace.webp?v=2" alt=""><div class="wt"><div class="n">' + bname('peace') + ' ' + ic('lock', 15) + '</div><div class="tp">' + X.lock + '</div></div></div>';
    var steps = X.steps.map(function (st, i) { return '<li><span>' + (i + 1) + '</span><div><b>' + st[0] + '</b><small>' + st[1] + '</small></div></li>'; }).join('');
    return '<header class="wtop"><div class="wlogo">LINGQUEST CAMPUS<small>' + X.kick + '</small></div><div class="sp"></div>' + langSeg + '</header>' +
      '<div class="wbody"><section class="wpanel wland"><div class="whead"><h1>' + X.h + '</h1><p>' + X.p + '</p></div>' +
      '<div class="wgrid">' + cells + '</div><ol class="sc-steps">' + steps + '</ol></section>' +
      '<aside class="wauth"><div class="wcard">' + form + '</div></aside></div>';
  }

  /* ---------- landing showcase (desktop) + strip (phone) ---------- */
  var SHOW = {
    en: { kick: 'Intro to English Linguistics · Final Review', h: 'Conquer the final<br>on a campus tour!', p: 'Every building on campus holds a mission tied to the exam. Complete the missions one by one, clear 4 different buildings, and push your total past 10,000 to open the Grand Peace Palace!',
      steps: [['Pick a building', 'Each one is a chapter: syntax, morphology, acquisition, and more.'], ['Clear the round', '20 questions. Get 14 or more right.'], ['Take it', 'Beat the holder (or win the tie-break duel) and plant your flag.']],
      lock: 'Clear 4 + 10,000 pts', strip: 'Beat the best score. Take the building.' },
    ko: { kick: '영어학개론 · 기말 복습', h: '캠퍼스 투어로<br>기말고사 정복하기!', p: '캠퍼스 곳곳의 건물마다 시험 범위와 관련된 미션이 기다리고 있습니다. 미션을 하나씩 완료해 서로 다른 4개 건물을 클리어하고, 총점 10,000점을 넘기면 평화의전당이 열립니다!',
      steps: [['건물 고르기', '건물마다 한 단원: 통사론, 형태론, 언어습득 등'], ['라운드 클리어', '20문제 중 14문제 이상 정답'], ['점령', '지금 주인보다 높으면 점령, 같으면 연장전에서 이기면 점령합니다.']],
      lock: '4곳 클리어 + 10,000점', strip: '최고 점수를 깨고 건물을 차지하세요.' }
  };
  function miniFlag(i) {
    return '<svg class="fl" style="animation-delay:' + (i * 1.1) + 's" width="26" height="34" viewBox="-4 -32 48 82" aria-hidden="true">' + flagSvg('currentColor') + '</svg>';
  }
  function vShowcase() {
    var X = SHOW[S.lang];
    var cards = ORDER.map(function (id, i) {
      return '<div class="sc-b">' + miniFlag(i) + '<img src="img/' + id + '.webp?v=2" alt=""><b>' + bname(id) + '</b><small>' + B[id].topic + '</small></div>';
    }).join('');
    var steps = X.steps.map(function (st, i) { return '<li><span>' + (i + 1) + '</span><div><b>' + st[0] + '</b><small>' + st[1] + '</small></div></li>'; }).join('');
    return '<div class="sc-in"><div class="sc-k">' + X.kick + '</div><h1>' + X.h + '</h1><p>' + X.p + '</p>' +
      '<div class="sc-map"><div class="sc-peace"><img src="img/peace.webp?v=2" alt=""><div><b>' + bname('peace') + '</b><small>' + ic('lock', 13) + ' ' + X.lock + '</small></div></div>' +
      '<div class="sc-grid">' + cards + '</div></div><ol class="sc-steps">' + steps + '</ol></div>';
  }
  function authStrip() {
    var one = ORDER.concat('peace').map(function (id, i) { return '<span>' + (id === 'peace' ? '' : miniFlag(i)) + '<img src="img/' + id + '.webp?v=2" alt=""></span>'; }).join('');
    return '<div class="strip"><div class="trk">' + one + one + '</div></div><div class="strip-cap">' + SHOW[S.lang].strip + '</div>';
  }

  function vHome() {
    var st = S.state, L = t(), me = st.me, rr = myRankRow();
    var nClr = Math.min((st.cleared || []).length, st.palaceNeed);
    var bar = Array.apply(null, Array(st.palaceNeed)).map(function (_, i) { return '<i class="' + (i < nClr ? 'me' : '') + '"></i>'; }).join('');
    var hero = '<svg width="290" height="270" viewBox="-150 -140 300 280" style="overflow:visible" class="pop">' +
      sparkle(-96, -70, 1.5) + sparkle(-70, -34, .8) + sparkle(104, 52, 1.6) + sparkle(76, 92, .8) +
      '<g transform="translate(-6 10) scale(1.75)">' + body(me.char, RED, 2.2) + face(true) + '</g>' +
      '<g transform="translate(48 -58)">' + flagSvg(st.held > 0 ? RED : '#fff') + '</g></svg>';
    return hdr('<button class="rb" data-act="lang" aria-label="language">' + (S.lang === 'en' ? '한' : 'EN') + '</button>', 'LingQuest Campus',
      (S.lang === 'en' ? 'Section ' : '') + esc(me.section) + (S.lang === 'ko' ? '분반' : '') + (rr ? ' · ' + L.rank(rr.rank) : ''),
      '<button class="rb" data-act="logout" aria-label="' + L.logout + '">' + ic('out', 20) + '</button>') +
      '<div class="hero">' + hero + '</div>' +
      '<div class="name">@' + esc(me.username) + '</div><div class="lvl">' + L.held(st.held) + (rr ? ' · ' + (S.lang === 'ko' ? '총점 ' + Number(rr.total).toLocaleString('en-US') : Number(rr.total).toLocaleString('en-US') + ' ' + L.pts) : '') + '</div>' +
      palaceProg() +
      '<button class="cta" data-go="campus">✦ ' + L.claimCta + ' ✦</button>' + dock('home');
  }

  function bOf(id) { return S.state.buildings.filter(function (b) { return b.id === id; })[0]; }

  function campusItem(id) {
    var b = bOf(id), L = t(), me = S.state.me.username, mine = b.holder && b.holder.username === me;
    var who = !b.holder ? '<i>' + L.unclaimed + '</i>' : (mine ? char(S.state.me.char, 14, true) + '<i>' + L.youHold + '</i>' : b.duel ? '<i class="duelk">' + L.duelOpen + '</i>' : char(b.holder.char, 14, false) + '<i>@' + esc(b.holder.username) + '</i>');
    var num = mine ? b.holder.score : (b.holder ? b.holder.score : '—');
    var lab = mine ? L.yourBest : (b.holder ? L.toBeat : (b.myBest != null ? L.yourBest + ' ' + b.myBest : L.open));
    return '<button class="it' + (mine ? ' mine' : '') + '" data-bld="' + id + '"><img src="img/' + id + '.webp?v=2" alt=""><div class="t"><b>' + bname(id) + ((S.state.cleared || []).indexOf(id) > -1 ? ' <small class="ck">✓</small>' : '') + '</b><em>' + B[id].topic + '</em><span>' + who + '</span></div>' +
      '<div class="s"><b>' + num + '</b><small>' + lab + '</small></div></button>';
  }
  function vCampus() {
    var L = t(), st = S.state, p = bOf('peace'), me = st.me.username, pm = p.holder && p.holder.username === me;
    var palace;
    if (st.palaceUnlocked) {
      palace = campusItem('peace').replace('class="it', 'class="it final open');
    } else {
      palace = '<button class="it final" data-bld="peace" data-locked="1"><img src="img/peace.webp?v=2" alt=""><div class="t"><b>' + bname('peace') + '</b><em>' + B.peace.topic + '</em><span><i>' +
        (p.holder ? '@' + esc(p.holder.username) + ' · ' + p.holder.score : L.palaceLocked(st.palaceNeed)) + '</i></span></div><div class="s"><b>' + ic('lock', 22) + '</b><small>' + L.holdK(st.palaceNeed) + '</small></div></button>';
    }
    return hdr('<button class="rb" data-go="home" aria-label="' + L.back + '">' + ic('back') + '</button>', 'Campus', (S.lang === 'en' ? 'Section ' : '') + esc(st.me.section) + (S.lang === 'ko' ? '분반' : ''),
      '<button class="rb" data-go="ranking" aria-label="' + L.ranking + '">' + ic('trophy', 20) + '</button>') +
      '<div class="ttl">' + L.pick + '</div><div class="sub2">' + L.pickSub + '</div>' +
      '<div class="list">' + ORDER.map(campusItem).join('') + palace + '</div>' + dock('campus');
  }

  /* ---------- wide screens: 2-row campus + side panel ---------- */
  var WIDE = window.matchMedia ? window.matchMedia('(min-width: 1080px)') : { matches: false };
  function isWide() { return !!WIDE.matches; }
  var WIDE_S = /^(auth|home|campus|building|ranking|quest|result)$/;
  function vCampusWide() {
    var L = t(), st = S.state, me = st.me.username, ko = S.lang === 'ko';
    var sel = S.building && B[S.building] ? S.building : ORDER[0];
    if (sel === 'peace' && !st.palaceUnlocked) sel = ORDER[0];
    var held = ORDER.concat('peace').filter(function (id) { var b = bOf(id); return b.holder && b.holder.username === me; }).length;
    var cleared = st.cleared || [], need = st.palaceNeed;
    function bar(cls) { return '<div class="wbar' + (cls || '') + '">' + Array.apply(null, Array(need)).map(function (_, i) { return '<i class="' + (i < cleared.length ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
    function cell(id) {
      var b = bOf(id), mine = b.holder && b.holder.username === me, isPal = id === 'peace', locked = isPal && !st.palaceUnlocked;
      var who = locked ? L.holdK(need) : !b.holder ? (ko ? '빈 건물 · 첫 점령!' : 'Unclaimed · be first') : mine ? '⚑ ' + L.youHold : b.duel ? '<span class="duelk">' + L.duelOpen + '</span>' : '⚑ @' + esc(b.holder.username);
      var sc = locked ? Math.min(cleared.length, need) + '/' + need : b.holder ? b.holder.score : '—';
      var cls = 'wc' + (isPal ? ' pal' : '') + (locked ? ' locked' : '') + (mine ? ' mine' : '') + (!b.holder && !locked ? ' empty' : '') + (sel === id ? ' sel' : '');
      return '<button class="' + cls + '" data-bld="' + id + '"' + (locked ? ' data-locked="1"' : '') + '><img src="img/' + id + '.webp?v=2" alt=""><div class="wt"><div class="n">' + bname(id) +
        (cleared.indexOf(id) > -1 ? ' <small class="ck">✓</small>' : '') + (locked ? ' ' + ic('lock', 15) : '') + '</div><div class="tp">' + B[id].topic + '</div>' + (isPal ? bar() : '') +
        '<div class="h"><span class="who">' + who + '</span><span class="sc">' + sc + '</span></div></div></button>';
    }
    var b = bOf(sel), mine = b.holder && b.holder.username === me;
    var side = '<div class="wcard wsel"><h3>' + (ko ? '선택한 건물' : 'Selected') + '</h3><img src="img/' + sel + '.webp?v=2" alt="">' +
      '<div class="nm">' + bname(sel) + '</div><div class="tp">' + B[sel].topic + '</div>' +
      '<div class="kv"><span>' + L.holder + '</span><span>' + (b.holder ? (mine ? L.you : '@' + esc(b.holder.username)) : '—') + '</span></div>' +
      '<div class="kv"><span>' + (mine ? L.yourBest : L.toBeat) + '</span><b' + (mine ? ' style="color:' + RED + '"' : '') + '>' + (b.holder ? b.holder.score : '—') + '</b></div>' +
      '<div class="kv"><span>' + L.best + '</span><b class="dim">' + (b.myBest != null ? b.myBest : '—') + '</b></div>' +
      '<p class="wrule">' + L.rules(st.rules) + '</p>' +
      (b.duel ? '<button class="cta red" data-act="duel" data-b="' + sel + '">' + L.duelBtn(st.rules.duelN || 3) + '</button>' : '') +
      '<button class="cta' + (b.duel ? ' line sm' : '') + '" data-act="start">✦ ' + L.go + ' ✦</button></div>';
    var names = cleared.map(function (id) { return bname(id); }).join(' · ');
    side += '<div class="wcard"><h3>' + (ko ? '평화의전당까지' : 'Road to Peace Palace') + '</h3>' + bar(' light') +
      '<div class="kv"><b class="sm">' + L.clearedOf(Math.min(cleared.length, need), need) + '</b><span>' + (names || '—') + '</span></div>' +
      '<div class="kv"><b class="sm">' + L.totalOf() + '</b><span>' + (st.palaceUnlocked ? '✓' : '') + '</span></div></div>';
    var rows = st.ranking.filter(function (r) { return r.section === st.me.section; }).slice(0, 5);
    side += '<div class="wcard"><h3>' + (ko ? esc(st.me.section) + '분반 랭킹' : 'Section ' + esc(st.me.section) + ' ranking') + '</h3>' +
      (rows.length ? rows.map(function (r, i) { var m = r.username === me; return '<div class="wrk' + (m ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span>' + char(r.char, 22, m) + '<span class="u">@' + esc(r.username) + '</span><span class="s">' + r.held + (ko ? '곳' : ' held') + '</span></div>'; }).join('') : '<p class="dim">' + L.none + '</p>') +
      '<button class="wlink" data-go="ranking">' + (ko ? '전체 랭킹 보기 →' : 'Full ranking →') + '</button></div>';
    var top = wTop();
    return top + '<div class="wbody"><section class="wmap"><div class="whead"><h1>' + L.pick + '</h1><p>' + (ko ? '최고 점수보다 높으면 그 건물을 차지하고, 같으면 연장전에 도전합니다. 서로 다른 ' + need + '곳 클리어 + 총점 ' + ptNeed() + '점이면 평화의전당이 열립니다.' : 'Beat the best score to claim a building; a tie opens a duel. Clear ' + need + ' buildings and reach a total of ' + ptNeed() + ' to open the Peace Palace.') + '</p></div>' +
      '<div class="wgrid">' + ORDER.concat('peace').map(cell).join('') + '</div></section><aside class="wside">' + side + '</aside></div>';
  }

  function wTop() {
    var L = t(), st = S.state, me = st.me.username, ko = S.lang === 'ko', need = st.palaceNeed, cleared = st.cleared || [];
    var held = ORDER.concat('peace').filter(function (id) { var b = bOf(id); return b.holder && b.holder.username === me; }).length;
    var nav = [['home', ko ? '홈' : 'Home'], ['campus', ko ? '캠퍼스' : 'Campus'], ['ranking', ko ? '랭킹' : 'Ranking']].map(function (x) {
      var on = S.screen === x[0] || (x[0] === 'campus' && S.screen === 'building');
      return '<button data-go="' + x[0] + '" class="' + (on ? 'on' : '') + '">' + x[1] + '</button>'; }).join('');
    return '<header class="wtop"><div class="wlogo">LINGQUEST CAMPUS<small>' + (ko ? '영어학개론 · 기말 복습' : 'Intro to English Linguistics · Final Review') + '</small></div>' +
      '<nav class="wnav">' + nav + '</nav><div class="sp"></div>' +
      '<button class="wme" data-go="home">' + char(st.me.char, 30, true) + '<span><b>@' + esc(me) + '</b><small>' + (ko ? held + '곳 점령 · ' : held + ' held · ') + L.clearedOf(Math.min(cleared.length, need), need) + '</small></span></button>' +
      '<button class="rb" data-act="lang" aria-label="language">' + (ko ? 'EN' : '한') + '</button>' +
      '<button class="rb" data-act="logout" aria-label="' + L.logout + '">' + ic('out', 20) + '</button></header>';
  }
  function wSecRank(n) {
    var st = S.state, me = st.me.username, ko = S.lang === 'ko', L = t();
    var rows = st.ranking.filter(function (r) { return r.section === st.me.section; }).slice(0, n);
    return '<div class="wcard"><h3>' + (ko ? esc(st.me.section) + '분반 랭킹' : 'Section ' + esc(st.me.section) + ' ranking') + '</h3>' +
      (rows.length ? rows.map(function (r, i) { var m = r.username === me; return '<div class="wrk' + (m ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span>' + char(r.char, 22, m) + '<span class="u">@' + esc(r.username) + '</span><span class="s">' + r.held + (ko ? '곳' : ' held') + '</span></div>'; }).join('') : '<p class="dim">' + L.none + '</p>') +
      '<button class="wlink" data-go="ranking">' + (ko ? '전체 랭킹 보기 →' : 'Full ranking →') + '</button></div>';
  }
  function vHomeWide() {
    var st = S.state, L = t(), me = st.me, ko = S.lang === 'ko', rr = myRankRow(), need = st.palaceNeed, cleared = st.cleared || [];
    var nClr = Math.min(cleared.length, need);
    var bar = Array.apply(null, Array(need)).map(function (_, i) { return '<i class="' + (i < nClr ? 'me' : '') + '"></i>'; }).join('');
    var hero = '<svg width="290" height="270" viewBox="-150 -140 300 280" style="overflow:visible" class="pop">' +
      sparkle(-96, -70, 1.5) + sparkle(-70, -34, .8) + sparkle(104, 52, 1.6) + sparkle(76, 92, .8) +
      '<g transform="translate(-6 10) scale(1.75)">' + body(me.char, RED, 2.2) + face(true) + '</g>' +
      '<g transform="translate(48 -58)">' + flagSvg(st.held > 0 ? RED : '#fff') + '</g></svg>';
    var left = '<section class="wpanel whome"><div class="hero">' + hero + '</div><div class="name">@' + esc(me.username) + '</div>' +
      '<div class="lvl">' + (ko ? esc(me.section) + '분반' : 'Section ' + esc(me.section)) + (rr ? ' · ' + L.rank(rr.rank) : '') + '</div>' +
      '<div class="wstats"><div><b>' + st.held + '</b><small>' + L.heldN + '</small></div><div><b>' + (rr ? Number(rr.total).toLocaleString('en-US') : 0) + '</b><small>' + (ko ? '총점' : 'Total') + '</small></div><div class="r"><b>' + (rr ? '#' + rr.rank : '—') + '</b><small>' + (ko ? '순위' : 'Rank') + '</small></div></div>' +
      palaceProg() +
      '<button class="cta" data-go="campus">✦ ' + L.claimCta + ' ✦</button></section>';
    var tiles = ORDER.concat('peace').map(function (id) {
      var b = bOf(id), mine = b.holder && b.holder.username === me.username, done = cleared.indexOf(id) > -1, locked = id === 'peace' && !st.palaceUnlocked;
      var stt = mine ? '⚑ ' + L.youHold : done ? '✓ ' + (ko ? '클리어' : 'Cleared') : locked ? (ko ? '잠김' : 'Locked') : (ko ? '도전 전' : 'Not yet');
      return '<button class="wtile' + (mine ? ' mine' : '') + (done ? ' done' : '') + (locked ? ' locked' : '') + '" data-bld="' + id + '"' + (locked ? ' data-locked="1"' : '') + '><img src="img/' + id + '.webp?v=2" alt="">' +
        '<div class="wtx"><b>' + bname(id) + '</b><span class="tp">' + B[id].topic + '</span><div class="wrw"><span class="st">' + stt + '</span><span class="bs"><small>' + L.best + '</small> <b>' + (b.myBest != null ? b.myBest : '—') + '</b></span></div></div></button>';
    }).join('');
    var mid = '<section class="wpanel wmine"><div class="whead"><h1>' + (ko ? '나의 캠퍼스' : 'My campus') + '</h1><p>' + (ko ? '건물마다 내 최고 점수와 클리어 여부입니다. 건물을 누르면 캠퍼스에서 바로 선택됩니다.' : 'Your best score and clear status for each building. Tap one to pick it on the campus.') + '</p></div><div class="wtiles">' + tiles + '</div></section>';
    return wTop() + '<div class="wbody whb">' + left + mid + '</div>';
  }
  function vRankingWide() {
    var L = t(), st = S.state, me = st.me.username, f = S.rankFilter, ko = S.lang === 'ko';
    var rows = st.ranking.filter(function (r) { return f === 'all' || r.section === f; });
    var prev = null, rk = 0;
    rows = rows.map(function (r, i) { if (!prev || r.held !== prev.held || r.total !== prev.total) rk = i + 1; prev = r; return Object.assign({}, r, { rank: rk }); });
    var own = {};
    ORDER.concat('peace').forEach(function (id) { var bb = bOf(id); if (bb.holder) (own[bb.holder.username] = own[bb.holder.username] || []).push(id); });
    var maxT = rows.reduce(function (m, r) { return Math.max(m, r.total); }, 0) || 1;
    var secName = function (x) { return ko ? esc(x) + '분반' : 'Section ' + esc(x); };
    var segs = [['all', L.all]].concat(SECTIONS.map(function (x) { return [x, secName(x)]; }))
      .map(function (x) { return '<button data-rf="' + x[0] + '" class="' + (f === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('');
    var crown = '<svg class="crown" width="40" height="28" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 24 L6 6 L14 15 L20 2 L26 15 L34 6 L37 24 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><circle cx="20" cy="2.5" r="2.5" fill="#fff" stroke="' + INK + '" stroke-width="1.6"/></svg>';
    function thumbs(u, n) {
      var ids = own[u] || [];
      if (!ids.length) return '<span class="nob">' + (ko ? '아직 없음' : 'none yet') + '</span>';
      return ids.slice(0, n).map(function (id) { return '<img src="img/' + id + '.webp?v=2" alt="' + bname(id) + '" title="' + bname(id) + '">'; }).join('') + (ids.length > n ? '<i>+' + (ids.length - n) + '</i>' : '');
    }
    var top3 = rows.slice(0, 3);
    var podium = [1, 0, 2].map(function (k) {
      var r = top3[k];
      if (!r) return '<div class="pd p' + (k + 1) + ' emp"><div class="who"><span class="q">?</span></div><div class="blk"><span class="no">' + (k + 1) + '</span></div></div>';
      var m = r.username === me;
      return '<div class="pd p' + (k + 1) + (m ? ' me' : '') + '"><div class="who">' + (k === 0 ? crown : '') + '<span class="ch">' + char(r.char, k === 0 ? 74 : 60, m) + '</span><b>@' + esc(r.username) + '</b><small>' + secName(r.section) + '</small></div>' +
        '<div class="blk"><span class="no">' + r.rank + '</span><div class="hv">' + (ko ? r.held + '곳 점령' : r.held + ' held') + ' · ' + r.total + ' ' + L.pts + '</div><div class="th">' + thumbs(r.username, 4) + '</div></div></div>';
    }).join('');
    var medal = ['🥇', '🥈', '🥉'];
    var list = rows.length ? rows.map(function (r, i) {
      var m = r.username === me;
      return '<div class="rr' + (m ? ' me' : '') + (r.rank <= 3 ? ' top' : '') + '" style="animation-delay:' + Math.min(i, 12) * 40 + 'ms"><span class="n">' + (r.rank <= 3 ? '<em class="m' + r.rank + '">' + r.rank + '</em>' : r.rank) + '</span>' +
        '<span class="u">' + char(r.char, 32, m) + '<span><b>@' + esc(r.username) + (m ? ' <i class="you">' + L.you + '</i>' : '') + '</b><small>' + secName(r.section) + '</small></span></span>' +
        '<span class="bl">' + thumbs(r.username, 5) + '</span>' +
        '<span class="sc"><span class="bar"><i style="width:' + Math.round(r.total / maxT * 100) + '%"></i></span><b>' + r.total + '</b></span>' +
        '<span class="h"><b>' + r.held + '</b><small>' + (ko ? '점령' : 'held') + '</small></span></div>';
    }).join('') : '<p class="empty">' + L.none + '</p>';
    var idx = -1; rows.forEach(function (r, i) { if (r.username === me) idx = i; });
    var mine = idx >= 0 ? rows[idx] : null, above = idx > 0 ? rows[idx - 1] : null, gap;
    if (!mine) gap = ko ? '이 분반 랭킹에는 없습니다.' : 'Not in this list.';
    else if (!above || mine.rank === 1) gap = ko ? '지금 1위입니다. 자리를 지키세요!' : 'You are #1. Hold the line!';
    else if (above.held > mine.held) gap = ko ? '@' + esc(above.username) + '까지 건물 ' + (above.held - mine.held) + '곳 더' : (above.held - mine.held) + ' more building(s) to pass @' + esc(above.username);
    else gap = ko ? '@' + esc(above.username) + '까지 ' + (above.total - mine.total + 1) + '점' : (above.total - mine.total + 1) + ' pts to pass @' + esc(above.username);
    var side = '<div class="wcard wme2"><h3>' + (ko ? '내 순위' : 'My standing') + '</h3><div class="big"><span class="rkno">' + (mine ? '#' + mine.rank : '—') + '</span>' + char(st.me.char, 52, true) + '</div>' +
      '<div class="gap">' + gap + '</div><div class="kv"><span>' + (ko ? '점령' : 'Held') + '</span><b>' + st.held + '</b></div><div class="kv"><span>' + (ko ? '총점' : 'Total') + '</span><b>' + (mine ? mine.total : 0) + '</b></div>' +
      '<button class="cta" data-go="campus">✦ ' + L.claimCta + ' ✦</button></div>';
    side += '<div class="wcard"><h3>' + (ko ? '건물 주인' : 'Building owners') + '</h3><div class="owners">' + ORDER.concat('peace').map(function (id) {
      var bb = bOf(id), h = bb.holder, m = h && h.username === me;
      return '<div class="ow' + (m ? ' me' : '') + '"><img src="img/' + id + '.webp?v=2" alt=""><span class="bn">' + bname(id) + '</span>' + (h ? char(h.char, 20, m) + '<span class="hn">@' + esc(h.username) + '</span><b>' + h.score + '</b>' : '<span class="hn dim">' + (ko ? '빈 건물' : 'unclaimed') + '</span><b class="dim">—</b>') + '</div>';
    }).join('') + '</div></div>';
    return wTop() + '<div class="wbody"><section class="wpanel wrank2"><div class="whead wrow"><div><h1>' + L.ranking + '</h1><p>' + L.rankSub + '</p></div><div class="rtools"><div class="seg rkseg">' + segs + '</div><button class="rb" data-act="refresh" aria-label="refresh">↻</button></div></div>' +
      '<div class="podium">' + podium + '</div><div class="rlist"><div class="rh"><span>#</span><span>' + (ko ? '학생' : 'Student') + '</span><span>' + (ko ? '점령한 건물' : 'Buildings') + '</span><span>' + (ko ? '총점' : 'Total') + '</span><span>' + (ko ? '점령' : 'Held') + '</span></div>' + list + '</div></section><aside class="wside">' + side + '</aside></div>';
  }
  function vQuestWide() {
    var R = S.round, L = t(), ko = S.lang === 'ko', live = liveScore(), id = R.building;
    var dots = R.questions.map(function (q, k) {
      var r = R.responses[k], c = r === undefined ? (k === R.i ? 'cur' : '') : (isRight(q, r) === null ? 'none' : isRight(q, r) ? 'ok' : 'wrong');
      return '<i class="' + c + '" title="' + (k + 1) + '">' + (k + 1) + '</i>'; }).join('');
    var side = R.duel ? '<div class="wcard wsel"><img src="img/' + id + '.webp?v=2" alt=""><div class="nm">' + bname(id) + '</div><div class="tp">' + L.duelMeta(R.questions.length) + '</div>' +
      '<div class="kv"><span>' + L.holder + '</span><span>@' + esc(R.holder.username) + ' · ' + R.holder.score + '</span></div>' +
      '<div class="kv"><span>' + L.correctN + '</span><b>' + live.correct + ' <small class="of">/ ' + R.questions.length + ' ' + L.duelNeed + '</small></b></div></div>' +
      '<div class="wcard"><h3>' + (ko ? '문항' : 'Questions') + '</h3><div class="wqdots">' + dots + '</div></div>' : '<div class="wcard wsel"><img src="img/' + id + '.webp?v=2" alt=""><div class="nm">' + bname(id) + '</div><div class="tp">' + B[id].topic + '</div>' +
      '<div class="kv"><span>' + L.score + '</span><b>' + live.score + '</b></div>' +
      '<div class="kv"><span>' + L.correctN + '</span><b>' + live.correct + ' <small class="of">/ ' + R.minCorrect + (ko ? ' 필요' : ' needed') + '</small></b></div>' +
      '<div class="kv"><span>' + (ko ? '연속 정답' : 'Streak') + '</span><b' + (live.streak >= 2 ? ' style="color:' + RED + '"' : '') + '>' + live.streak + '</b></div></div>' +
      '<div class="wcard"><h3>' + (ko ? '문항' : 'Questions') + '</h3><div class="wqdots">' + dots + '</div><p class="wrule">' + L.rules(S.state.rules) + '</p></div>';
    return '<div class="wbody"><section class="wpanel wquest">' + vQuest() + '</section><aside class="wside">' + side + '</aside></div>';
  }
  function vResultWide() {
    var html = vResult();
    var k = html.indexOf('<div class="hero"');
    return wTop() + '<div class="wbody wres"><section class="wpanel wresult">' + html.slice(k) + '</section><aside class="wside">' + wSecRank(8) + '</aside></div>';
  }

  function vBuilding() {
    var id = S.building, b = bOf(id), L = t(), me = S.state.me.username, mine = b.holder && b.holder.username === me;
    return hdr('<button class="rb" data-go="campus" aria-label="' + L.back + '">' + ic('back') + '</button>', bname(id), B[id].topic, blank()) +
      '<div class="bhero"><img src="img/' + id + '.webp?v=2" alt="" class="pop"></div>' +
      '<div class="facts"><div><b' + (mine ? ' style="color:' + RED + '"' : '') + '>' + (b.holder ? b.holder.score : '—') + '</b><small>' + L.holder + ' · ' + (b.holder ? (mine ? L.you : '@' + esc(b.holder.username)) : '—') + '</small></div>' +
      '<div><b>' + (b.myBest != null ? b.myBest : '—') + '</b><small>' + L.best + '</small></div></div>' +
      '<p class="rules">' + L.claimRule(S.state.rules) + '<br>' + L.rules(S.state.rules) + '</p>' +
      (b.duel ? '<button class="cta red" data-act="duel" data-b="' + id + '">' + L.duelBtn(S.state.rules.duelN || 3) + '</button>' : '') +
      '<button class="cta' + (b.duel ? ' line sm' : '') + '" data-act="start">✦ ' + L.go + ' ✦</button>' + dock('campus');
  }

  /* ---------- quest ---------- */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim();
  }
  /* ---------- tree questions: students BUILD the tree ----------
     A tree is a set of labeled spans over the words (or morphemes): "NP:0-1" = an NP covering words 0..1.
     Students select a run of words, then tap a label. Grading = exact match of the span set. */
  function parseTree(str) {
    var toks = String(str).replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').split(/\s+/).filter(Boolean), i = 0;
    function node() { i++; var n = { label: toks[i++], kids: [] }; while (toks[i] !== ']') { if (toks[i] === '[') n.kids.push(node()); else n.kids.push(toks[i++]); } i++; return n; }
    return node();
  }
  function treeInfo(str) {
    var words = [], spans = [];
    (function walk(n) {
      var s = words.length;
      n.kids.forEach(function (k) { if (typeof k === 'string') words.push(k); else walk(k); });
      spans.push(n.label + ':' + s + '-' + (words.length - 1));
    })(parseTree(str));
    return { words: words, spans: spans };
  }
  function treeAnswer(str) { return treeInfo(str).spans.slice().sort(); }
  var PHRASAL = { S: 1, NP: 2, VP: 2, PP: 3 };
  function chipSets(q) {
    return /^MO/.test(q.id) ? [['N', 'V', 'A'], []] : [['S', 'NP', 'VP', 'PP'], ['Det', 'Adj', 'N', 'V', 'P', 'Pro', 'PN']];
  }
  // build a drawable tree from a list of "Label:s-e" spans (spans may be wrong or overlapping; draw anyway)
  function layoutSpans(words, spanList) {
    var nodes = spanList.map(function (sp, k) {
      var m = /^(.+):(\d+)-(\d+)$/.exec(sp);
      return { label: m[1], s: +m[2], e: +m[3], key: sp, k: k, kids: [] };
    });
    // larger spans above smaller; same span: phrasal labels above lexical ones
    var rank = function (n) { return PHRASAL[n.label] || 9; };
    var ord = nodes.slice().sort(function (a, b) { return (b.e - b.s) - (a.e - a.s) || rank(a) - rank(b); });
    ord.forEach(function (n, i) {
      n.parent = null;
      for (var j = i - 1; j >= 0; j--) { var p = ord[j]; if (p.s <= n.s && p.e >= n.e) { n.parent = p; break; } }
    });
    var acc = 0;
    var leaves = words.map(function (w, i) { var l = { leaf: w, i: i, w: Math.max(46, w.length * 7.5 + 20) }; l.x = acc + l.w / 2; acc += l.w; return l; });
    leaves.forEach(function (l) {
      var best = null;
      ord.forEach(function (n) { if (n.s <= l.i && n.e >= l.i) best = n; });   // deepest container (ord is outer → inner)
      l.parent = best;
    });
    function depth(n) { return n.parent ? depth(n.parent) + 1 : 0; }
    var maxD = 0;
    nodes.forEach(function (n) { n.d = depth(n); maxD = Math.max(maxD, n.d); n.x = (leaves[n.s].x + leaves[n.e].x) / 2; });
    return { nodes: nodes, leaves: leaves, depth: nodes.length ? maxD + 1 : 0, total: acc };
  }
  function treeState(R) {
    var q = R.questions[R.i];
    if (!R.trees) R.trees = {};
    if (!R.trees[R.i]) R.trees[R.i] = { spans: [], a: null, b: null };
    return R.trees[R.i];
  }
  function drawTree(words, spanList, opts) {
    var big = isWide() && S.screen === 'quest', L = layoutSpans(words, spanList), H = big ? 54 : 44;
    var avail = (big ? 860 : Math.min(window.innerWidth || 390, 430)) - 20;
    var sc = Math.min(big ? 1.3 : 1, avail / L.total), width = Math.max(L.total * sc, 260), off = (width - L.total * sc) / 2;
    var X = function (x) { return off + x * sc; }, Y = function (d) { return 18 + d * H; };
    var leafY = Y(Math.max(L.depth, 1)), height = leafY + 22;
    var lines = '';
    L.nodes.forEach(function (n) { if (n.parent) lines += '<line x1="' + X(n.parent.x) + '" y1="' + (Y(n.parent.d) + 12) + '" x2="' + X(n.x) + '" y2="' + (Y(n.d) - 12) + '"/>'; });
    L.leaves.forEach(function (l) { if (l.parent) lines += '<line x1="' + X(l.parent.x) + '" y1="' + (Y(l.parent.d) + 12) + '" x2="' + X(l.x) + '" y2="' + (leafY - 12) + '"/>'; });
    var good = opts.correct || null, mine = opts.mine || null;
    var nodesHtml = L.nodes.map(function (n) {
      var cls = 'node' + (good ? (good.indexOf(n.key) >= 0 ? ' right' : ' wrong') : '') + (mine ? (mine.indexOf(n.key) >= 0 ? '' : ' missing') : '') + (opts.pick === n.key ? ' picked' : '');
      return '<button class="' + cls + '"' + (opts.editable ? ' data-pickspan="' + esc(n.key) + '"' : ' disabled') + ' style="left:' + X(n.x) + 'px;top:' + Y(n.d) + 'px">' + esc(n.label) + '</button>';
    }).join('');
    var T = opts.state, lo = T && T.a != null ? Math.min(T.a, T.b) : -1, hi = T && T.a != null ? Math.max(T.a, T.b) : -2;
    var leavesHtml = L.leaves.map(function (l) {
      var sel = l.i >= lo && l.i <= hi;
      return (opts.editable ? '<button class="leaf btn' + (sel ? ' sel' : '') + '" data-word="' + l.i + '"' : '<span class="leaf"') +
        ' style="left:' + X(l.x) + 'px;top:' + leafY + 'px;font-size:' + Math.round(13 * Math.max(sc, .8)) + 'px">' + esc(l.leaf) + (opts.editable ? '</button>' : '</span>');
    }).join('');
    return '<div class="treewrap"><div class="tree" style="width:' + width + 'px;height:' + height + 'px"><svg width="' + width + '" height="' + height + '">' + lines + '</svg>' + nodesHtml + leavesHtml + '</div></div>';
  }
  function vTree(q, T, done, userSpans) {
    var info = treeInfo(q.tree), L = t();
    if (done) {
      var correct = treeAnswer(q.tree), mine = Array.isArray(userSpans) ? userSpans : [];
      var ok = JSON.stringify(mine.slice().sort()) === JSON.stringify(correct);
      return '<p class="treecap">' + L.treeYours + '</p>' + drawTree(info.words, mine, { correct: correct }) +
        (ok ? '' : '<p class="treecap">' + L.treeCorrect + '</p>' + drawTree(info.words, info.spans, { mine: mine }));
    }
    var sets = chipSets(q), hasSel = T.a != null;
    var chip = function (l) { return '<button class="chip" data-lab="' + l + '">' + l + '</button>'; };
    var lo = Math.min(T.a, T.b), hi = Math.max(T.a, T.b), status;
    if (T.pick) {
      var lab = T.pick.split(':')[0], r = T.pick.split(':')[1].split('-');
      status = '<span>' + L.treePicked(lab, info.words.slice(+r[0], +r[1] + 1).join(' ')) + '</span><button class="tbtn del" data-act="treedel">' + L.treeDelete + '</button><button class="tbtn" data-act="treeclear">' + L.treeCancel + '</button>';
    } else if (hasSel) {
      status = '<span>' + L.treeChosen(info.words.slice(lo, hi + 1).join(' ')) + '</span><button class="tbtn" data-act="treeclear">' + L.treeCancel + '</button>';
    } else status = '<span>' + L.treeStep1 + '</span>';
    return '<button class="demo" data-act="treedemo">' + L.treeDemo + '</button>' +
      '<div class="tstatus' + (hasSel || T.pick ? ' on' : '') + '">' + status + '</div>' +
      drawTree(info.words, T.spans, { editable: true, state: T, pick: T.pick }) +
      '<div class="chips">' + sets[0].map(chip).join('') + '</div>' +
      (sets[1].length ? '<div class="chips small">' + sets[1].map(chip).join('') + '</div>' : '') +
      '<p class="ttip">' + L.treeTip + '</p>' +
      (T.spans.length ? '<div class="tools"><button class="tbtn" data-act="treeundo">' + L.treeUndo + '</button><button class="tbtn" data-act="treereset">' + L.treeReset + '</button></div>' : '');
  }

  function isRight(q, r) {
    if (r == null || r === '') return null;
    if (q.type === 'TREE') return Array.isArray(r) && JSON.stringify(r.slice().sort()) === JSON.stringify(treeAnswer(q.tree));
    return q.type === 'MC' ? String(r).toUpperCase() === String(q.answer).toUpperCase() : q.accepted.map(norm).indexOf(norm(r)) >= 0;
  }
  function liveScore() {
    var R = S.round, P = R.points, sc = 0, streak = 0, correct = 0;
    R.responses.forEach(function (r, i) {
      if (r === undefined) return;
      var ok = isRight(R.questions[i], r);
      if (ok === null) { sc += P.SKIP; streak = 0; }
      else if (ok) { streak++; correct++; sc += (R.questions[i].type === 'MC' ? P.MC : P.SA) + (streak >= P.STREAK_FROM ? P.STREAK : 0); }
      else streak = 0;
    });
    return { score: Math.max(0, sc), streak: streak, correct: correct };
  }
  function vQuest() {
    var R = S.round, L = t(), i = R.i, q = R.questions[i], n = R.questions.length, done = R.responses[i] !== undefined;
    var live = liveScore(), pct = Math.round(((i + (done ? 1 : 0)) / n) * 100);
    var html = '<div class="qh"><button class="rb" data-act="quit" aria-label="quit">' + ic('x', 20) + '</button><div class="qbar"><i style="width:' + pct + '%"></i></div><span class="qn">' + (i + 1) + '/' + n + '</span></div>' +
      (R.duel ? '<div class="qmeta duelm"><span>' + L.duelMeta(n) + '</span><span class="pts">' + L.duelVs(esc(R.holder.username), R.holder.score) + '</span></div>' :
      '<div class="qmeta"><span>' + (q.type === 'MC' ? 'MC +' + R.points.MC : (q.type === 'TREE' ? 'TREE +' : 'SA +') + R.points.SA) + '</span><span class="pts">' + live.correct + '/' + R.minCorrect + ' ✓ · ' + live.score + ' ' + L.pts +
      (live.streak >= 2 ? ' · <span class="streak">' + L.streak(live.streak) + '</span>' : '') + '</span></div>') +
      '<div class="qq">' + fmtQ(q.q) + '</div>';
    var r = R.responses[i], ok = done ? isRight(q, r) : null;
    if (q.type === 'MC') {
      html += '<div class="opts">' + q.options.map(function (o, k) {
        var Lt = 'ABCD'[k], cls = '';
        if (done) cls = Lt === q.answer ? 'right' : (Lt === r ? 'wrong' : 'dim');
        return '<button class="opt ' + cls + '" data-opt="' + Lt + '"' + (done ? ' disabled style="opacity:' + (cls === 'dim' ? '.4' : '1') + '"' : '') + '><span class="L">' + Lt + '</span><span>' + fmt(o) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'TREE') {
      html += vTree(q, done ? null : treeState(R), done, r);
    } else {
      html += '<form id="saf" class="sa"><input id="sa" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(done ? (r || '') : (R.draft || '')) + '"' + (done ? ' disabled' : '') + ' aria-label="answer"><small>' + L.typeAnswer + '</small></form>';
    }
    if (done) {
      var v = ok === null ? L.skipped : (ok ? L.correct : L.wrong);
      html += '<div class="fb' + (ok ? '' : ' no') + '"><div class="v">' + v + '</div>' +
        (ok || q.type === 'TREE' ? '' : '<div class="a">' + L.answer + esc(q.type === 'MC' ? q.answer + '. ' + q.options['ABCD'.indexOf(q.answer)] : q.answer) + '</div>') +
        (q.type === 'TREE' && ok === false ? '<div class="a">' + L.treeWrong + '</div>' : '') +
        (q.explanation ? '<div class="x">' + fmt(q.explanation) + '</div>' : '') + '</div>' +
        '<div class="qactions"><button class="cta" data-act="next">' + (i + 1 < n && !(R.duel && !ok) ? L.next + ' →' : '✦ ' + L.finish + ' ✦') + '</button></div>';
    } else {
      html += '<div class="qactions">' + (R.duel ? '' : '<button class="skip" data-act="skip">' + L.skip + '</button>') +
        (q.type === 'SA' ? '<button class="cta" data-act="sa">' + L.submit + '</button>' : '') +
        (q.type === 'TREE' ? '<button class="cta" data-act="tree"' + (treeState(R).spans.length ? '' : ' disabled') + '>' + L.submit + '</button>' : '') + '</div>';
    }
    return html;
  }
  function answer(val) {
    var R = S.round; if (R.responses[R.i] !== undefined) return;
    R.responses[R.i] = val; R.draft = ''; render();
    var fb = app.querySelector('.fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function vResult() {
    var r = S.result, L = t(), st = S.state, rr = myRankRow();
    var tag, title, sub = '';
    if (r.duel) {
      if (r.won) { tag = '<span class="tag pop">' + L.duelWon + '</span>'; title = L.duelWonT; sub = '@' + esc(r.prevHolder.username) + ' → ' + L.you; }
      else if (r.void) { tag = '<span class="tag k">' + L.duelVoid + '</span>'; title = L.duelVoidT; }
      else { tag = '<span class="tag">' + L.duelLost + '</span>'; title = L.duelLostT(esc(r.prevHolder.username)); sub = L.duelLostSub; }
    }
    else if (r.duelOpen) { tag = '<span class="tag pop">' + L.duelTie + '</span>'; title = L.duelBtn(r.duelN || 3).replace('⚔ ', ''); }
    else if (r.claimed) { tag = '<span class="tag pop">' + L.claimed + '</span>'; title = L.claimedT; sub = r.prevHolder ? '@' + esc(r.prevHolder.username) + ' ' + r.prevHolder.score + ' → ' + L.you + ' ' + r.score : ''; }
    else if (r.defended) { tag = '<span class="tag k">' + L.defended + '</span>'; title = L.defendedT; }
    else if (r.partial) { tag = '<span class="tag k">' + L.quitTag + '</span>'; title = L.quitT; sub = L.quitSub(r.answered, r.total, r.minCorrect); }
    else if (r.cleared === false) { tag = '<span class="tag">' + L.failed + '</span>'; title = L.failT(r.minCorrect); }
    else { tag = '<span class="tag k">' + (r.newBest ? L.newBest : L.notYet) + '</span>'; title = r.toBeat != null ? L.notYetT(r.toBeat) : L.firstT; }
    var mine = r.claimed || r.defended || (r.duel && r.won);
    var hero = '<svg width="300" height="230" viewBox="-160 -120 320 240" style="overflow:visible">' + sparkle(-118, -66, 1.5) + sparkle(-92, -28, .8) + sparkle(120, 30, 1.6) + sparkle(96, 70, .8) +
      '<image href="img/' + r.building + '.webp?v=2" x="-110" y="-40" width="220" height="128"/>' +
      (mine ? '<g transform="translate(0 -32) scale(1.2)" class="pop">' + '<path d="M0 0 V-66" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M2 -66 H44 L35 -55 L44 -44 H2 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/></g>' : '') +
      '<g transform="translate(108 84) scale(.62)">' + body(st.me.char, RED, 3.6) + face(true) + '</g></svg>';
    var dots = '<div class="dots">' + r.detail.map(function (d) { return '<i class="' + d + '"></i>'; }).join('') + '</div>';
    return hdr('<button class="rb" data-go="campus" aria-label="' + L.back + '">' + ic('back') + '</button>', bname(r.building), B[r.building].topic,
      '<button class="rb" data-go="ranking" aria-label="' + L.ranking + '">' + ic('trophy', 20) + '</button>') +
      '<div class="hero" style="height:240px">' + hero + '</div>' +
      '<div class="center">' + tag + '</div>' +
      '<div class="name rt">' + title + '</div>' + (sub ? '<div class="lvl">' + sub + '</div>' : '') + dots +
      '<div class="mini"><div><b>' + (r.duel ? '⚔' : r.score) + '</b><small>' + (r.duel ? (S.lang === 'ko' ? '연장전' : 'Duel') : L.score) + '</small></div><div><b>' + r.correct + '/' + r.total + '</b><small>' + L.correctN + '</small></div><div class="r"><b>' + st.held + '</b><small>' + L.heldN + (rr ? ' · #' + rr.rank : '') + '</small></div></div>' +
      (r.duelOpen ? '<button class="cta red" data-act="duel" data-b="' + r.building + '">' + L.duelBtn(r.duelN || 3) + '</button>' : '') +
      (r.palaceJustUnlocked ? '<button class="cta red" data-bld="peace">' + L.palaceOpen + '</button>' : '') +
      '<button class="cta' + (r.palaceJustUnlocked || r.duelOpen ? ' line sm' : '') + '" data-act="again">' + L.again + '</button>' +
      '<button class="cta line sm" data-go="campus">' + L.toCampus + '</button>';
  }

  function vRanking() {
    var L = t(), st = S.state, me = st.me.username, f = S.rankFilter;
    var rows = st.ranking.filter(function (r) { return f === 'all' || r.section === f; });
    // within a section tab, rank among that section only (ties share a rank)
    var prev = null, rk = 0;
    rows = rows.map(function (r, i) {
      if (!prev || r.held !== prev.held || r.total !== prev.total) rk = i + 1;
      prev = r; return Object.assign({}, r, { rank: rk });
    });
    var segs = [['all', L.all]].concat(SECTIONS.map(function (s) { return [s, s]; }))
      .map(function (x) { return '<button data-rf="' + x[0] + '" class="' + (f === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('');
    var list = rows.length ? rows.map(function (r) {
      var isMe = r.username === me;
      return '<div class="row' + (isMe ? ' me' : '') + '"><span class="n">' + r.rank + '</span>' + char(r.char, 30, isMe) +
        '<div class="u"><b>@' + esc(r.username) + (isMe ? ' · ' + L.you : '') + '</b><span>' + (S.lang === 'en' ? 'Section ' + esc(r.section) : esc(r.section) + '분반') + ' · ' + r.total + ' ' + L.pts + '</span></div>' +
        '<div class="h"><b>' + r.held + '</b><small>' + (S.lang === 'en' ? 'HELD' : '점령') + '</small></div></div>';
    }).join('') : '<p class="empty">' + L.none + '</p>';
    return hdr('<button class="rb" data-go="home" aria-label="' + L.back + '">' + ic('back') + '</button>', L.ranking, 'LingQuest Campus', '<button class="rb" data-act="refresh" aria-label="refresh">↻</button>') +
      '<div class="ttl">' + L.ranking + '</div><div class="sub2">' + L.rankSub + '</div>' +
      '<div class="seg rkseg">' + segs + '</div><div class="rk">' + list + '</div>' + dock('ranking');
  }

  /* ---------- render & events ---------- */
  function render() {
    document.documentElement.lang = S.lang;
    var s = S.screen, L = t(), html;
    if (s === 'boot') html = loader(L.loading);
    else if (s === 'auth') html = vAuth();
    else if (WIDE_S.test(s) && isWide()) html = s === 'home' ? vHomeWide() : s === 'ranking' ? vRankingWide() : s === 'quest' ? vQuestWide() : s === 'result' ? vResultWide() : vCampusWide();
    else if (s === 'home') html = vHome();
    else if (s === 'campus') html = vCampus();
    else if (s === 'building') html = vBuilding();
    else if (s === 'quest') html = vQuest();
    else if (s === 'saving') html = loader(L.saving);
    else if (s === 'result') html = vResult();
    else if (s === 'ranking') html = vRanking();
    var wide = WIDE_S.test(s) && isWide();
    app.className = 'app' + (wide ? ' wide' : '') + (/^(auth|quest|saving|boot|result)$/.test(s) || wide ? ' nodock' : '');
    document.body.classList.toggle('wide', wide);
    app.innerHTML = html;
    document.body.classList.toggle('landing', s === 'auth' && !wide);
    var sc = document.getElementById('showcase'); if (sc) sc.innerHTML = s === 'auth' && !wide ? vShowcase() : '';
    if (s === 'quest') { var inp = document.getElementById('sa'); if (inp && !inp.disabled) inp.focus({ preventScroll: true }); }
  }

  // Last good state is kept on the device so the next visit can draw instantly while fresh data loads.
  function setState(st) { S.state = st; try { sset('lq_state', JSON.stringify(st)); } catch (e) { } }
  function refresh(next) {
    return api('state').then(function (d) { setState(d); if (next) setScreen(next); else if (S.screen !== 'quest' && S.screen !== 'saving') render(); })
      .catch(function (e) { toast(errText(e)); if (!S.token) setScreen('auth'); });
  }
  function logout(silent) {
    S.token = null; S.state = null; sset('lq_token', null); sset('lq_state', null); S.auth.mode = 'login'; S.auth.err = '';
    if (silent !== true) toast(t().logout);
    setScreen('auth');
  }
  function confirmBox(msg, yes, no, onYes) {
    var m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = '<div class="card"><p>' + esc(msg) + '</p><button class="cta red" data-y="1">' + esc(yes) + '</button><button class="cta line sm" data-n="1">' + esc(no) + '</button></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-y]')) { m.remove(); onYes(); }
      else if (e.target.closest('[data-n]') || e.target === m) m.remove();
    });
  }
  function startRound(id, duel) {
    setScreen('boot');
    api('start', duel ? { building: id, duel: true } : { building: id }).then(function (d) {
      S.round = { roundId: d.roundId, building: d.building, questions: d.questions, points: d.points, minCorrect: d.minCorrect, responses: [], i: 0, draft: '', duel: !!d.duel, holder: d.holder || null };
      setScreen('quest');
    }).catch(function (e) { toast(errText(e)); setScreen('campus'); });
  }
  // partial = quitting early: only the questions actually answered (or skipped) are sent
  function roundPayload(R, partial) {
    var responses = [];
    R.questions.forEach(function (q, i) {
      if (R.responses[i] !== undefined) responses.push({ id: q.id, answer: R.responses[i] });
      else if (!partial) responses.push({ id: q.id, answer: null });
    });
    return { roundId: R.roundId, responses: responses, partial: !!partial };
  }
  function answeredCount(R) { return R.responses.filter(function (x) { return x !== undefined; }).length; }
  function finishRound(partial) {
    var R = S.round;
    setScreen('saving');
    api('submit', roundPayload(R, partial)).then(function (d) {
      setState(d.state); S.round = null;
      if (d.result) { S.result = d.result; setScreen('result'); } else setScreen('campus');
    }).catch(function (e) { toast(errText(e)); S.round = null; refresh('campus'); });
  }

  if (WIDE.addEventListener) WIDE.addEventListener('change', function () { if (S.state && /^(campus|building)$/.test(S.screen)) render(); });
  app.addEventListener('click', function (e) {
    var el = e.target.closest('button'); if (!el) return;
    var d = el.dataset;
    if (d.lang) { S.lang = d.lang; sset('lq_lang', S.lang); render(); return; }
    if (d.char) { S.auth.char = d.char; render(); return; }
    if (d.sec) { S.auth.section = d.sec; render(); return; }
    if (d.mode) { S.auth.mode = d.mode; S.auth.err = ''; render(); return; }
    if (d.rf) { S.rankFilter = d.rf; render(); return; }
    if (d.go) { setScreen(d.go); return; }
    if (d.bld) {
      if (d.locked) { toast(t().palaceLocked(S.state.palaceNeed)); return; }
      S.building = d.bld;
      if (isWide()) { S.screen = 'campus'; render(); return; }
      setScreen('building'); return;
    }
    if (d.opt) { answer(d.opt); return; }
    if (d.word !== undefined) {   // tap = select one word; tap another = extend to a range; tap inside a range = start over there
      var Tw = treeState(S.round), w = +d.word; Tw.pick = null;
      if (Tw.a == null) { Tw.a = Tw.b = w; }
      else if (Tw.a === Tw.b && Tw.a === w) { Tw.a = Tw.b = null; }
      else if (Tw.a === Tw.b) { Tw.b = w; }
      else { Tw.a = Tw.b = w; }
      render(); return;
    }
    if (d.lab !== undefined) {
      var Tl = treeState(S.round);
      if (Tl.a == null) { toast(t().treeSelectFirst); return; }
      var key = d.lab + ':' + Math.min(Tl.a, Tl.b) + '-' + Math.max(Tl.a, Tl.b);
      if (Tl.spans.indexOf(key) < 0) Tl.spans.push(key); else toast(t().treeDup);
      Tl.a = Tl.b = null; Tl.pick = null; render(); return;
    }
    if (d.pickspan !== undefined) { var Tp = treeState(S.round); Tp.pick = Tp.pick === d.pickspan ? null : d.pickspan; Tp.a = Tp.b = null; render(); return; }
    var act = d.act;
    if (act === 'lang') { S.lang = S.lang === 'en' ? 'ko' : 'en'; sset('lq_lang', S.lang); render(); }
    else if (act === 'logout') logout();
    else if (act === 'refresh') refresh();
    else if (act === 'start') startRound(S.building);
    else if (act === 'duel') startRound(d.b || S.building, true);
    else if (act === 'again') startRound(S.result.building);
    else if (act === 'skip') answer(null);
    else if (act === 'tree') { var T2 = treeState(S.round); if (T2.spans.length) answer(T2.spans.slice()); }
    else if (act === 'treereset') { var T3 = treeState(S.round); T3.spans = []; T3.a = T3.b = null; T3.pick = null; render(); }
    else if (act === 'treedemo') {
      var dq = S.round.questions[S.round.i], m = document.createElement('div');
      m.className = 'modal demo-modal';
      m.innerHTML = '<div class="card"><p class="demo-cap">' + t().treeDemoCap + '</p><video src="img/' + (/^MO/.test(dq.id) ? 'tree-demo-morph' : 'tree-demo-syntax') + '.mp4?v=2" autoplay loop muted playsinline></video><button class="cta line sm" data-n="1">' + t().treeDemoClose + '</button></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-n]')) m.remove(); });
    }
    else if (act === 'treeundo') { var T4 = treeState(S.round); T4.spans.pop(); T4.pick = null; render(); }
    else if (act === 'treedel') { var T5 = treeState(S.round); T5.spans = T5.spans.filter(function (x) { return x !== T5.pick; }); T5.pick = null; render(); }
    else if (act === 'treeclear') { var T6 = treeState(S.round); T6.a = T6.b = null; T6.pick = null; render(); }
    else if (act === 'sa') { var v = document.getElementById('sa').value.trim(); if (v) answer(v); else document.getElementById('sa').focus(); }
    else if (act === 'next') {
      var Rn = S.round, lost = Rn.duel && isRight(Rn.questions[Rn.i], Rn.responses[Rn.i]) !== true;   // duel: one miss ends it
      if (!lost && Rn.i + 1 < Rn.questions.length) { Rn.i++; render(); window.scrollTo(0, 0); } else finishRound(); }
    else if (act === 'quit') {
      if (answeredCount(S.round)) confirmBox(t().quit, t().quitYes, t().quitNo, function () { finishRound(true); });
      else confirmBox(t().quitNone, t().quitNoneYes, t().quitNo, function () { S.round = null; setScreen('campus'); });
    }
  });
  // swipe across words to select a range (touch or mouse); a plain tap falls through to the click handler
  var swipe = null, swallowClick = false;
  app.addEventListener('pointerdown', function (e) {
    var w = e.target.closest('[data-word]'); if (!w || S.screen !== 'quest') return;
    swipe = { start: +w.dataset.word, end: +w.dataset.word, moved: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!swipe) return;
    var el = document.elementFromPoint(e.clientX, e.clientY), w = el && el.closest('[data-word]');
    if (!w) return;
    var k = +w.dataset.word;
    if (k !== swipe.end) { swipe.end = k; swipe.moved = true; }
    if (swipe.moved) {
      var lo = Math.min(swipe.start, swipe.end), hi = Math.max(swipe.start, swipe.end);
      app.querySelectorAll('[data-word]').forEach(function (b) { var i = +b.dataset.word; b.classList.toggle('sel', i >= lo && i <= hi); });
      e.preventDefault();
    }
  }, { passive: false });
  window.addEventListener('pointerup', function () {
    if (!swipe) return;
    var sw = swipe; swipe = null;
    if (!sw.moved) return;
    var T = treeState(S.round); T.a = sw.start; T.b = sw.end; T.pick = null;
    swallowClick = true; setTimeout(function () { swallowClick = false; }, 50);
    render();
  });
  app.addEventListener('click', function (e) { if (swallowClick && e.target.closest('[data-word]')) { e.stopImmediatePropagation(); swallowClick = false; } }, true);
  app.addEventListener('input', function (e) { if (e.target.id === 'sa' && S.round) S.round.draft = e.target.value; });
  app.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id === 'saf') { var v = document.getElementById('sa').value.trim(); if (v) answer(v); return; }
    if (e.target.id !== 'authf') return;
    var u = document.getElementById('u').value.trim().toLowerCase(), p = document.getElementById('p').value;
    var btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
    var a = S.auth, call = a.mode === 'signup'
      ? api('register', { username: u, password: p, section: a.section, char: a.char, lang: S.lang })
      : api('login', { username: u, password: p });
    call.then(function (d) {
      S.token = d.token; sset('lq_token', d.token);
      if (a.mode === 'login' && d.me.lang && !sget('lq_lang')) S.lang = d.me.lang;
      a.err = '';
      if (d.state) { setState(d.state); setScreen('home'); return; }
      return refresh('home');
    }).catch(function (err) {
      a.err = errText(err); btn.disabled = false;
      var el = document.getElementById('err'); if (el) el.textContent = a.err;
    });
  });
  // Enter on the last SA question's "Next" etc. Keyboard shortcuts for MC: 1-4 / A-D, Enter for next
  document.addEventListener('keydown', function (e) {
    if (S.screen !== 'quest' || document.querySelector('.modal')) return;
    var R = S.round, q = R.questions[R.i], done = R.responses[R.i] !== undefined;
    if (done && e.key === 'Enter') { e.preventDefault(); var nx = app.querySelector('[data-act=next]'); if (nx) nx.click(); return; }
    if (!done && q.type === 'MC') {
      var k = e.key.toUpperCase(), idx = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'ABCD'.indexOf(k);
      if (idx >= 0 && k.length === 1) answer('ABCD'[idx]);
    }
  });
  window.addEventListener('beforeunload', function (e) { if (S.screen === 'quest') { e.preventDefault(); e.returnValue = ''; } });
  // closing the tab or leaving the page mid-round still saves what was answered
  window.addEventListener('pagehide', function () {
    var R = S.round;
    if (S.screen !== 'quest' || !R || !answeredCount(R) || !navigator.sendBeacon) return;
    var body = Object.assign({ action: 'submit', token: S.token }, roundPayload(R, true));
    try { navigator.sendBeacon(CFG.API_URL, new Blob([JSON.stringify(body)], { type: 'text/plain' })); } catch (e) { }
    S.round = null;
  });

  /* ---------- boot ---------- */
  render();
  var cached = null;
  if (S.token) { try { cached = JSON.parse(sget('lq_state') || 'null'); } catch (e) { cached = null; } }
  if (S.token && cached && cached.me) { S.state = cached; setScreen('home'); refresh(); }   // instant draw, then update
  else if (S.token) refresh('home'); else setScreen('auth');
})();
