/* =========================================================
   王雪靖 21岁生日快乐 · 交互脚本
   ========================================================= */

/* ---------- 工具：随机数 / 环境 ---------- */
const rand = (a, b) => a + Math.random() * (b - a);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const UA = navigator.userAgent || "";
const isWeChat = /MicroMessenger/i.test(UA);
const isMobile = /Mobile|Android|iPhone|iPad|iPod/i.test(UA) || window.innerWidth <= 600;
if (isWeChat) document.documentElement.classList.add("is-wechat");
if (isMobile) document.documentElement.classList.add("is-mobile");

/* =========================================================
   0. 图片渐进加载（模糊占位 → 清晰）
   ========================================================= */
(function initImageReveal() {
  const placeholders = window.IMG_PLACEHOLDERS || {};
  document.querySelectorAll(".img-shell").forEach((shell) => {
    const img = shell.querySelector("img");
    if (!img) return;
    const key = (img.getAttribute("src") || "").split("/").pop();
    if (placeholders[key]) {
      shell.style.backgroundImage = `url(${placeholders[key]})`;
      shell.style.backgroundSize = "cover";
      shell.style.backgroundPosition = "center";
    }
    const done = () => {
      shell.classList.remove("is-loading");
      shell.classList.add("loaded");
      shell.style.backgroundImage = "";
    };
    if (img.complete && img.naturalWidth) done();
    else {
      shell.classList.add("is-loading");
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    }
  });
})();

/* =========================================================
   0.1 开场礼物门禁 + 彩灯
   ========================================================= */
(function initGiftGate() {
  const gate = document.getElementById("giftGate");
  const btn = document.getElementById("giftBtn");
  const box = document.getElementById("giftBox");
  const lights = document.getElementById("fairyLights");
  if (!gate || !btn) return;

  // 彩灯串
  if (lights) {
    const colors = ["#ff7eb3", "#ffd89b", "#b39bff", "#ff9ec2", "#fff"];
    for (let i = 0; i < 18; i++) {
      const bulb = document.createElement("span");
      bulb.style.setProperty("--c", colors[i % colors.length]);
      bulb.style.setProperty("--d", (i * 0.12) + "s");
      lights.appendChild(bulb);
    }
  }

  let opened = false;
  function openGift() {
    if (opened) return;
    opened = true;
    // 必须在同一次用户手势里解锁并开播，微信延迟 setTimeout 会静音
    if (typeof window.primeMusic === "function") window.primeMusic();
    if (typeof window.startMusic === "function") window.startMusic();
    box && box.classList.add("opening");
    if (typeof window.launchConfetti === "function") {
      window.launchConfetti(isMobile ? 70 : 160);
    }
    setTimeout(() => {
      gate.classList.add("done");
      document.body.classList.remove("locked");
      lights && lights.classList.add("on");
      if (typeof window.triggerBigBurst === "function") {
        window.triggerBigBurst(window.innerWidth / 2, window.innerHeight * 0.42);
      }
      setTimeout(() => gate.classList.add("gone"), 600);
    }, 650);
  }

  btn.addEventListener("click", openGift);
  box && box.addEventListener("click", openGift);
  const unlockAudio = () => {
    try {
      if (typeof window.primeMusic === "function") window.primeMusic();
    } catch (e) {}
  };
  btn.addEventListener("touchstart", unlockAudio, { passive: true });
  box && box.addEventListener("touchstart", unlockAudio, { passive: true });
  document.addEventListener("WeixinJSBridgeReady", unlockAudio, false);
  document.body.addEventListener("touchend", unlockAudio, { once: true, passive: true });
})();

/* =========================================================
   0.2 彩纸 / 烟花
   ========================================================= */
(function initConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H, pieces = [], raf = null;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#ff7eb3", "#ff5a8a", "#b39bff", "#ffd89b", "#fff", "#ff9ec2"];

  function spawn(n, mode) {
    if (reducedMotion) return;
    for (let i = 0; i < n; i++) {
      const angle = mode === "fireworks"
        ? rand(-Math.PI, 0)
        : rand(-Math.PI * 0.85, -Math.PI * 0.15);
      const speed = mode === "fireworks" ? rand(6, 14) : rand(3, 9);
      pieces.push({
        x: mode === "fireworks" ? W / 2 + rand(-40, 40) : rand(0, W),
        y: mode === "fireworks" ? H * 0.62 : -10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        g: rand(0.08, 0.18),
        w: rand(4, 9),
        h: rand(7, 14),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.25, 0.25),
        color: colors[Math.floor(Math.random() * colors.length)],
        life: rand(70, 120)
      });
    }
    if (!raf) loop();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    pieces = pieces.filter((p) => {
      p.vy += p.g;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life--;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life / 40);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      return p.life > 0 && p.y < H + 40;
    });
    if (pieces.length) raf = requestAnimationFrame(loop);
    else { raf = null; ctx.clearRect(0, 0, W, H); }
  }

  window.launchConfetti = (n = 120) => spawn(isMobile ? Math.min(n, 80) : n, "rain");
  window.launchFireworks = (n = 180) => spawn(isMobile ? Math.min(n, 100) : n, "fireworks");
})();

/* =========================================================
   1. 星空粒子背景
   ========================================================= */
(function initParticles() {
  const canvas = document.getElementById("particleCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H, stars = [];
  let raf = null;
  let visible = !document.hidden;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const density = isMobile ? 22000 : 12000;
  const STAR_COUNT = Math.min(isMobile ? 56 : 140, Math.floor((W * H) / density));
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: rand(0.4, isMobile ? 1.4 : 1.8),
      a: Math.random(),
      s: rand(0.004, 0.012),
      hue: Math.random() > 0.5 ? "rgba(255,180,210," : "rgba(190,170,255,"
    });
  }

  function draw() {
    if (!visible) { raf = null; return; }
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.a += s.s;
      const alpha = 0.35 + Math.abs(Math.sin(s.a)) * 0.65;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.hue + alpha + ")";
      if (!isMobile) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = s.hue + "0.8)";
      }
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    raf = requestAnimationFrame(draw);
  }
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible && !raf) draw();
  });
  draw();
})();

/* =========================================================
   2. 漂浮爱心 & 花瓣
   ========================================================= */
(function initFloaters() {
  const heartLayer = document.getElementById("heartsLayer");
  const petalLayer = document.getElementById("petalsLayer");
  const hearts = ["❤", "♥", "✦", "♡"];
  const colors = ["#ff7eb3", "#ff5a8a", "#b39bff", "#ffd89b", "#ff9ec2"];

  function spawnHeart() {
    if (document.hidden) return;
    const el = document.createElement("div");
    el.className = "float-heart";
    el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    el.style.left = rand(0, 100) + "vw";
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    el.style.fontSize = rand(12, isMobile ? 22 : 28) + "px";
    el.style.animationDuration = rand(7, 14) + "s";
    el.style.opacity = rand(0.5, 0.95);
    heartLayer.appendChild(el);
    setTimeout(() => el.remove(), 15000);
  }
  function spawnPetal() {
    if (document.hidden) return;
    const el = document.createElement("div");
    el.className = "petal";
    el.style.left = rand(0, 100) + "vw";
    el.style.animationDuration = rand(9, 16) + "s";
    el.style.background = `linear-gradient(135deg, ${colors[Math.floor(Math.random()*colors.length)]}, #fff)`;
    petalLayer.appendChild(el);
    setTimeout(() => el.remove(), 17000);
  }
  if (reducedMotion) return;
  setInterval(spawnHeart, isMobile ? 1800 : 900);
  setInterval(spawnPetal, isMobile ? 2600 : 1400);
  for (let i = 0; i < (isMobile ? 2 : 5); i++) setTimeout(spawnHeart, i * 400);
  for (let i = 0; i < (isMobile ? 1 : 3); i++) setTimeout(spawnPetal, i * 600);
})();

/* =========================================================
   3. 点击爱心爆炸
   ========================================================= */
(function initBurst() {
  const layer = document.getElementById("burstLayer");
  if (!layer) return;
  const emojis = ["❤", "♥", "✦", "✨", "💖"];
  document.addEventListener("click", (e) => {
    if (e.target.closest(".mobile-nav, .nav, .music-btn, .lb-close")) return;
    const cx = e.clientX, cy = e.clientY;
    const n = isMobile ? 5 : 10;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("div");
      el.className = "burst";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = cx + "px";
      el.style.top = cy + "px";
      const angle = (Math.PI * 2 * i) / n + rand(-0.3, 0.3);
      const dist = rand(40, isMobile ? 80 : 110);
      el.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      el.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      el.style.color = ["#ff7eb3", "#ff5a8a", "#b39bff", "#ffd89b"][i % 4];
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  });
})();

/* =========================================================
   4. 信封惊喜揭幕
   ========================================================= */
(function initEnvelope() {
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("openBtn");
  const heroContent = document.getElementById("heroContent");
  let opened = false;

  function open() {
    if (opened) return;
    opened = true;
    primeMusic();
    startMusic();
    envelope.classList.add("opened");
    openBtn.classList.add("hidden");
    setTimeout(() => {
      heroContent.classList.add("show");
      triggerBigBurst(window.innerWidth / 2, window.innerHeight / 2);
      if (typeof window.launchConfetti === "function") window.launchConfetti(140);
    }, 650);
  }
  envelope.addEventListener("click", open);
  openBtn.addEventListener("click", open);
  openBtn.addEventListener("touchstart", () => primeMusic(), { passive: true });

  // 全局大爆炸
  window.triggerBigBurst = function (cx, cy) {
    const layer = document.getElementById("burstLayer");
    if (!layer) return;
    const emojis = ["❤", "♥", "✦", "✨", "💖", "🌟"];
    const count = isMobile ? 12 : 26;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "burst";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = cx + "px";
      el.style.top = cy + "px";
      el.style.fontSize = rand(18, isMobile ? 28 : 34) + "px";
      const angle = Math.random() * Math.PI * 2;
      const dist = rand(60, isMobile ? 140 : 220);
      el.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      el.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      el.style.color = ["#ff7eb3", "#ff5a8a", "#b39bff", "#ffd89b", "#fff"][i % 5];
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    }
  };
})();

/* =========================================================
   5. 导航：滚动隐藏/显示
   ========================================================= */
(function initNav() {
  const nav = document.getElementById("nav");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y > 120 && y > lastY) nav.style.top = "-80px";
    else nav.style.top = "18px";
    lastY = y;
  });
})();

/* =========================================================
   6. 滚动入场动画
   ========================================================= */
(function initReveal() {
  const els = document.querySelectorAll(".section-head, .wall-grid, .bond-list, .danmaku-stage, .game-board, .wish-layout, .letter, .cake-stage, .secret-stage, .quotes, .lantern-stage");
  els.forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

/* =========================================================
   6.1 浪漫短句轮播
   ========================================================= */
(function initQuotes() {
  const items = Array.from(document.querySelectorAll(".quote-item"));
  const dotsWrap = document.getElementById("quoteDots");
  if (items.length < 2) return;
  items.forEach((_, i) => {
    const d = document.createElement("i");
    if (i === 0) d.classList.add("on");
    dotsWrap && dotsWrap.appendChild(d);
  });
  const dots = dotsWrap ? Array.from(dotsWrap.children) : [];
  let idx = 0;
  setInterval(() => {
    items[idx].classList.remove("active");
    if (dots[idx]) dots[idx].classList.remove("on");
    idx = (idx + 1) % items.length;
    items[idx].classList.add("active");
    if (dots[idx]) dots[idx].classList.add("on");
  }, 3200);
})();

/* =========================================================
   6.2 隐藏惊喜盒
   ========================================================= */
(function initTreasure() {
  const btn = document.getElementById("treasureBtn");
  const reveal = document.getElementById("secretReveal");
  if (!btn || !reveal) return;
  let opened = false;
  btn.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    btn.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    btn.querySelector(".treasure-label").textContent = "已开启";
    reveal.hidden = false;
    if (typeof window.launchConfetti === "function") window.launchConfetti(100);
    const rect = btn.getBoundingClientRect();
    if (typeof window.triggerBigBurst === "function") {
      window.triggerBigBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  });
})();

/* =========================================================
   7. 猜拳小游戏
   ========================================================= */
(function initGame() {
  const choices = ["rock", "scissors", "paper"];
  const emojiMap = { rock: "✊", scissors: "✌️", paper: "✋" };
  const nameMap = { rock: "石头", scissors: "剪刀", paper: "布" };
  const handYou = document.getElementById("handYou");
  const handHim = document.getElementById("handHim");
  const emojiYou = handYou.querySelector(".hand-emoji");
  const emojiHim = handHim.querySelector(".hand-emoji");
  const resultEl = document.getElementById("gameResult");
  const scoreYouEl = document.getElementById("scoreYou");
  const scoreHimEl = document.getElementById("scoreHim");
  const resetBtn = document.getElementById("gameReset");
  const btns = document.querySelectorAll(".choice-btn");

  let scoreYou = 0, scoreHim = 0;
  let locked = false;

  // 赢：爱心爆炸 + 浪漫文案
  const winWords = [
    "你赢啦！生日女孩今日无敌 ❤",
    "恭喜获胜！奖励一个爱心抱抱 ✦",
    "赢了！今天的幸运全是你的 🌟",
    "小熊甘拜下风，愿你心想事成 💖"
  ];
  const loseWords = [
    "没关系，今天输赢都不重要 ♡",
    "输了也有糖吃，你永远被偏爱 ✦",
    "别灰心，下一把一定赢！我给你加油 ❤",
    "生日这天，怎么玩都可爱 🌟"
  ];
  const drawWords = ["心有灵犀！再来一把 ✦", "平局！默契满分 ❤"];

  function judge(you, him) {
    if (you === him) return "draw";
    if ((you === "rock" && him === "scissors") ||
        (you === "scissors" && him === "paper") ||
        (you === "paper" && him === "rock")) return "win";
    return "lose";
  }

  function play(you) {
    if (locked) return;
    locked = true;
    resultEl.textContent = "对手正在思考出招…";

    // 摇晃动画
    handYou.classList.remove("shake"); void handYou.offsetWidth; handYou.classList.add("shake");
    handHim.classList.remove("shake"); void handHim.offsetWidth; handHim.classList.add("shake");

    let count = 0;
    const roll = setInterval(() => {
      const r = choices[Math.floor(Math.random() * 3)];
      emojiYou.textContent = emojiMap.rock;
      emojiHim.textContent = emojiMap.rock;
      count++;
      if (count > 8) {
        clearInterval(roll);
        const him = choices[Math.floor(Math.random() * 3)];
        emojiYou.textContent = emojiMap[you];
        emojiHim.textContent = emojiMap[him];
        const res = judge(you, him);
        finish(res, you, him);
      }
    }, 90);
  }

  function finish(res, you, him) {
    if (res === "win") {
      scoreYou++;
      scoreYouEl.textContent = scoreYou;
      resultEl.textContent = winWords[Math.floor(Math.random() * winWords.length)];
      const rect = document.querySelector(".game-arena").getBoundingClientRect();
      triggerBigBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    } else if (res === "lose") {
      scoreHim++;
      scoreHimEl.textContent = scoreHim;
      resultEl.textContent = loseWords[Math.floor(Math.random() * loseWords.length)];
      // 输了也有小彩蛋：飘出几个爱心
      const rect = document.querySelector(".game-arena").getBoundingClientRect();
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          const layer = document.getElementById("burstLayer");
          const el = document.createElement("div");
          el.className = "burst";
          el.textContent = ["❤", "♡", "✦"][i % 3];
          el.style.left = rect.left + rect.width / 2 + "px";
          el.style.top = rect.top + rect.height / 2 + "px";
          el.style.color = "#ffd89b";
          const a = Math.random() * Math.PI * 2;
          el.style.setProperty("--dx", Math.cos(a) * 80 + "px");
          el.style.setProperty("--dy", Math.sin(a) * 80 - 30 + "px");
          layer.appendChild(el);
          setTimeout(() => el.remove(), 1000);
        }, i * 80);
      }
    } else {
      resultEl.textContent = drawWords[Math.floor(Math.random() * drawWords.length)];
    }
    setTimeout(() => { locked = false; }, 300);
  }

  btns.forEach(btn => btn.addEventListener("click", () => play(btn.dataset.choice)));
  resetBtn.addEventListener("click", () => {
    scoreYou = scoreHim = 0;
    scoreYouEl.textContent = 0; scoreHimEl.textContent = 0;
    emojiYou.textContent = "✊"; emojiHim.textContent = "✊";
    resultEl.textContent = "选择你的出招，开始对战 →";
  });
})();

/* =========================================================
   8. 打字机祝福
   ========================================================= */
(function initLetter() {
  const body = document.getElementById("letterBody");
  const cursor = document.getElementById("letterCursor");
  // token 列表：{t:文本} 普通；{t:文本, hl:true} 高亮；换行用 "\n"
  const content = [
    { t: "雪靖：" }, { t: "\n" },
    { t: "见字如面。" }, { t: "\n" },
    { t: "今天是 " }, { t: "12 月 6 日", hl: true }, { t: "，你 " }, { t: "21 岁", hl: true }, { t: " 的生日。" }, { t: "\n" },
    { t: "想了很久要送你什么，最后决定把一整片浪漫，都装进这个小小的网页里——从林~夕到你。" }, { t: "\n\n" },
    { t: "知道你心里有一束光，我把它折进照片墙正中央——" }, { t: "\n" },
    { t: "牌子上写着：" }, { t: "「王雪靖，生日快乐」", hl: true }, { t: "。" }, { t: "\n" },
    { t: "这一句，是我今天最想亲手交给你的话。" }, { t: "\n\n" },
    { t: "21 岁，是很美好的年纪。" }, { t: "\n" },
    { t: "愿你有追逐光的勇气，也永远被光温柔以待。" }, { t: "\n" },
    { t: "愿你天天开心，想吃的都能吃到，想见的人都能见到。" }, { t: "\n" },
    { t: "愿你的每一个愿望，都有人认真倾听；每一次眼泪，都有人替你擦干。" }, { t: "\n\n" },
    { t: "新的一岁，要更爱自己一点。" }, { t: "\n" },
    { t: "你值得世间所有的美好，值得被捧在手心里，值得一场又一场的惊喜。" }, { t: "\n\n" },
    { t: "雪靖，生日快乐。" }, { t: "\n" },
    { t: "往后余生，愿你 " }, { t: "所求皆如愿，所行化坦途", hl: true }, { t: "。" }, { t: "\n" },
    { t: "而我，会一直在你身边，像今天这样，为你举牌，支持你、陪伴你。" }, { t: "❤", hl: true }
  ];

  let started = false;
  let li = 0, ci = 0, html = "";
  function typeNext() {
    if (li >= content.length) {
      cursor.style.display = "none";
      return;
    }
    const item = content[li];
    if (ci === 0 && item.hl) html += '<span class="hl">';
    if (ci < item.t.length) {
      const ch = item.t[ci++];
      html += ch === "\n" ? "<br>" : ch;
      body.innerHTML = html + (item.hl && ci < item.t.length ? "" : "");
      // 保持高亮 span 闭合状态正确
      if (item.hl) {
        // 重新渲染：简单处理，整段输出
      }
      body.innerHTML = renderHtml();
      setTimeout(typeNext, item.t.length > 0 ? 70 : 0);
    } else {
      if (item.hl) html += "</span>";
      li++; ci = 0;
      setTimeout(typeNext, item.t === "\n" || item.t === "\n\n" ? 120 : 30);
    }
  }
  // 用一个干净的渲染：基于已完成 tokens + 当前正在打的 token
  function renderHtml() {
    let out = "";
    for (let i = 0; i < li; i++) {
      const it = content[i];
      const txt = it.t.replace(/\n/g, "<br>");
      out += it.hl ? `<span class="hl">${txt}</span>` : txt;
    }
    if (li < content.length) {
      const it = content[li];
      const typed = it.t.slice(0, ci).replace(/\n/g, "<br>");
      out += it.hl ? `<span class="hl">${typed}</span>` : typed;
    }
    return out;
  }

  // 滚动到祝福区域时开始打字
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting && !started) {
        started = true;
        typeNext();
        io.disconnect();
      }
    });
  }, { threshold: 0.35 });
  io.observe(document.getElementById("wishes"));
})();

/* =========================================================
   9. 蛋糕吹蜡烛
   ========================================================= */
(function initCake() {
  const candles = document.querySelectorAll(".candle");
  const tip = document.getElementById("cakeTip");
  const finalEl = document.getElementById("cakeFinal");
  let lit = candles.length;

  candles.forEach(c => {
    c.addEventListener("click", () => {
      if (c.classList.contains("out")) return;
      c.classList.add("out");
      lit--;
      // 小烟雾效果
      const rect = c.getBoundingClientRect();
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          const layer = document.getElementById("burstLayer");
          const el = document.createElement("div");
          el.className = "burst";
          el.textContent = "·";
          el.style.left = rect.left + rect.width / 2 + "px";
          el.style.top = rect.top + "px";
          el.style.fontSize = "28px";
          el.style.color = "rgba(255,255,255,.7)";
          const a = -Math.PI / 2 + rand(-0.6, 0.6);
          el.style.setProperty("--dx", Math.cos(a) * 50 + "px");
          el.style.setProperty("--dy", Math.sin(a) * 60 + "px");
          layer.appendChild(el);
          setTimeout(() => el.remove(), 1000);
        }, i * 60);
      }
      if (lit === 0) {
        tip.style.opacity = "0";
        setTimeout(() => {
          finalEl.classList.add("show");
          triggerBigBurst(window.innerWidth / 2, window.innerHeight / 2);
          if (typeof window.launchFireworks === "function") window.launchFireworks(220);
          if (typeof window.launchConfetti === "function") {
            setTimeout(() => window.launchConfetti(120), 350);
          }
        }, 500);
      }
    });
  });
})();

/* =========================================================
   10. 生日快乐歌（Web Audio 合成，无需外部音频文件）
   ========================================================= */
let audioCtx = null, musicTimer = null, isPlaying = false;
const musicBtn = document.getElementById("musicBtn");

function getCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error("AudioContext unavailable");
    audioCtx = new AC();
  }
  return audioCtx;
}

// Happy Birthday 旋律 [频率, 时长(拍)]
const NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
  A4: 440.00, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99
};
const melody = [
  ["G4",0.75],["G4",0.25],["A4",1],["G4",1],["C5",1],["B4" in NOTES? "B4":"Bb4",2],
  ["G4",0.75],["G4",0.25],["A4",1],["G4",1],["D5",1],["C5",2],
  ["G4",0.75],["G4",0.25],["G5",1],["E5",1],["C5",1],["B4" in NOTES? "B4":"Bb4",1],["A4",2],
  ["F4",0.75],["F4",0.25],["E5",1],["C5",1],["D5",1],["C5",2]
];
// 补上 B4
NOTES.B4 = 493.88;

function playNote(ctx, freq, start, dur) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
  gain.gain.linearRampToValueAtTime(0.18, start + dur * 0.6);
  gain.gain.linearRampToValueAtTime(0, start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function scheduleMelody() {
  const ctx = getCtx();
  const beat = 0.42; // 每拍秒数
  let t = ctx.currentTime + 0.1;
  melody.forEach(([n, b]) => {
    const freq = NOTES[n] || NOTES.C4;
    playNote(ctx, freq, t, b * beat * 0.95);
    t += b * beat;
  });
  // 循环：整首结束后间隔 1.2s 再放
  const total = melody.reduce((s, [, b]) => s + b * beat, 0);
  musicTimer = setTimeout(() => { if (isPlaying) scheduleMelody(); }, (total + 1.2) * 1000);
}

function primeMusic() {
  try {
    const ctx = getCtx();
    // 微信/iOS：用极短静音 buffer 解锁音频管线
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    if (source.start) source.start(0);
    else if (source.noteOn) source.noteOn(0);
    if (ctx.state === "suspended") ctx.resume();
  } catch (e) {}
}

function startMusic() {
  if (isPlaying) return;
  isPlaying = true;
  if (musicBtn) {
    musicBtn.classList.add("playing");
    const tip = musicBtn.querySelector(".music-tip");
    if (tip) tip.textContent = "生日快乐歌 播放中";
  }
  try {
    primeMusic();
    const ctx = getCtx();
    const kick = () => {
      if (!isPlaying) return;
      if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
      scheduleMelody();
    };
    if (ctx.state === "suspended") {
      ctx.resume().then(kick).catch(kick);
    } else {
      kick();
    }
  } catch (e) {
    isPlaying = false;
    console.warn("音乐播放失败", e);
  }
}
function stopMusic() {
  isPlaying = false;
  if (musicBtn) {
    musicBtn.classList.remove("playing");
    const tip = musicBtn.querySelector(".music-tip");
    if (tip) tip.textContent = "生日快乐歌";
  }
  if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
}

if (musicBtn) {
  musicBtn.addEventListener("click", () => {
    if (isPlaying) stopMusic(); else startMusic();
  });
}
window.primeMusic = primeMusic;
window.startMusic = startMusic;

/* =========================================================
   10. 照片墙灯箱（点击放大查看高清原图）
   ========================================================= */
(function initLightbox() {
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbClose = document.getElementById("lbClose");
  if (!lb || !lbImg) return;
  function open(src) {
    lbImg.src = src;
    lb.classList.add("show");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function close() {
    lb.classList.remove("show");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  document.querySelectorAll(".wall-item").forEach(item => {
    item.addEventListener("click", () => {
      const prefer = item.dataset.full;
      const fallback = item.dataset.fullFallback || prefer;
      // 优先 webp，失败回退 jpg
      const test = new Image();
      test.onload = () => open(prefer);
      test.onerror = () => open(fallback);
      test.src = prefer;
    });
  });
  lbClose.addEventListener("click", close);
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();

/* =========================================================
   11. 弹幕祝福墙
   ========================================================= */
(function initDanmaku() {
  const stage = document.getElementById("danmakuStage");
  if (!stage) return;
  const messages = [
    "雪靖生日快乐呀～",
    "21岁也要闪闪发光✨",
    "愿你被世界温柔以待",
    "新的一岁万事胜意",
    "生日快乐！天天开心！",
    "今天专属你的举牌📸",
    "愿所有美好都奔向你",
    "21岁，未来可期",
    "雪靖要幸福哦～",
    "岁岁常欢愉，年年皆胜意",
    "生日快乐，我的女孩",
    "愿你眼里有光，心中有爱",
    "新一岁继续闪闪发光吧",
    "你值得一场又一场惊喜",
    "所求皆如愿 · 所行化坦途",
    "心愿灯都替你点亮啦✦",
    "21盏祝福，一盏也不少",
    "点亮的光，都会护着你"
  ];
  const colors = ["s1", "s2", "s3", "s4"];
  function spawn() {
    const el = document.createElement("div");
    el.className = "danmaku " + colors[Math.floor(Math.random() * colors.length)];
    el.textContent = messages[Math.floor(Math.random() * messages.length)];
    el.style.left = "100%";
    el.style.top = (Math.random() * (stage.clientHeight - 50)) + "px";
    const dur = 9 + Math.random() * 7;
    el.style.animation = "danmakuMove " + dur + "s linear forwards";
    stage.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
  for (let i = 0; i < (isMobile ? 3 : 6); i++) setTimeout(spawn, i * 700);
  setInterval(spawn, isMobile ? 2200 : 1400);
})();

/* =========================================================
   12. 点亮心愿灯（满 21 完成）
   ========================================================= */
(function initLanterns() {
  const grid = document.getElementById("lanternGrid");
  const progress = document.getElementById("lanternProgress");
  const toast = document.getElementById("lanternToast");
  const done = document.getElementById("lanternDone");
  if (!grid || !progress) return;

  const GOAL = 21;
  const COUNT = isMobile ? 12 : 16;
  const wishes = [
    "愿你被温柔以待",
    "愿你天天开心",
    "愿你所爱自由",
    "愿你勇敢开篇",
    "愿你闪闪发光",
    "愿你被认真喜欢",
    "愿你心安踏实",
    "愿你事事顺意",
    "愿你遇见美好",
    "愿你笑口常开",
    "愿你不被定义",
    "愿你忠于热爱",
    "愿你有人举牌",
    "愿你被世界接住",
    "愿你晚安好梦",
    "愿你21岁精彩"
  ];

  let litCount = 0;
  let finished = false;
  let toastTimer = null;

  function updateProgress() {
    const b = progress.querySelector("b");
    if (b) b.textContent = String(litCount);
  }

  function showToast(text) {
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 1200);
  }

  function spawnBubble(btn, text) {
    const bubble = document.createElement("span");
    bubble.className = "lantern-bubble";
    bubble.textContent = text;
    btn.appendChild(bubble);
    setTimeout(() => bubble.remove(), 1200);
  }

  function resetLantern(btn) {
    btn.classList.remove("lit", "rising");
    btn.disabled = false;
  }

  function complete() {
    if (finished) return;
    finished = true;
    if (done) done.hidden = false;
    showToast("21 岁的心愿都点亮了");
    if (typeof window.launchConfetti === "function") {
      window.launchConfetti(isMobile ? 60 : 110);
    }
  }

  function onLight(btn) {
    if (finished || btn.disabled) return;
    btn.disabled = true;
    btn.classList.add("lit");
    litCount += 1;
    updateProgress();
    const wish = wishes[Math.floor(Math.random() * wishes.length)];
    spawnBubble(btn, wish);
    showToast(wish);

    if (litCount >= GOAL) {
      complete();
      return;
    }

    // 灯笼可循环复用：升起后复位再点
    setTimeout(() => btn.classList.add("rising"), 280);
    setTimeout(() => resetLantern(btn), 1300);
  }

  for (let i = 0; i < COUNT; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lantern";
    btn.setAttribute("aria-label", "点亮心愿灯");
    btn.innerHTML = '<span class="lantern-cap"></span><span class="lantern-glow"></span><span class="lantern-body"></span>';
    btn.style.animationDelay = (i * 0.04) + "s";
    btn.addEventListener("click", () => onLight(btn));
    grid.appendChild(btn);
  }
  updateProgress();
})();

/* =========================================================
   13. 手机底栏导航高亮 + 锚点滚动（适配微信顶/底栏）
   ========================================================= */
(function initMobileNav() {
  const nav = document.getElementById("mobileNav");
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll("a[href^='#']"));
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function offsetY() {
    return 12;
  }

  links.forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.pageYOffset - offsetY();
      window.scrollTo({ top, behavior: "smooth" });
      links.forEach((l) => l.classList.remove("active"));
      a.classList.add("active");
    });
  });

  function syncActive() {
    const probe = window.innerHeight * 0.28;
    let current = sections[0];
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= probe) current = sec;
    }
    links.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current.id);
    });
  }
  syncActive();
  window.addEventListener("scroll", syncActive, { passive: true });
})();
