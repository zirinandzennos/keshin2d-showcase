// 展示頁：讀 site.json，放上購物按鈕、對照圖、作品和方案，再加上進場和捲動動畫。
// 角色用 engine/index.html?v=20261218124653&model=…&ui=0 嵌在 iframe 裡（同一個網站，所以可以直接按引擎藏起來的按鈕：表情、動的方式）。
// 動的方式：demo = 引擎的「おまかせ」自動表演（約 14 秒一輪：轉頭、打招呼、換表情、對嘴），mouse = 跟著滑鼠。

// 引擎的表情名稱（日文）→ 網站上顯示的名稱。模型沒有的表情不會出現。
const EXPR_LABELS = [
  ['通常', '一般'], ['笑顔', '開心'], ['照れ', '害羞'], ['キラキラ', '閃亮'],
  ['怒り', '生氣'], ['青ざめ', '慌張'], ['ω', '貓嘴'], ['閉じ目', '閉眼'],
];
// 英文、日文的表情名稱（日文直接用引擎的名稱）
const EXPR_EN = {
  '通常': 'Normal', '笑顔': 'Big smile', '照れ': 'Shy', 'キラキラ': 'Sparkle', '怒り': 'Angry', '青ざめ': 'Panic', 'ω': 'Cat mouth',
  '閉じ目': 'Eyes closed', 'にこ': 'Smile', 'ハート': 'Heart eyes', '蔑む': 'Disdain', 'ぐるぐる': 'Dizzy', '闇': 'Dark', 'てへ': 'Tongue out',
  'びっくり': 'Surprised', '困り': 'Troubled', 'ウインク': 'Wink', 'わーい': 'Yay', 'にしし': 'Hehe', 'にやり': 'Smirk', 'ぽかん': 'Dazed',
  'ジト目': 'Side-eye', '期待': 'Hopeful', '伏し目': 'Downcast',
};
const exprName = (jp, zh) => (LANG === 'en' ? EXPR_EN[jp] || zh : LANG === 'ja' ? (jp === 'ω' ? 'ω口' : jp) : zh);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) (k === 'class' ? (e.className = v) : e.setAttribute(k, v));
  for (const k of kids) e.append(k);
  return e;
};
// ---- 語言：中文（預設，寫在 index.html）／英文／日文 ----
// 選法：網址 ?lang=en|ja|zh ＞ 上次按的 ＞ 瀏覽器語言（日文→ja、中文→zh、其他→en）
const LANGS = [['zh', '中文'], ['en', 'EN'], ['ja', '日本語']];
const LANG = (() => {
  const ok = (l) => LANGS.some(([k]) => k === l);
  const q = new URLSearchParams(location.search).get('lang');
  if (ok(q)) { try { localStorage.setItem('lang', q); } catch (e) {} return q; }
  let s = null; try { s = localStorage.getItem('lang'); } catch (e) {}
  if (ok(s)) return s;
  const n = (navigator.language || '').toLowerCase();
  return n.startsWith('ja') ? 'ja' : n.startsWith('zh') ? 'zh' : 'en';
})();
const I18N = {
  en: {
    'meta.title': 'Bring your character to life | 2D animated characters',
    'meta.desc': 'Send us one character picture and we turn it into a 2D character that blinks, turns its head and changes expressions. NT$100.',
    'curtain': 'Getting the character ready',
    'nav.compare': 'Compare', 'nav.works': 'Works', 'nav.play': 'Try it', 'nav.plans': 'Price', 'nav.how': 'How it works', 'nav.faq': 'FAQ',
    'hero.eyebrow': '2D animated characters',
    'hero.h1': 'Your character<br>deserves to move.',
    'hero.rot': 'It can <span class="rot"><b>blink</b><b>turn its head</b><b>change faces</b><b>talk</b><b>look at you</b></span>',
    'hero.lead': 'Send us one character picture, or layers you already split. We turn it into a character that can <b>blink, turn its head and change expressions</b>, and follows your mouse with its eyes.',
    'hero.hint': 'This character is performing on its own. Want to move it yourself? Click any of the <a href="#works">works</a> below, or go to the <a href="#play">playground</a> and control it with your own face.',
    'hero.aria': 'Character performing on its own', 'hero.mascot': '<b>★</b> Our mascot · Hoshineko', 'hero.scroll': 'Scroll down to the works',
    'cmp.h': 'Same picture, two results',
    'cmp.sub': 'On the left: layers drawn one by one with AI. On the right: the character we made from <b>those same layers</b>.',
    'cmp.l': 'What you get on your own', 'cmp.lcap': 'A few transparent layers that do not move',
    'cmp.r': 'After we work on it', 'cmp.rcap': 'Turns its head, blinks, and its hair sways',
    'feat.h': 'New character · Chisa Shirase',
    'feat.sub': 'Click to load her and watch her perform. Press "Follow mouse" to make her look at you, or press an expression to change her face.',
    'works.h': 'Works',
    'works.sub': 'Click a character to load it and watch it perform. Press "Follow mouse" to make it look at you, or press an expression to change its face.',
    'play.h': 'Playground',
    'play.sub': 'Pick a character and play with it. Move it with your mouse, <b>your face</b> (camera) or <b>your voice</b> (microphone).',
    'play.start': '<span>▶ Start</span><small>Downloads about 2–4 MB</small>',
    'play.full': '⛶ Full screen', 'play.open': '↗ Open in new tab',
    'play.t1': '<b>📷 Use your face</b>In the panel on the left, set "How it moves" to "Camera" and press "Allow" when the browser asks. Turn your head, blink, open your mouth: the character copies you.',
    'play.t2': '<b>🎤 Use your voice</b>Tick "Lip sync with microphone" and the mouth moves when you talk.',
    'play.t3': '<b>😊 Change expressions</b>Press the expression buttons in the panel.',
    'play.t4': '<b>🖱 Move and zoom</b>Drag to move the character, scroll to zoom.',
    'play.t5': '<b>⌨ Hide the panel</b>Press H to show only the character.',
    'play.privacy': 'Camera and microphone input is processed only on your computer and is never uploaded.',
    'plans.h': 'Price', 'plans.sub': 'We look at every picture first and only start when we are sure it will turn out well.',
    'how.h': 'How it works',
    'how.1': '<b>Order</b><span>Order and pay on Ruten (Taiwan). Shopee coming soon.</span>',
    'how.2': '<b>Survey + picture</b><span>Answer a short pick-the-option survey (use, art style, delivery) and send us one character picture.</span>',
    'how.3': '<b>Confirm</b><span>We send you the notes first and start once you reply "agree". If a picture is not a good fit, we tell you why and cancel the order.</span>',
    'how.4': '<b>Delivery</b><span>Within 7 days: the animated character file and a demo video.</span>',
    'faq.h': 'Before you order',
    'faq.q1': 'What pictures work?',
    'faq.a1': 'A clear, front-facing half-body picture with the head not heavily tilted works best. It can be drawn by you, generated by you with AI, or layers you made with an AI tool.',
    'faq.q2': 'What pictures do we turn down?',
    'faq.a2': 'Pictures found online, characters from well-known works, or pictures whose source is unclear. Please make sure you have the right to turn the picture into an animated character.',
    'faq.q3': 'Do you use AI?',
    'faq.a3': 'Yes. Some parts (such as areas hidden behind hair, and the eyes and mouths for expressions) are filled in by AI, then our software assembles a character that moves. A person checks it before delivery.',
    'faq.q4': 'Can I use it in streaming software?',
    'faq.a4': 'We currently deliver a web version: it moves when opened in a browser and works as an OBS browser source. Formats for other streaming software are still being tested and will be offered once they work.',
    'faq.q5': 'What does NT$100 include?',
    'faq.a5': 'A half-body character, all 21 expressions, the character file and a demo video. Small adjustments after the preview are fine; big changes or a redo are not included.',
    'foot.call': 'Ready to bring your character to life?',
    'foot.fine': 'Characters are played with Keshin2D (MIT License, © 2026 ろてじん). <a href="engine/LICENSE">License</a> · <a href="engine/THIRD_PARTY_NOTICES.md">Third-party notices</a>. This site is not affiliated with Live2D Inc. or Google.',
    'js.loading': 'Loading character', 'js.tap': ' Click to make her move', 'js.tapSize': 'About 2–4 MB',
    'js.tapAria': 'Load the animated character', 'js.frame': 'Animated character', 'js.playFrame': 'Playground character',
    'js.demo': '▶ Auto perform', 'js.mouse': 'Follow mouse',
    'js.swipe': '← Swipe for more characters →', 'js.shopee': 'Order on Shopee', 'js.ruten': 'Order on Ruten', 'js.soon': 'coming soon',
  },
  ja: {
    'meta.title': 'あなたのキャラを動かそう｜2D 動くキャラ制作',
    'meta.desc': 'キャラの絵を一枚送ってください。まばたき・首振り・表情が変わる 2D キャラにします。NT$100。',
    'curtain': 'キャラを準備中',
    'nav.compare': '比較', 'nav.works': '作品', 'nav.play': '体験', 'nav.plans': '料金', 'nav.how': '流れ', 'nav.faq': 'ご注意',
    'hero.eyebrow': '2D 動くキャラ制作',
    'hero.h1': 'あなたのキャラ、<br>動かしませんか。',
    'hero.rot': '<span class="rot"><b>まばたき</b><b>首を振る</b><b>表情が変わる</b><b>しゃべる</b><b>こっちを見る</b></span>',
    'hero.lead': 'キャラの絵を一枚、または分けたレイヤーを送ってください。<b>まばたき・首振り・表情</b>が動くキャラにします。マウスの方を見てくれます。',
    'hero.hint': 'このキャラは今、自分で動いています。自分で動かしたいときは、下の<a href="#works">作品</a>をクリックするか、<a href="#play">体験コーナー</a>で自分の顔を使って動かせます。',
    'hero.aria': 'キャラが自動で演技中', 'hero.mascot': '<b>★</b> 当店の看板娘・星猫', 'hero.scroll': '作品を見る',
    'cmp.h': '同じ絵で、この違い',
    'cmp.sub': '左は AI で一枚ずつ描いたレイヤー。右は<b>同じレイヤー</b>から私たちが作ったキャラです。',
    'cmp.l': '自分で用意したもの', 'cmp.lcap': '背景が透明なレイヤー数枚。動きません',
    'cmp.r': '私たちが作ると', 'cmp.rcap': '首を振り、まばたきし、髪がゆれます',
    'feat.h': '新キャラ・白瀬千紗',
    'feat.sub': 'クリックすると読み込まれて動き出します。「マウスを見る」でこちらを見て、表情ボタンで顔が変わります。',
    'works.h': '作品',
    'works.sub': 'キャラをクリックすると読み込まれて動き出します。「マウスを見る」でこちらを見て、表情ボタンで顔が変わります。',
    'play.h': '体験コーナー',
    'play.sub': 'キャラを選んで遊んでみてください。マウス、<b>あなたの顔</b>（カメラ）、<b>あなたの声</b>（マイク）で動かせます。',
    'play.start': '<span>▶ 体験スタート</span><small>約 2～4 MB をダウンロードします</small>',
    'play.full': '⛶ 全画面', 'play.open': '↗ 新しいタブで開く',
    'play.t1': '<b>📷 顔で動かす</b>左のパネルの「動かし方」で「カメラ」を選び、ブラウザに聞かれたら「許可」を押してください。首を振る・まばたき・口を開けると、キャラがまねします。',
    'play.t2': '<b>🎤 声で動かす</b>マイクで口パクをオンにすると、話すと口が動きます。',
    'play.t3': '<b>😊 表情を変える</b>パネルの表情ボタンを押してください。',
    'play.t4': '<b>🖱 移動と拡大</b>ドラッグで移動、ホイールで拡大・縮小。',
    'play.t5': '<b>⌨ パネルを隠す</b>H キーでキャラだけ表示。',
    'play.privacy': 'カメラとマイクの映像・音声はお使いのパソコンの中だけで処理し、アップロードしません。',
    'plans.h': '料金', 'plans.sub': 'どの絵も先に確認し、きれいに作れるとわかってから制作します。',
    'how.h': 'ご利用の流れ',
    'how.1': '<b>注文</b><span>露天（台湾）で注文・お支払い。蝦皮は近日公開。</span>',
    'how.2': '<b>アンケート＋絵</b><span>選ぶだけの短いアンケート（用途・画風・納品形式）に答えて、キャラの絵を一枚送ってください。</span>',
    'how.3': '<b>確認</b><span>先に注意事項をお送りし、「同意」と返信いただいたら制作開始。向かない絵の場合は理由をお伝えして注文をキャンセルします。</span>',
    'how.4': '<b>納品</b><span>7 日以内：動くキャラのファイルとデモ動画。</span>',
    'faq.h': 'ご注文の前に',
    'faq.q1': 'どんな絵が向いていますか？',
    'faq.a1': '正面向きではっきりした、頭が大きく傾いていない半身の絵が一番向いています。ご自分で描いた絵、ご自分で AI 生成した絵、AI ツールで作ったレイヤーでも大丈夫です。',
    'faq.q2': 'お受けできない絵は？',
    'faq.a2': 'ネットで拾った絵、有名作品のキャラ、出どころがはっきりしない絵です。その絵を動くキャラにする権利があるか、ご確認ください。',
    'faq.q3': 'AI は使っていますか？',
    'faq.a3': 'はい。一部のパーツ（髪に隠れた部分、表情用の目や口など）は AI で描き足し、私たちのプログラムで動くキャラに組み立てます。納品前に人が確認します。',
    'faq.q4': '配信ソフトで使えますか？',
    'faq.a4': '今はウェブ版でお渡ししています。ブラウザで開くと動き、OBS のブラウザソースにも入れられます。ほかの配信ソフト向けの形式は検証中で、使えると確認できてから対応します。',
    'faq.q5': 'NT$100 に含まれるものは？',
    'faq.a5': '半身のキャラ、21 種類の表情すべて、キャラのファイルとデモ動画。プレビュー後の小さな調整はできます。大きな修正や作り直しは含まれません。',
    'foot.call': 'あなたのキャラ、動かしてみませんか？',
    'foot.fine': 'キャラの再生には Keshin2D（MIT ライセンス、© 2026 ろてじん）を使っています。<a href="engine/LICENSE">ライセンス</a>・<a href="engine/THIRD_PARTY_NOTICES.md">サードパーティー表記</a>。当サイトは Live2D 社、Google とは関係ありません。',
    'js.loading': 'キャラを読み込み中', 'js.tap': ' クリックで動き出します', 'js.tapSize': '約 2～4 MB',
    'js.tapAria': '動くキャラを読み込む', 'js.frame': '動くキャラ', 'js.playFrame': '体験用のキャラ',
    'js.demo': '▶ おまかせ', 'js.mouse': 'マウスを見る',
    'js.swipe': '← 左右にスワイプで他のキャラ →', 'js.shopee': '蝦皮で注文', 'js.ruten': '露天で注文', 'js.soon': '近日公開',
  },
};
const ZH_JS = {
  'js.loading': '角色載入中', 'js.tap': ' 點我，讓她動起來', 'js.tapSize': '約 2～4 MB',
  'js.tapAria': '載入會動的角色', 'js.frame': '會動的角色', 'js.playFrame': '試玩角色',
  'js.demo': '▶ 自動表演', 'js.mouse': '跟著滑鼠',
  'js.swipe': '← 左右滑動看其他角色 →', 'js.shopee': '到蝦皮下單', 'js.ruten': '到露天下單', 'js.soon': '即將上架',
};
const t = (k) => (LANG !== 'zh' && I18N[LANG][k]) || ZH_JS[k] || k;
// config 裡的文字：中文寫在本身，英文日文寫在 en／ja 底下
const loc = (o, f) => (LANG !== 'zh' && o[LANG] && o[LANG][f] != null ? o[LANG][f] : o[f]);

const TOUCH = {
  zh: { 'hero.lead': '給我們一張角色圖，或已經分好的圖層。我們做成會<b>眨眼、轉頭、換表情</b>的動態角色。',
        'works.sub': '點一下角色就會載入、開始自己表演，按下面的表情可以換臉。' },
  en: { 'hero.lead': 'Send us one character picture, or layers you already split. We turn it into a character that can <b>blink, turn its head and change expressions</b>.',
        'works.sub': 'Tap a character to load it and watch it perform. Tap an expression below to change its face.' },
  ja: { 'hero.lead': 'キャラの絵を一枚、または分けたレイヤーを送ってください。<b>まばたき・首振り・表情</b>が動くキャラにします。',
        'works.sub': 'キャラをタップすると読み込まれて動き出します。下の表情ボタンで顔が変わります。' },
};

function applyLang() {
  document.documentElement.lang = { zh: 'zh-Hant-TW', en: 'en', ja: 'ja' }[LANG];
  const L = I18N[LANG];
  if (L) {
    document.querySelectorAll('[data-i18n]').forEach((e) => { const v = L[e.dataset.i18n]; if (v != null) e.innerHTML = v; });
    document.querySelectorAll('[data-i18n-aria]').forEach((e) => { const v = L[e.dataset.i18nAria]; if (v != null) e.setAttribute('aria-label', v); });
    document.querySelectorAll('[data-i18n-content]').forEach((e) => { const v = L[e.dataset.i18nContent]; if (v != null) e.setAttribute('content', v); });
  }
  // 手機（觸控）：沒有滑鼠，把提到滑鼠的說明換成觸控版
  if (matchMedia('(pointer: coarse)').matches) {
    const T = TOUCH[LANG];
    for (const k in T) document.querySelectorAll(`[data-i18n="${k}"]`).forEach((e) => (e.innerHTML = T[k]));
  }
  // 切換按鈕：換語言就重新載入（角色是 iframe，整頁重來最單純）
  const box = document.querySelector('[data-langs]');
  if (box) for (const [k, name] of LANGS) {
    const b = h('button', { type: 'button', class: k === LANG ? 'on' : '', lang: k }, name);
    b.addEventListener('click', () => {
      if (k === LANG) return;
      try { localStorage.setItem('lang', k); } catch (e) {}
      const u = new URL(location.href); u.searchParams.set('lang', k); location.href = u.toString();
    });
    box.append(b);
  }
}

const engineUrl = (model, mode, zoom) =>
  `engine/index.html?v=20261218124653&model=${encodeURIComponent(model)}&ui=0&bg=room&mode=${mode}${zoom ? '&zoom=' + zoom : ''}`;

// ---- 一次只讓兩隻角色在下載（每隻約 2–4 MB（12/13 起零件是 WebP），同時全抓還是會一起變慢） ----
const queue = [];
let loading = 0;
function enqueue(fn) { queue.push(fn); pump(); }
function pump() {
  while (loading < 2 && queue.length) {
    loading++;
    queue.shift()(() => { loading--; pump(); });
  }
}

// ---- 一個角色舞台 ----
// opts: mode（一開始怎麼動）、controls（下面要不要放按鈕）、poster（還沒載入前先放的靜態圖）、
//       auto（由程式呼叫 stage.start() 載入，例如首屏等開幕動畫完）。沒有 auto 時：按了才載入（不會一開網頁就全部下載）
function mountStage(stage, model, opts = {}) {
  const mode0 = opts.mode || 'demo';
  const bar = opts.controls ? h('div', { class: 'exprs' }) : null;
  if (bar) stage.after(bar);
  if (opts.poster) {
    stage.classList.add('has-poster');
    stage.append(h('img', { class: 'poster', src: opts.poster, alt: '', loading: opts.auto ? 'eager' : 'lazy' }));
  }
  const cover = h('div', { class: 'cover' }, h('span', { class: 'dots' }, h('i'), h('i'), h('i')), h('span', {}, t('js.loading')));

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    tap?.remove();
    stage.classList.add('loading');
    stage.append(cover);
    enqueue((done) => {
      const frame = h('iframe', { src: engineUrl(model, mode0, opts.zoom), title: t('js.frame') });
      stage.prepend(frame);
      const ready = (tries = 0) => {
        let ok = false;
        try { ok = frame.contentDocument.body.classList.contains('noui'); } catch (e) { ok = true; }
        if (ok || tries > 240) {
          done();
          setTimeout(() => { cover.classList.add('gone'); stage.classList.remove('loading'); stage.classList.add('live'); }, 250);
          setTimeout(() => cover.remove(), 900);
          const ctl = control(stage, engine(frame), mode0);
          if (bar) buildControls(ctl, bar, mode0);
          stage.ctl = ctl;
          stage.dispatchEvent(new CustomEvent('ready'));
        } else setTimeout(() => ready(tries + 1), 250);
      };
      frame.addEventListener('load', () => ready());
    });
  };

  stage.start = start;
  let tap = null;
  if (!opts.auto) {
    tap = h('button', { type: 'button', class: 'tap', 'aria-label': t('js.tapAria') },
      h('span', { class: 'tap-ring' }), h('span', { class: 'tap-in' }, h('b', {}, '▶'), t('js.tap')), h('small', {}, t('js.tapSize')));
    tap.addEventListener('click', start);
    stage.append(tap);
  }
}

// 引擎裡藏起來的按鈕
function engine(frame) {
  const doc = () => { try { return frame.contentDocument; } catch (e) { return null; } };
  return {
    setMode(m) { const b = doc()?.querySelector(`#modes button[data-mode="${m}"]`); if (b) b.click(); },
    exprButtons() { return [...(doc()?.querySelectorAll('#exprs button') || [])]; },
    status() { return doc()?.querySelector('#status')?.textContent || ''; },
  };
}

// ---- 每個舞台的「現在怎麼動」 ----
function control(stage, eng, mode0) {
  const listeners = [];
  const ctl = {
    eng, mode: mode0, stageEl: stage, isHero: stage.classList.contains('hero-stage'),
    onMode(fn) { listeners.push(fn); },
    set(m) {
      ctl.mode = m;
      eng.setMode(m);
      listeners.forEach((f) => f(m));
    },
    mode0,
  };
  return ctl;
}

// 角色下面的按鈕：自動表演／跟著滑鼠，加上表情
function buildControls(ctl, bar, mode0, tries = 0) {
  const btns = ctl.eng.exprButtons();
  if (!btns.length) { if (tries < 60) setTimeout(() => buildControls(ctl, bar, mode0, tries + 1), 250); return; }
  const byName = new Map(btns.map((b) => [b.dataset.name || b.textContent.trim(), b]));
  bar.innerHTML = '';
  const all = [];
  const pick = (b) => all.forEach((x) => x.classList.toggle('on', x === b));
  const modeBtns = {};
  const modeBtn = (m, text) => {
    const b = h('button', { type: 'button', class: 'mode', 'data-m': m }, text);
    b.addEventListener('click', () => ctl.set(m));
    if (m === mode0) b.classList.add('on');
    modeBtns[m] = b; all.push(b); bar.append(b);
  };
  modeBtn('demo', t('js.demo'));
  modeBtn('mouse', t('js.mouse'));
  ctl.onMode((m) => { if (modeBtns[m]) pick(modeBtns[m]); });
  bar.append(h('span', { class: 'sep' }));
  for (const [jp, zh] of EXPR_LABELS) {
    const target = byName.get(jp);
    if (!target) continue;
    const b = h('button', { type: 'button' }, exprName(jp, zh));
    // 自動表演會一直換表情，所以先改成跟著滑鼠，再換臉
    b.addEventListener('click', () => { if (ctl.mode !== 'mouse') ctl.set('mouse'); setTimeout(() => target.click(), 30); pick(b); });
    all.push(b); bar.append(b);
  }
  bar.classList.add('shown');
}

// ---- 試玩區：選一隻角色，用完整的操作面板自己玩（滑鼠／鏡頭／自動表演、麥克風對嘴、表情、背景） ----
// 引擎的面板是日文，而且有給做角色的人用的區塊。這裡在 iframe 載好後：藏掉開發者區塊，把主要的字換成中文。
const ZH = {
  '動かし方': '動的方式', 'マウス': '滑鼠', 'カメラ': '鏡頭', 'おまかせ': '自動表演',
  '声と口': '聲音與嘴巴', '表情': '表情', '背景と配置': '背景與位置', '配置を戻す': '位置還原',
  '隠す ✕': '隱藏 ✕',
  '口パクデモ': '對嘴示範',
};
const ZH_EXPR = Object.fromEntries(EXPR_LABELS.concat([
  ['にこ', '微笑'], ['ハート', '愛心'], ['蔑む', '鄙視'], ['ぐるぐる', '暈眩'], ['闇', '黑化'], ['てへ', '吐舌'],
  ['びっくり', '驚訝'], ['困り', '困擾'], ['ウインク', '眨眼'], ['わーい', '歡呼'], ['にしし', '嘻嘻'], ['にやり', '壞笑'],
  ['ぽかん', '發呆'], ['ジト目', '白眼'], ['期待', '期待'], ['伏し目', '垂眼'],
]));
const ZH_STATUS = [
  [/カメラで追従中/, '鏡頭追蹤中：轉頭、眨眼、張嘴試試看'],
  [/カメラとモデルを準備中/, '正在打開鏡頭…（瀏覽器問你時請按「允許」）'],
  [/カメラを開始できませんでした.*/, '鏡頭沒有打開（可能沒有允許，或電腦沒有鏡頭）'],
  [/マウスカーソルの方を向きます/, '角色會看著你的滑鼠'],
  [/ひとり芝居/, '角色自己表演中'],
];
const EN = {
  '動かし方': 'How it moves', 'マウス': 'Mouse', 'カメラ': 'Camera', 'おまかせ': 'Auto perform',
  '声と口': 'Voice & mouth', '表情': 'Expressions', '背景と配置': 'Background & position', '配置を戻す': 'Reset position',
  '隠す ✕': 'Hide ✕', '口パクデモ': 'Lip-sync demo',
};
const EN_STATUS = [
  [/カメラで追従中/, 'Camera tracking: try turning your head, blinking, opening your mouth'],
  [/カメラとモデルを準備中/, 'Opening the camera… (press "Allow" when the browser asks)'],
  [/カメラを開始できませんでした.*/, 'The camera did not open (not allowed, or no camera)'],
  [/マウスカーソルの方を向きます/, 'The character looks at your mouse'],
  [/ひとり芝居/, 'The character is performing on its own'],
];
function localizeEngine(doc, lang = 'zh') {
  if (lang === 'ja') {   // 引擎本來就是日文：只藏掉開發者區塊、固定鏡像
    const css = doc.createElement('style');
    css.textContent = `.sec[data-sec="author"], .foot, #obsmsg, #modelsel, #modelname { display: none !important; }`;
    doc.head.append(css);
    const mir = doc.getElementById('mirror');
    if (mir) { if (!mir.checked) { mir.checked = true; mir.dispatchEvent(new Event('change')); } const row = doc.getElementById('camopts'); if (row) row.style.display = 'none'; }
    return;
  }
  const en = lang === 'en';
  const MAP = en ? EN : ZH, STATUS = en ? EN_STATUS : ZH_STATUS;
  const css = doc.createElement('style');
  css.textContent = `.sec[data-sec="author"], .foot, #obsmsg, #modelsel, #modelname { display: none !important; }
    #ui { font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif; }`;
  doc.head.append(css);
  const swap = (el) => { const s = el.textContent.trim(); if (MAP[s]) el.textContent = MAP[s]; };
  doc.querySelectorAll('#ui h2, #modes button, #hide, #viewreset, #demos button').forEach(swap);
  const chk = (id, text) => { const l = doc.getElementById(id)?.closest('label'); if (l) l.lastChild.textContent = ' ' + text; };
  // 鏡像固定打開、不給人關（2026-12-12 使用者實測：鏡像打開時轉頭方向才對，關掉就反了，開關只會讓人弄反）
  const mir = doc.getElementById('mirror');
  if (mir) {
    if (!mir.checked) { mir.checked = true; mir.dispatchEvent(new Event('change')); }
    const row = doc.getElementById('camopts'); if (row) row.style.display = 'none';
  }
  chk('mic', en ? 'Lip sync with microphone' : '用麥克風對嘴');
  doc.querySelectorAll('#ui .hint').forEach((e) => {
    if (e.firstChild && /ドラッグ/.test(e.firstChild.textContent)) e.firstChild.textContent = en ? 'Drag to move, scroll to zoom.' : '拖曳畫面移動位置，滾輪放大縮小。';
  });
  const head = doc.querySelector('.sec[data-sec="prefs"] .sechead');
  if (head) head.innerHTML = en ? 'Advanced<small>motion range, head-turn limit, mouth shapes (Japanese)</small>' : '進階調整<small>動作幅度、轉頭上限、嘴型（日文）</small>';
  const exprZh = () => doc.querySelectorAll('#exprs button').forEach((b) => {
    const zh = en ? EXPR_EN[b.dataset.name] : ZH_EXPR[b.dataset.name], tx = b.firstChild;
    if (zh && tx && tx.nodeType === 3 && tx.textContent !== zh) tx.textContent = zh;
  });
  const toggleZh = () => {
    const tg = doc.getElementById('exprtoggle'); if (!tg) return;
    const m = tg.textContent.match(/ほかの表情（(\d+)）/);
    if (m) tg.textContent = en ? `▸ More expressions (${m[1]})` : `▸ 更多表情（${m[1]}）`;
    else if (/閉じる/.test(tg.textContent)) tg.textContent = en ? '▾ Fewer expressions' : '▾ 收起表情';
  };
  exprZh(); toggleZh();
  doc.querySelector('.uihead .brand')?.firstChild && (doc.querySelector('.uihead .brand').firstChild.textContent = en ? 'Control panel' : '操作面板');
  // 狀態字會一直變，換一次不夠，所以盯著它
  const st = doc.getElementById('status');
  if (st) {
    const fix = () => { for (const [re, zh] of STATUS) if (re.test(st.textContent) && st.textContent !== zh) { st.textContent = zh; return; } };
    new MutationObserver(fix).observe(st, { childList: true, characterData: true, subtree: true });
    fix();
  }
  // 「更多表情」打開後的新按鈕、切換文字也要換
  new MutationObserver(() => { exprZh(); toggleZh(); })
    .observe(doc.getElementById('exprs').parentElement, { childList: true, subtree: true, characterData: true });
}

function setupPlayground(cfg) {
  const picker = $('[data-picker]'), stageBox = $('[data-play-stage]'), start = $('[data-play-start]');
  const openLink = $('[data-play-open]'), fullBtn = $('[data-play-full]');
  if (!picker) return;
  let current = cfg.characters[0].model, frame = null;
  const url = (m) => `engine/index.html?v=20261218124653&model=${encodeURIComponent(m)}&bg=room&mode=mouse`;

  const load = () => {
    start.remove();
    stageBox.querySelector('iframe')?.remove();
    stageBox.querySelector('.cover')?.remove();
    const cover = h('div', { class: 'cover' }, h('span', { class: 'dots' }, h('i'), h('i'), h('i')), h('span', {}, t('js.loading')));
    frame = h('iframe', { src: url(current), title: t('js.playFrame'), allow: 'camera; microphone; fullscreen' });
    stageBox.append(frame, cover);
    const ready = (tries = 0) => {
      let doc = null;
      try { doc = frame.contentDocument; } catch (e) {}
      const ok = doc && doc.querySelectorAll('#exprs button').length > 0;
      if (ok || tries > 240) {
        if (doc && ok) localizeEngine(doc, LANG);
        cover.classList.add('gone'); setTimeout(() => cover.remove(), 700);
      } else setTimeout(() => ready(tries + 1), 250);
    };
    frame.addEventListener('load', () => ready());
  };

  cfg.characters.forEach((c, i) => {
    const b = h('button', { type: 'button', class: i === 0 ? 'on' : '' }, loc(c, 'label'));
    b.addEventListener('click', () => {
      current = c.model;
      picker.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      openLink.href = url(current);
      load();
    });
    picker.append(b);
  });
  openLink.href = url(current);
  start.addEventListener('click', load);
  fullBtn.addEventListener('click', () => { (frame || stageBox).requestFullscreen?.(); });
}

function shopButtons(shop) {
  const make = (url, cls, text) =>
    url ? h('a', { class: `btn ${cls}`, href: url, target: '_blank', rel: 'noopener' }, text)
        : h('span', { class: `btn ${cls}`, 'aria-disabled': 'true', title: t('js.soon') }, LANG === 'zh' ? `${text}（${t('js.soon')}）` : `${text} (${t('js.soon')})`);
  return [make(shop.shopee, 'shopee', t('js.shopee')), make(shop.ruten, 'ruten', t('js.ruten'))];
}

// ---- 動畫 ----
// 捲到才浮上來。同一排的東西一個接一個（--i 決定延遲）
function setupReveal() {
  const groups = new Map();
  document.querySelectorAll('.reveal').forEach((el) => {
    const p = el.parentElement;
    const i = groups.get(p) || 0;
    groups.set(p, i + 1);
    el.style.setProperty('--i', i);
  });
  if (REDUCED) { document.querySelectorAll('.reveal').forEach((el) => el.classList.add('shown')); return; }
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

// 價格從 0 數上去
function countUp(el) {
  const to = +el.dataset.count;
  if (REDUCED) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 900;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(to * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// 開幕：幕拉開、首屏的字依序出現，之後首屏角色才開始載入
function openCurtain() {
  if (document.body.classList.contains('opened')) return;
  document.body.classList.add('opened');
  setTimeout(() => document.querySelectorAll('[data-count]').forEach(countUp), 500);
}

async function main() {
  if (REDUCED) document.body.classList.add('reduced');
  applyLang();
  const cfg = await (await fetch('site.json', { cache: 'no-store' })).json();

  document.querySelectorAll('[data-shop-name]').forEach((e) => (e.textContent = loc(cfg.shop, 'name')));
  document.querySelectorAll('[data-shop-buttons]').forEach((e) => e.append(...shopButtons(cfg.shop)));

  // 對照：AI 畫的分層圖。沒有對照資料時，整區和選單裡的「對照」都拿掉
  if (cfg.compare) {
    const layers = $('[data-layers]');
    for (const l of cfg.compare.layers)
      layers.append(h('figure', {}, h('img', { src: l.img, alt: l.label, loading: 'lazy' }), h('figcaption', {}, l.label)));
    $('#compare [data-live]').dataset.live = cfg.compare.model;
  } else {
    $('#compare').remove();
    $('.top nav a[href="#compare"]').remove();
  }

  // 作品
  const works = $('[data-works]');
  for (const c of cfg.characters) {
    const stage = h('div', { class: 'stage' });
    works.append(h('div', { class: 'work reveal' }, stage, h('h3', {}, loc(c, 'label')), h('p', {}, loc(c, 'note') || '')));
    mountStage(stage, c.model, { mode: 'demo', controls: true, poster: c.poster });
  }

  // 首屏：第一隻角色，純展示（不能操作）。開幕動畫跑完才開始載入；下面其他角色都要按了才載
  // 首屏下面的大展示台（config 的 feature）。沒有時整區拿掉
  if (cfg.feature) $('.feature-stage').dataset.live = cfg.feature; else $('#feature').remove();
  const hero = $('.hero-stage');
  const hc = cfg.characters.find((c) => c.model === cfg.hero) || cfg.characters[0];   // 代言角色（config 的 hero）
  hero.dataset.live = hc.model;
  document.querySelectorAll('[data-live]').forEach((s) => mountStage(s, s.dataset.live, {
    mode: s.dataset.mode || 'demo', controls: s.hasAttribute('data-exprs'),
    auto: s === hero, zoom: s === hero ? cfg.hero_zoom : undefined,   // 首屏：鏡頭拉遠一點（config 的 hero_zoom）
    poster: s === hero ? (cfg.hero_poster || hc.poster) : (cfg.characters.find((c) => c.model === s.dataset.live) || {}).poster,
  }));
  setTimeout(() => { openCurtain(); setTimeout(() => hero.start(), REDUCED ? 0 : 1100); }, REDUCED ? 0 : 1400);

  // 方案（中間那個標成推薦）
  const plans = $('[data-plans]');
  cfg.plans.forEach((p, i) => {
    plans.append(h('div', { class: `plan reveal${i === 1 ? ' pick' : ''}` },
      h('span', { class: 'tag' }, loc(p, 'tag')), h('h3', {}, loc(p, 'name')), h('div', { class: 'price' }, loc(p, 'price')),
      h('ul', {}, ...loc(p, 'items').map((x) => h('li', {}, x))), h('p', { class: 'note' }, loc(p, 'note') || '')));
  });

  setupPlayground(cfg);
  setupReveal();
  setupMobileBar(cfg);
}

// ---- 手機：作品改成左右滑；捲過首屏後，底部固定一條「到露天下單」 ----
function setupMobileBar(cfg) {
  const works = $('[data-works]');
  works.after(h('p', { class: 'swipe-hint' }, t('js.swipe')));
  if (!cfg.shop.ruten) return;
  const bar = h('div', { class: 'mbar' },
    h('span', { class: 'mbar-price' }, 'NT$100'),
    h('a', { class: 'btn ruten', href: cfg.shop.ruten, target: '_blank', rel: 'noopener' }, t('js.ruten')));
  document.body.append(bar);
  const ctas = [...document.querySelectorAll('[data-shop-buttons]')];
  const seen = new Set();
  const io = new IntersectionObserver((es) => {
    for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
    const pastHero = scrollY > innerHeight * 0.6;
    bar.classList.toggle('on', pastHero && seen.size === 0);
  });
  ctas.forEach((c) => io.observe(c));
  addEventListener('scroll', () => bar.classList.toggle('on', scrollY > innerHeight * 0.6 && seen.size === 0), { passive: true });
}

main();
