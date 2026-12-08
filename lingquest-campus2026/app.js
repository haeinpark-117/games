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
      heldOf: function (n) { return n + ' / 7 held'; }, opens: function (k) { return k + ' at once opens Peace Palace'; },
      claimCta: 'Claim a building', pick: 'Pick a building.', pickSub: 'Beat the score to claim it. Yours have a red outline.',
      youHold: 'You hold it', toBeat: 'To beat', yourBest: 'Your best', open: 'Open', unclaimed: 'Unclaimed · be the first',
      palaceLocked: function (k) { return 'Hold ' + k + ' buildings at once to enter'; }, holdK: function (k) { return 'Hold ' + k; },
      holder: 'Holder', best: 'Your best', go: 'Start quest', back: 'Back',
      rules: function (R) { return 'Quit any time: your score so far still counts toward the ranking. <b>' + (R.round.MC + R.round.SA) + ' questions</b>: ' + R.round.MC + ' multiple choice (+' + R.points.MC + ') and ' + R.round.SA + ' short answer (+' + R.points.SA + '). From the <b>3rd correct answer in a row</b>, each correct answer adds +' + R.points.STREAK + '. Skip: ' + R.points.SKIP + '.'; },
      claimRule: function (R) { return 'To clear a round, get <b>at least ' + R.minCorrect + ' correct</b>. A cleared round with a score <b>higher</b> than the current holder claims the building.'; },
      quit: 'Quit now? Your score so far will be saved and counted in the ranking. (A quit round cannot claim a building.)', quitYes: 'Save and quit', quitNo: 'Keep playing', quitNone: 'Quit this round? You have not answered anything yet.', quitNoneYes: 'Quit', quitT: 'Score saved.', quitTag: 'QUIT · SAVED', quitSub: function (a, n, k) { return a + ' of ' + n + ' answered. Claiming needs ' + k + ' correct in a full round.'; },
      typeAnswer: 'Type your answer · case does not matter', treeHint: 'Drag a label onto each box, or tap a label and then a box. Tap a filled box to clear it.', treeWrong: 'Red boxes show the correct label underneath.', submit: 'Submit', next: 'Next', finish: 'See result', skip: 'Skip −20',
      correct: 'Correct', wrong: 'Not quite', skipped: 'Skipped', answer: 'Answer: ',
      claimed: 'CLAIMED', claimedT: "It's yours now!", defended: 'STILL YOURS', defendedT: 'You kept your building.',
      newBest: 'NEW BEST', notYet: 'NOT YET', notYetT: function (s) { return 'Score above ' + s + ' to claim it.'; },
      firstT: 'Clear the round to claim it.', failT: function (k) { return 'Get at least ' + k + ' correct to clear.'; }, failed: 'NOT CLEARED', score: 'Score', correctN: 'Correct', heldN: 'Held',
      palaceOpen: '✦ Peace Palace unlocked ✦', again: 'Play again', toCampus: 'Back to campus',
      ranking: 'Ranking', rankSub: 'Most buildings held first; ties broken by your summed best scores.', all: 'All',
      bld: 'bldg', pts: 'pts', you: 'you', none: 'No players yet.', logout: 'Log out', lang: '한국어',
      loading: 'LOADING', saving: 'SAVING', streak: function (n) { return 'Streak ×' + n; },
      errors: { BAD_USERNAME: 'Use 3–16 letters, numbers, _ or .', BAD_PASSWORD: 'Password must be at least 4 characters.', BAD_SECTION: 'Choose your section.',
        USERNAME_TAKEN: 'That username is taken.', WRONG_PASSWORD: 'Wrong password.', NO_SUCH_USER: 'No player with that username.',
        AUTH: 'Please log in again.', ROUND_EXPIRED: 'This round expired. Start a new one.', PALACE_LOCKED: 'Peace Palace is still locked.',
        NETWORK: 'Connection problem. Try again.', SERVER_ERROR: 'Server error. Try again.', NOT_CONFIGURED: 'The game server is not set up yet.' }
    },
    ko: {
      sub: '기말 복습', create: '플레이어를 만드세요.', welcome: '다시 오셨네요.',
      username: '아이디 · 랭킹에 표시됩니다', usernameHint: '영문 소문자·숫자·_·. 3–16자', password: '비밀번호', pwHint: '4자 이상. 중요한 비밀번호는 쓰지 마세요.',
      section: '분반', start: '시작하기', login: '로그인', haveAcc: '이미 플레이어가 있나요?', noAcc: '처음인가요?', signup: '플레이어 만들기',
      held: function (n) { return '점령 건물 ' + n + '개'; }, rank: function (r) { return r + '위'; },
      heldOf: function (n) { return '7개 중 ' + n + '개 점령'; }, opens: function (k) { return '동시에 ' + k + '개 → 평화의전당'; },
      claimCta: '건물 점령하러 가기', pick: '건물을 고르세요.', pickSub: '현재 점수보다 높으면 점령합니다. 내 건물은 빨간 테두리로 표시됩니다.',
      youHold: '내가 점령 중', toBeat: '넘을 점수', yourBest: '내 최고', open: '도전', unclaimed: '빈 건물 · 첫 점령자가 되세요',
      palaceLocked: function (k) { return '건물 ' + k + '개를 동시에 점령하면 열립니다'; }, holdK: function (k) { return k + '개 점령'; },
      holder: '점령자', best: '내 최고', go: '퀘스트 시작', back: '뒤로',
      rules: function (R) { return '중간에 그만둬도 그때까지의 점수는 랭킹에 반영됩니다. <b>' + (R.round.MC + R.round.SA) + '문제</b>: 객관식 ' + R.round.MC + '개(+' + R.points.MC + '), 단답형 ' + R.round.SA + '개(+' + R.points.SA + '). <b>3연속 정답부터</b> 정답마다 +' + R.points.STREAK + '. 건너뛰기 ' + R.points.SKIP + '.'; },
      claimRule: function (R) { return '<b>' + R.minCorrect + '문제 이상 맞혀야</b> 클리어입니다. 클리어한 판의 점수가 현재 점령자보다 <b>높으면</b> 건물을 점령합니다.'; },
      quit: '지금 그만둘까요? 지금까지의 점수는 저장되어 랭킹에 반영됩니다. (중도 종료한 판으로는 건물을 점령할 수 없습니다.)', quitYes: '저장하고 그만두기', quitNo: '계속하기', quitNone: '이번 판을 그만둘까요? 아직 푼 문제가 없습니다.', quitNoneYes: '그만두기', quitT: '점수를 저장했습니다.', quitTag: '중도 종료 · 저장됨', quitSub: function (a, n, k) { return n + '문제 중 ' + a + '문제 풀이. 점령하려면 끝까지 풀어 ' + k + '문제 이상 맞혀야 합니다.'; },
      typeAnswer: '답을 입력하세요 · 대소문자 무관', treeHint: '라벨을 빈칸으로 끌어다 놓거나, 라벨을 누른 뒤 빈칸을 누르세요. 채운 칸을 누르면 비워집니다.', treeWrong: '빨간 칸 아래에 정답 라벨이 표시됩니다.', submit: '제출', next: '다음', finish: '결과 보기', skip: '건너뛰기 −20',
      correct: '정답', wrong: '오답', skipped: '건너뜀', answer: '정답: ',
      claimed: 'CLAIMED', claimedT: '점령 성공!', defended: '수성 성공', defendedT: '건물을 지켰습니다.',
      newBest: '최고 기록', notYet: '점령 실패', notYetT: function (s) { return s + '점보다 높아야 점령합니다.'; },
      firstT: '클리어하면 점령합니다.', failT: function (k) { return k + '문제 이상 맞혀야 클리어입니다.'; }, failed: '클리어 실패', score: '점수', correctN: '정답', heldN: '점령',
      palaceOpen: '✦ 평화의전당이 열렸습니다 ✦', again: '다시 도전', toCampus: '캠퍼스로',
      ranking: '랭킹', rankSub: '점령 건물 수가 많은 순, 같으면 건물별 최고 점수 합계 순입니다.', all: '전체',
      bld: '개', pts: '점', you: '나', none: '아직 플레이어가 없습니다.', logout: '로그아웃', lang: 'English',
      loading: '불러오는 중', saving: '저장 중', streak: function (n) { return n + '연속'; },
      errors: { BAD_USERNAME: '영문 소문자·숫자·_·. 3–16자로 입력하세요.', BAD_PASSWORD: '비밀번호는 4자 이상이어야 합니다.', BAD_SECTION: '분반을 선택하세요.',
        USERNAME_TAKEN: '이미 있는 아이디입니다.', WRONG_PASSWORD: '비밀번호가 틀렸습니다.', NO_SUCH_USER: '없는 아이디입니다.',
        AUTH: '다시 로그인해 주세요.', ROUND_EXPIRED: '시간이 지나 이번 판이 만료되었습니다. 새로 시작하세요.', PALACE_LOCKED: '평화의전당은 아직 잠겨 있습니다.',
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
    return hdr(blank(), 'LingQuest Campus', L.sub, blank()) +
      '<div class="seg lang"><button data-lang="en" class="' + (S.lang === 'en' ? 'on' : '') + '">English</button><button data-lang="ko" class="' + (S.lang === 'ko' ? 'on' : '') + '">한국어</button></div>' +
      '<form id="authf" autocomplete="on">' +
      '<div class="ttl center" style="padding-top:18px">' + (signup ? L.create : L.welcome) + '</div>' +
      (signup ? '<div class="picks">' + picks + '</div>' : '') +
      '<div class="fld"><label for="u">' + L.username + '</label><input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16" required>' + (signup ? '<small>' + L.usernameHint + '</small>' : '') + '</div>' +
      '<div class="fld"><label for="p">' + L.password + '</label><input id="p" name="password" type="password" autocomplete="' + (signup ? 'new-password' : 'current-password') + '" required>' + (signup ? '<small>' + L.pwHint + '</small>' : '') + '</div>' +
      (signup ? '<div class="fld"><label>' + L.section + '</label><div class="seg">' + sec + '</div></div>' : '') +
      '<div class="err" id="err">' + esc(a.err) + '</div>' +
      '<button class="cta" type="submit">✦ ' + (signup ? L.start : L.login) + ' ✦</button>' +
      '</form>' +
      '<button class="link" data-mode="' + (signup ? 'login' : 'signup') + '">' + (signup ? L.haveAcc + ' <b>' + L.login + '</b>' : L.noAcc + ' <b>' + L.signup + '</b>') + '</button>';
  }

  function vHome() {
    var st = S.state, L = t(), me = st.me, rr = myRankRow();
    var heldRegular = ORDER.filter(function (id) { var b = bOf(id); return b.holder && b.holder.username === me.username; }).length;
    var bar = ORDER.map(function (_, i) { return '<i class="' + (i < heldRegular ? 'me' : '') + '"></i>'; }).join('');
    var hero = '<svg width="290" height="270" viewBox="-150 -140 300 280" style="overflow:visible" class="pop">' +
      sparkle(-96, -70, 1.5) + sparkle(-70, -34, .8) + sparkle(104, 52, 1.6) + sparkle(76, 92, .8) +
      '<g transform="translate(-6 10) scale(1.75)">' + body(me.char, RED, 2.2) + face(true) + '</g>' +
      '<g transform="translate(48 -58)">' + flagSvg(st.held > 0 ? RED : '#fff') + '</g></svg>';
    return hdr('<button class="rb" data-act="lang" aria-label="language">' + (S.lang === 'en' ? '한' : 'EN') + '</button>', 'LingQuest Campus',
      (S.lang === 'en' ? 'Section ' : '') + esc(me.section) + (S.lang === 'ko' ? '분반' : '') + (rr ? ' · ' + L.rank(rr.rank) : ''),
      '<button class="rb" data-act="logout" aria-label="' + L.logout + '">' + ic('out', 20) + '</button>') +
      '<div class="hero">' + hero + '</div>' +
      '<div class="name">@' + esc(me.username) + '</div><div class="lvl">' + L.held(st.held) + (rr ? ' · ' + rr.total + ' ' + L.pts : '') + '</div>' +
      '<div class="prog"><div class="bar">' + bar + '</div><div class="lab"><span>' + L.heldOf(heldRegular) + '</span><span>' + L.opens(st.palaceNeed) + '</span></div></div>' +
      '<button class="cta" data-go="campus">✦ ' + L.claimCta + ' ✦</button>' + dock('home');
  }

  function bOf(id) { return S.state.buildings.filter(function (b) { return b.id === id; })[0]; }

  function campusItem(id) {
    var b = bOf(id), L = t(), me = S.state.me.username, mine = b.holder && b.holder.username === me;
    var who = !b.holder ? '<i>' + L.unclaimed + '</i>' : (mine ? char(S.state.me.char, 14, true) + '<i>' + L.youHold + '</i>' : char(b.holder.char, 14, false) + '<i>@' + esc(b.holder.username) + '</i>');
    var num = mine ? b.holder.score : (b.holder ? b.holder.score : '—');
    var lab = mine ? L.yourBest : (b.holder ? L.toBeat : (b.myBest != null ? L.yourBest + ' ' + b.myBest : L.open));
    return '<button class="it' + (mine ? ' mine' : '') + '" data-bld="' + id + '"><img src="img/' + id + '.webp" alt=""><div class="t"><b>' + bname(id) + '</b><em>' + B[id].topic + '</em><span>' + who + '</span></div>' +
      '<div class="s"><b>' + num + '</b><small>' + lab + '</small></div></button>';
  }
  function vCampus() {
    var L = t(), st = S.state, p = bOf('peace'), me = st.me.username, pm = p.holder && p.holder.username === me;
    var palace;
    if (st.palaceUnlocked) {
      palace = campusItem('peace').replace('class="it', 'class="it final open');
    } else {
      palace = '<button class="it final" data-bld="peace" data-locked="1"><img src="img/peace.webp" alt=""><div class="t"><b>' + bname('peace') + '</b><em>' + B.peace.topic + '</em><span><i>' +
        (p.holder ? '@' + esc(p.holder.username) + ' · ' + p.holder.score : L.palaceLocked(st.palaceNeed)) + '</i></span></div><div class="s"><b>' + ic('lock', 22) + '</b><small>' + L.holdK(st.palaceNeed) + '</small></div></button>';
    }
    return hdr('<button class="rb" data-go="home" aria-label="' + L.back + '">' + ic('back') + '</button>', 'Campus', (S.lang === 'en' ? 'Section ' : '') + esc(st.me.section) + (S.lang === 'ko' ? '분반' : ''),
      '<button class="rb" data-go="ranking" aria-label="' + L.ranking + '">' + ic('trophy', 20) + '</button>') +
      '<div class="ttl">' + L.pick + '</div><div class="sub2">' + L.pickSub + '</div>' +
      '<div class="list">' + ORDER.map(campusItem).join('') + palace + '</div>' + dock('campus');
  }

  function vBuilding() {
    var id = S.building, b = bOf(id), L = t(), me = S.state.me.username, mine = b.holder && b.holder.username === me;
    return hdr('<button class="rb" data-go="campus" aria-label="' + L.back + '">' + ic('back') + '</button>', bname(id), B[id].topic, blank()) +
      '<div class="bhero"><img src="img/' + id + '.webp" alt="" class="pop"></div>' +
      '<div class="facts"><div><b' + (mine ? ' style="color:' + RED + '"' : '') + '>' + (b.holder ? b.holder.score : '—') + '</b><small>' + L.holder + ' · ' + (b.holder ? (mine ? L.you : '@' + esc(b.holder.username)) : '—') + '</small></div>' +
      '<div><b>' + (b.myBest != null ? b.myBest : '—') + '</b><small>' + L.best + '</small></div></div>' +
      '<p class="rules">' + L.claimRule(S.state.rules) + '<br>' + L.rules(S.state.rules) + '</p>' +
      '<button class="cta" data-act="start">✦ ' + L.go + ' ✦</button>' + dock('campus');
  }

  /* ---------- quest ---------- */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim();
  }
  /* ---------- tree questions ---------- */
  function parseTree(str) {
    var toks = String(str).replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').split(/\s+/).filter(Boolean), i = 0;
    function node() { i++; var n = { label: toks[i++], kids: [] }; while (toks[i] !== ']') { if (toks[i] === '[') n.kids.push(node()); else n.kids.push(toks[i++]); } i++; return n; }
    return node();
  }
  function treeLabels(str) { var out = []; (function walk(n) { out.push(n.label); n.kids.forEach(function (k) { if (typeof k !== 'string') walk(k); }); })(parseTree(str)); return out; }
  // lay out: leaves evenly along the bottom row, each labeled node centered over its children
  function layoutTree(str) {
    var root = parseTree(str), nodes = [], leaves = [], maxD = 0;
    (function walk(n, d) {
      n.d = d; maxD = Math.max(maxD, d); n.k = nodes.length; nodes.push(n);
      n.kids = n.kids.map(function (k) { if (typeof k === 'string') { var l = { leaf: k, d: d + 1 }; leaves.push(l); return l; } walk(k, d + 1); return k; });
    })(root, 0);
    // leaf widths follow word length so long words do not collide; x is the center in px
    var acc = 0;
    leaves.forEach(function (l) { l.w = Math.max(42, l.leaf.length * 7 + 12); l.x = acc + l.w / 2; acc += l.w; });
    var total = acc;
    (function place(n) { if (n.leaf !== undefined) return n.x; var xs = n.kids.map(place); n.x = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2; return n.x; })(root);
    return { root: root, nodes: nodes, leaves: leaves, depth: maxD + 1, total: total };
  }
  function treeState(R) {
    var q = R.questions[R.i];
    if (!R.trees) R.trees = {};
    if (!R.trees[R.i]) {
      var labs = treeLabels(q.tree), bank = labs.map(function (l, j) { return { id: j, label: l }; });
      for (var a = bank.length - 1; a > 0; a--) { var b = Math.floor(Math.random() * (a + 1)); var tmp = bank[a]; bank[a] = bank[b]; bank[b] = tmp; }
      R.trees[R.i] = { slots: labs.map(function () { return null; }), bank: bank, sel: null };
    }
    return R.trees[R.i];
  }
  function vTree(q, T, done, userLabels) {
    var L = layoutTree(q.tree), H = 46;
    var avail = Math.min(window.innerWidth || 390, 430) - 20;
    var sc = Math.min(1, avail / L.total), width = Math.max(L.total * sc, 260), off = (width - L.total * sc) / 2;
    var height = L.depth * H + 30;
    var X = function (x) { return off + x * sc; }, Y = function (d) { return 20 + d * H; };
    var leafY = Y(L.depth);
    var lines = '';
    L.nodes.forEach(function (n) { n.kids.forEach(function (k) { lines += '<line x1="' + X(n.x) + '" y1="' + (Y(n.d) + 13) + '" x2="' + X(k.x) + '" y2="' + ((k.leaf !== undefined ? leafY : Y(k.d)) - 13) + '"/>'; }); });
    var correct = treeLabels(q.tree);
    var slots = L.nodes.map(function (n) {
      var v = done ? userLabels[n.k] : (T.slots[n.k] != null ? T.bank.filter(function (c) { return c.id === T.slots[n.k]; })[0].label : '');
      var cls = 'slot' + (v ? ' full' : '') + (done ? (v === correct[n.k] ? ' right' : ' wrong') : '');
      return '<button class="' + cls + '" data-slot="' + n.k + '" style="left:' + X(n.x) + 'px;top:' + Y(n.d) + 'px"' + (done ? ' disabled' : '') + '>' + esc(v || '') +
        (done && v !== correct[n.k] ? '<i>' + esc(correct[n.k]) + '</i>' : '') + '</button>';
    }).join('');
    var leaves = L.leaves.map(function (l) { return '<span class="leaf" style="left:' + X(l.x) + 'px;top:' + leafY + 'px;font-size:' + Math.round(13 * Math.max(sc, .8)) + 'px">' + esc(l.leaf) + '</span>'; }).join('');
    var html = '<div class="treewrap"><div class="tree" style="width:' + width + 'px;height:' + (height + 12) + 'px"><svg width="' + width + '" height="' + (height + 12) + '">' + lines + '</svg>' + slots + leaves + '</div></div>';
    if (!done) {
      var used = T.slots.filter(function (x) { return x != null; });
      html += '<div class="chips">' + T.bank.map(function (c) {
        var u = used.indexOf(c.id) >= 0;
        return '<button class="chip' + (u ? ' used' : '') + (T.sel === c.id ? ' sel' : '') + '" data-chip="' + c.id + '"' + (u ? ' disabled' : '') + '>' + esc(c.label) + '</button>';
      }).join('') + '</div>';
    }
    return html;
  }
  function placeChip(slot, chipId) {
    var T = treeState(S.round);
    var prev = T.slots.indexOf(chipId); if (prev >= 0) T.slots[prev] = null;
    T.slots[slot] = chipId; T.sel = null; render();
  }

  function isRight(q, r) {
    if (r == null || r === '') return null;
    if (q.type === 'TREE') return JSON.stringify(r) === JSON.stringify(treeLabels(q.tree));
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
      '<div class="qmeta"><span>' + (q.type === 'MC' ? 'MC +' + R.points.MC : (q.type === 'TREE' ? 'TREE +' : 'SA +') + R.points.SA) + '</span><span class="pts">' + live.correct + '/' + R.minCorrect + ' ✓ · ' + live.score + ' ' + L.pts +
      (live.streak >= 2 ? ' · <span class="streak">' + L.streak(live.streak) + '</span>' : '') + '</span></div>' +
      '<div class="qq">' + esc(q.q) + '</div>';
    var r = R.responses[i], ok = done ? isRight(q, r) : null;
    if (q.type === 'MC') {
      html += '<div class="opts">' + q.options.map(function (o, k) {
        var Lt = 'ABCD'[k], cls = '';
        if (done) cls = Lt === q.answer ? 'right' : (Lt === r ? 'wrong' : 'dim');
        return '<button class="opt ' + cls + '" data-opt="' + Lt + '"' + (done ? ' disabled style="opacity:' + (cls === 'dim' ? '.4' : '1') + '"' : '') + '><span class="L">' + Lt + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'TREE') {
      html += vTree(q, done ? null : treeState(R), done, r) + (done ? '' : '<p class="treehint">' + L.treeHint + '</p>');
    } else {
      html += '<form id="saf" class="sa"><input id="sa" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(done ? (r || '') : (R.draft || '')) + '"' + (done ? ' disabled' : '') + ' aria-label="answer"><small>' + L.typeAnswer + '</small></form>';
    }
    if (done) {
      var v = ok === null ? L.skipped : (ok ? L.correct : L.wrong);
      html += '<div class="fb' + (ok ? '' : ' no') + '"><div class="v">' + v + '</div>' +
        (ok || q.type === 'TREE' ? '' : '<div class="a">' + L.answer + esc(q.type === 'MC' ? q.answer + '. ' + q.options['ABCD'.indexOf(q.answer)] : q.answer) + '</div>') +
        (q.type === 'TREE' && ok === false ? '<div class="a">' + L.treeWrong + '</div>' : '') +
        (q.explanation ? '<div class="x">' + esc(q.explanation) + '</div>' : '') + '</div>' +
        '<div class="qactions"><button class="cta" data-act="next">' + (i + 1 < n ? L.next + ' →' : '✦ ' + L.finish + ' ✦') + '</button></div>';
    } else {
      html += '<div class="qactions"><button class="skip" data-act="skip">' + L.skip + '</button>' +
        (q.type === 'SA' ? '<button class="cta" data-act="sa">' + L.submit + '</button>' : '') +
        (q.type === 'TREE' ? '<button class="cta" data-act="tree"' + (treeState(R).slots.indexOf(null) >= 0 ? ' disabled' : '') + '>' + L.submit + '</button>' : '') + '</div>';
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
    if (r.claimed) { tag = '<span class="tag pop">' + L.claimed + '</span>'; title = L.claimedT; sub = r.prevHolder ? '@' + esc(r.prevHolder.username) + ' ' + r.prevHolder.score + ' → ' + L.you + ' ' + r.score : ''; }
    else if (r.defended) { tag = '<span class="tag k">' + L.defended + '</span>'; title = L.defendedT; }
    else if (r.partial) { tag = '<span class="tag k">' + L.quitTag + '</span>'; title = L.quitT; sub = L.quitSub(r.answered, r.total, r.minCorrect); }
    else if (r.cleared === false) { tag = '<span class="tag">' + L.failed + '</span>'; title = L.failT(r.minCorrect); }
    else { tag = '<span class="tag k">' + (r.newBest ? L.newBest : L.notYet) + '</span>'; title = r.toBeat != null ? L.notYetT(r.toBeat) : L.firstT; }
    var mine = r.claimed || r.defended;
    var hero = '<svg width="300" height="230" viewBox="-160 -120 320 240" style="overflow:visible">' + sparkle(-118, -66, 1.5) + sparkle(-92, -28, .8) + sparkle(120, 30, 1.6) + sparkle(96, 70, .8) +
      '<image href="img/' + r.building + '.webp" x="-110" y="-40" width="220" height="128"/>' +
      (mine ? '<g transform="translate(0 -32) scale(1.2)" class="pop">' + '<path d="M0 0 V-66" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M2 -66 H44 L35 -55 L44 -44 H2 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/></g>' : '') +
      '<g transform="translate(108 84) scale(.62)">' + body(st.me.char, RED, 3.6) + face(true) + '</g></svg>';
    var dots = '<div class="dots">' + r.detail.map(function (d) { return '<i class="' + d + '"></i>'; }).join('') + '</div>';
    return hdr('<button class="rb" data-go="campus" aria-label="' + L.back + '">' + ic('back') + '</button>', bname(r.building), B[r.building].topic,
      '<button class="rb" data-go="ranking" aria-label="' + L.ranking + '">' + ic('trophy', 20) + '</button>') +
      '<div class="hero" style="height:240px">' + hero + '</div>' +
      '<div class="center">' + tag + '</div>' +
      '<div class="name rt">' + title + '</div>' + (sub ? '<div class="lvl">' + sub + '</div>' : '') + dots +
      '<div class="mini"><div><b>' + r.score + '</b><small>' + L.score + '</small></div><div><b>' + r.correct + '/' + r.total + '</b><small>' + L.correctN + '</small></div><div class="r"><b>' + st.held + '</b><small>' + L.heldN + (rr ? ' · #' + rr.rank : '') + '</small></div></div>' +
      (r.palaceJustUnlocked ? '<button class="cta red" data-bld="peace">' + L.palaceOpen + '</button>' : '') +
      '<button class="cta' + (r.palaceJustUnlocked ? ' line sm' : '') + '" data-act="again">' + L.again + '</button>' +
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
    else if (s === 'home') html = vHome();
    else if (s === 'campus') html = vCampus();
    else if (s === 'building') html = vBuilding();
    else if (s === 'quest') html = vQuest();
    else if (s === 'saving') html = loader(L.saving);
    else if (s === 'result') html = vResult();
    else if (s === 'ranking') html = vRanking();
    app.className = 'app' + (/^(auth|quest|saving|boot|result)$/.test(s) ? ' nodock' : '');
    app.innerHTML = html;
    if (s === 'quest') { var inp = document.getElementById('sa'); if (inp && !inp.disabled) inp.focus({ preventScroll: true }); }
  }

  function refresh(next) {
    return api('state').then(function (d) { S.state = d; if (next) setScreen(next); else render(); })
      .catch(function (e) { toast(errText(e)); if (!S.token) setScreen('auth'); });
  }
  function logout(silent) {
    S.token = null; S.state = null; sset('lq_token', null); S.auth.mode = 'login'; S.auth.err = '';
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
  function startRound(id) {
    setScreen('boot');
    api('start', { building: id }).then(function (d) {
      S.round = { roundId: d.roundId, building: d.building, questions: d.questions, points: d.points, minCorrect: d.minCorrect, responses: [], i: 0, draft: '' };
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
      S.state = d.state; S.round = null;
      if (d.result) { S.result = d.result; setScreen('result'); } else setScreen('campus');
    }).catch(function (e) { toast(errText(e)); S.round = null; refresh('campus'); });
  }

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
      S.building = d.bld; setScreen('building'); return;
    }
    if (d.opt) { answer(d.opt); return; }
    if (d.chip !== undefined) { var T0 = treeState(S.round), id0 = +d.chip; T0.sel = T0.sel === id0 ? null : id0; render(); return; }
    if (d.slot !== undefined) {
      var T1 = treeState(S.round), k = +d.slot;
      if (T1.sel != null) placeChip(k, T1.sel); else if (T1.slots[k] != null) { T1.slots[k] = null; render(); }
      return;
    }
    var act = d.act;
    if (act === 'lang') { S.lang = S.lang === 'en' ? 'ko' : 'en'; sset('lq_lang', S.lang); render(); }
    else if (act === 'logout') logout();
    else if (act === 'refresh') refresh();
    else if (act === 'start') startRound(S.building);
    else if (act === 'again') startRound(S.result.building);
    else if (act === 'skip') answer(null);
    else if (act === 'tree') { var T2 = treeState(S.round); if (T2.slots.indexOf(null) < 0) answer(T2.slots.map(function (id) { return T2.bank.filter(function (c) { return c.id === id; })[0].label; })); }
    else if (act === 'sa') { var v = document.getElementById('sa').value.trim(); if (v) answer(v); else document.getElementById('sa').focus(); }
    else if (act === 'next') { if (S.round.i + 1 < S.round.questions.length) { S.round.i++; render(); window.scrollTo(0, 0); } else finishRound(); }
    else if (act === 'quit') {
      if (answeredCount(S.round)) confirmBox(t().quit, t().quitYes, t().quitNo, function () { finishRound(true); });
      else confirmBox(t().quitNone, t().quitNoneYes, t().quitNo, function () { S.round = null; setScreen('campus'); });
    }
  });
  // drag a chip onto a slot (mouse and touch). A tap without movement falls through to the click handler.
  var drag = null;
  app.addEventListener('pointerdown', function (e) {
    var chip = e.target.closest('.chip'); if (!chip || chip.disabled) return;
    drag = { id: +chip.dataset.chip, x: e.clientX, y: e.clientY, ghost: null, label: chip.textContent };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.ghost) { drag.ghost = document.createElement('div'); drag.ghost.className = 'chip ghost'; drag.ghost.textContent = drag.label; document.body.appendChild(drag.ghost); }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('pointerup', function (e) {
    if (!drag) return;
    var d0 = drag; drag = null;
    if (!d0.ghost) return;
    d0.ghost.remove();
    var el = document.elementFromPoint(e.clientX, e.clientY), slot = el && el.closest('.slot');
    if (slot && !slot.disabled) placeChip(+slot.dataset.slot, d0.id);
    suppressClick = true; setTimeout(function () { suppressClick = false; }, 0);
  });
  var suppressClick = false;
  app.addEventListener('click', function (e) { if (suppressClick) { e.stopImmediatePropagation(); suppressClick = false; } }, true);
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
      a.err = ''; return refresh('home');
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
  if (S.token) refresh('home'); else setScreen('auth');
})();
