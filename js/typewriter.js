const ROLES = ["设计师", "程序员", "摄影爱好者", "冶金学子", "前端开发者"];

const TYPE_MS = 95;
const DELETE_MS = 55;
const PAUSE_AFTER_TYPE = 2200;
const PAUSE_AFTER_DELETE = 400;

export function initTypewriter() {
  const el = document.getElementById("heroTypewriter");
  const cursor = document.querySelector(".hero__cursor");
  if (!el) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = ROLES[0];
    cursor?.classList.add("is-hidden");
    return;
  }

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let timer = null;

  function tick() {
    const current = ROLES[roleIndex];

    if (!isDeleting) {
      el.textContent = current.slice(0, charIndex + 1);
      charIndex++;

      if (charIndex === current.length) {
        timer = setTimeout(() => {
          isDeleting = true;
          tick();
        }, PAUSE_AFTER_TYPE);
        return;
      }
      timer = setTimeout(tick, TYPE_MS);
    } else {
      el.textContent = current.slice(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % ROLES.length;
        timer = setTimeout(tick, PAUSE_AFTER_DELETE);
        return;
      }
      timer = setTimeout(tick, DELETE_MS);
    }
  }

  tick();

  return () => clearTimeout(timer);
}
