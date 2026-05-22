import { initCarousel } from "./carousel.js";
import { initChat } from "./chat.js";
import { initTypewriter } from "./typewriter.js";
import { initTimeCapsule } from "./timecapsule.js";
import { initEasterEgg } from "./easter-egg.js";

initCarousel();
initChat();
initTypewriter();
initTimeCapsule();
initEasterEgg();

/* 区块进入视口时淡入上浮 */
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
);
revealEls.forEach((el) => revealObserver.observe(el));
