/**
 * 彩蛋配置：可替换搞怪图片与文案
 */
const EGG_CONFIG = {
  image: "imgs/7e393d36d2aa63663d23af3b30d98748.jpg",
  title: "🎉 彩蛋解锁！",
  message: "你按出了 Konami 秘籍——欢迎来到隐藏模式！",
  pixelDuration: 8000,
};

const KONAMI_SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const KONAMI_WORD = "konami";

let konamiIndex = 0;
let wordIndex = 0;
let isActive = false;
let modalEl = null;

const DOUBLE_TAP_MS = 400;
const DOUBLE_TAP_DIST = 48;

export function initEasterEgg() {
  document.addEventListener("keydown", onKeyDown);
  createModal();
  initDoubleTapTriggers();
}

/** 个人简介区等：快速双击 / 双指连点触发（移动端友好） */
function initDoubleTapTriggers() {
  const zones = document.querySelectorAll("[data-egg-trigger]");
  zones.forEach((zone) => bindDoubleTap(zone));
}

function bindDoubleTap(zone) {
  let lastTap = 0;
  let lastX = 0;
  let lastY = 0;
  let ignoreClick = false;

  function shouldIgnore(target) {
    return !!target.closest("a, button, input, textarea, select, label, .egg-modal");
  }

  function onDoubleTap(clientX, clientY, e) {
    const now = Date.now();
    const near = Math.hypot(clientX - lastX, clientY - lastY) < DOUBLE_TAP_DIST;

    if (now - lastTap < DOUBLE_TAP_MS && near) {
      lastTap = 0;
      lastX = 0;
      lastY = 0;
      if (e?.cancelable) e.preventDefault();
      ignoreClick = true;
      setTimeout(() => {
        ignoreClick = false;
      }, 500);
      triggerEasterEgg();
      return;
    }

    lastTap = now;
    lastX = clientX;
    lastY = clientY;
  }

  zone.addEventListener(
    "touchend",
    (e) => {
      if (shouldIgnore(e.target)) return;
      const t = e.changedTouches[0];
      if (!t) return;
      onDoubleTap(t.clientX, t.clientY, e);
    },
    { passive: false }
  );

  zone.addEventListener("dblclick", (e) => {
    if (shouldIgnore(e.target)) return;
    e.preventDefault();
    triggerEasterEgg();
  });

  zone.addEventListener("click", (e) => {
    if (ignoreClick && e.detail === 1) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
}

function onKeyDown(e) {
  if (isTypingInField()) return;

  const key = e.key;

  if (key.length === 1) {
    const ch = key.toLowerCase();
    if (ch === KONAMI_WORD[wordIndex]) {
      wordIndex++;
      if (wordIndex >= KONAMI_WORD.length) {
        wordIndex = 0;
        triggerEasterEgg();
        return;
      }
    } else {
      wordIndex = ch === "k" ? 1 : 0;
    }
  }

  const expected = KONAMI_SEQUENCE[konamiIndex];
  const match =
    key === expected ||
    (expected === "b" && key.toLowerCase() === "b") ||
    (expected === "a" && key.toLowerCase() === "a");

  if (match) {
    konamiIndex++;
    if (konamiIndex >= KONAMI_SEQUENCE.length) {
      konamiIndex = 0;
      triggerEasterEgg();
    }
  } else {
    konamiIndex =
      key === KONAMI_SEQUENCE[0] || key.toLowerCase() === KONAMI_SEQUENCE[0] ? 1 : 0;
  }
}

function isTypingInField() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
}

function triggerEasterEgg() {
  if (isActive) return;
  isActive = true;

  document.body.classList.add("is-pixel-mode");
  launchConfetti();
  showModal();

  setTimeout(() => {
    document.body.classList.remove("is-pixel-mode");
    isActive = false;
  }, EGG_CONFIG.pixelDuration);
}

function createModal() {
  modalEl = document.createElement("div");
  modalEl.className = "egg-modal";
  modalEl.setAttribute("hidden", "");
  modalEl.innerHTML = `
    <div class="egg-modal__backdrop" data-egg-close></div>
    <div class="egg-modal__card" role="dialog" aria-labelledby="eggTitle" aria-modal="true">
      <button type="button" class="egg-modal__close" data-egg-close aria-label="关闭">×</button>
      <img class="egg-modal__img" src="" alt="彩蛋照片" width="320" height="240" />
      <h3 class="egg-modal__title" id="eggTitle"></h3>
      <p class="egg-modal__msg"></p>
    </div>
  `;
  document.body.appendChild(modalEl);

  modalEl.querySelectorAll("[data-egg-close]").forEach((el) => {
    el.addEventListener("click", hideModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl?.classList.contains("is-open")) hideModal();
  });
}

function showModal() {
  if (!modalEl) return;
  const img = modalEl.querySelector(".egg-modal__img");
  const title = modalEl.querySelector(".egg-modal__title");
  const msg = modalEl.querySelector(".egg-modal__msg");

  img.src = EGG_CONFIG.image;
  title.textContent = EGG_CONFIG.title;
  msg.textContent = EGG_CONFIG.message;

  modalEl.removeAttribute("hidden");
  requestAnimationFrame(() => modalEl.classList.add("is-open"));
}

function hideModal() {
  if (!modalEl) return;
  modalEl.classList.remove("is-open");
  setTimeout(() => modalEl.setAttribute("hidden", ""), 300);
}

function launchConfetti() {
  const canvas = document.createElement("canvas");
  canvas.className = "egg-confetti";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const colors = ["#4a7fd4", "#8bb4e8", "#e2a9a0", "#6c8f9c", "#ffd166", "#06d6a0"];
  const particles = Array.from({ length: 140 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h - h,
    r: 4 + Math.random() * 6,
    vx: (Math.random() - 0.5) * 3,
    vy: 2 + Math.random() * 4,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.2,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: Math.random() > 0.5 ? "rect" : "circle",
  }));

  let frame = 0;
  const maxFrames = 220;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resize);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vr;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    frame++;
    if (frame < maxFrames) {
      requestAnimationFrame(draw);
    } else {
      window.removeEventListener("resize", resize);
      canvas.remove();
    }
  }

  draw();
}
