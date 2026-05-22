/**
 * 时间胶囊配置
 * collegeStartDate：大学入学日期（YYYY-MM-DD）
 * collegeMilestoneDays：进度条满格对应的天数（默认 365，可改为四年制等）
 */
export const CAPSULE_CONFIG = {
  collegeStartDate: "2025-09-01",
  collegeMilestoneDays: 365,
};

export function initTimeCapsule() {
  const yearEl = document.getElementById("capsuleYear");
  const yearPercentEl = document.getElementById("yearPercent");
  const yearFillEl = document.getElementById("yearProgressFill");
  const yearBarEl = document.getElementById("yearProgressBar");
  const yearMetaEl = document.getElementById("yearMeta");

  const codeDaysEl = document.getElementById("codeDays");
  const codeFillEl = document.getElementById("codeProgressFill");
  const codeBarEl = document.getElementById("codeProgressBar");
  const codeMetaEl = document.getElementById("codeMeta");

  if (!yearFillEl || !codeFillEl) return;

  const now = new Date();
  const year = now.getFullYear();

  if (yearEl) yearEl.textContent = String(year);

  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year + 1, 0, 1);
  const msInYear = yearEnd - yearStart;
  const msElapsed = now - yearStart;
  const yearPercent = (msElapsed / msInYear) * 100;
  const dayOfYear = Math.floor(msElapsed / 86400000) + 1;
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const daysLeft = daysInYear - dayOfYear;

  const percentText = `${yearPercent.toFixed(1)}%`;
  if (yearPercentEl) yearPercentEl.textContent = percentText;
  if (yearMetaEl) {
    yearMetaEl.textContent = `第 ${dayOfYear} 天 · 还剩 ${daysLeft} 天`;
  }
  if (yearBarEl) {
    yearBarEl.setAttribute("aria-valuenow", yearPercent.toFixed(1));
    yearBarEl.setAttribute("aria-label", `${year} 年已过去 ${percentText}`);
  }

  requestAnimationFrame(() => {
    yearFillEl.style.width = `${yearPercent}%`;
  });

  const collegeDays = daysSince(CAPSULE_CONFIG.collegeStartDate);
  const milestone = CAPSULE_CONFIG.collegeMilestoneDays;
  const codePercent = Math.min(100, (collegeDays / milestone) * 100);

  if (codeDaysEl) codeDaysEl.textContent = String(collegeDays);
  if (codeMetaEl) {
    const remain = Math.max(0, milestone - collegeDays);
    codeMetaEl.textContent =
      remain > 0
        ? `${CAPSULE_CONFIG.collegeStartDate} 入学 · 距 ${milestone} 天刻度还差 ${remain} 天`
        : `${CAPSULE_CONFIG.collegeStartDate} 入学 · 大学生活已超越 ${milestone} 天 🎉`;
  }
  if (codeBarEl) {
    codeBarEl.setAttribute("aria-valuenow", String(collegeDays));
    codeBarEl.setAttribute("aria-valuemax", String(milestone));
    codeBarEl.setAttribute("aria-label", `大学生活第 ${collegeDays} 天`);
  }

  requestAnimationFrame(() => {
    codeFillEl.style.width = `${codePercent}%`;
  });
}

function daysSince(dateStr) {
  const start = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - start) / 86400000);
  return Math.max(1, diff + 1);
}

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}
