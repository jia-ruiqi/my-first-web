/**
 * AI 配置：mode 为 "mock"（默认）或 "openai"
 * 使用 OpenAI 时填写 apiKey 与 endpoint
 */
export const AI_CONFIG = {
  mode: "mock",
  apiKey: "",
  endpoint: "https://api.openai.com/v1/chat/completions",
  model: "gpt-3.5-turbo",
};

const AI_AVATAR_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="#4a7fd4" stroke-width="1.5"><rect x="5" y="9" width="14" height="10" rx="2"/><circle cx="9.5" cy="13" r="1" fill="#4a7fd4"/><circle cx="14.5" cy="13" r="1" fill="#4a7fd4"/><path d="M12 9V6M9 6h6"/></svg>`;

const MOCK_REPLIES = {
  介绍一下博主: "博主是一位热爱记录生活的创作者，这个网站是他的「数字花园」——集个人简介、精选照片与 AI 助手于一体，简洁而温暖。",
  推荐一张照片: "轮播里第二张城市光影很适合做封面：构图稳定、色调偏冷，很有电影感。你也可以根据季节替换自己的作品。",
  这个网站是做什么的: "这是一个极简风格的个人主页：顶部是自我介绍，中间展示生活与作品照片，下方是可以随时聊天的 AI 助手，底部是社交链接。",
  default: [
    "很高兴和你聊天！有什么关于摄影、设计或这个网站的问题，都可以问我。",
    "这是个很不错的想法。如果是视觉创作，建议先确定一个统一的色调，会让作品集更有辨识度。",
    "感谢你的消息！当前为演示模式，在 js/chat.js 中配置 API Key 即可接入真实大模型。",
  ],
};

const STREAM_MS = 18;
let isBusy = false;

export function initChat() {
  const messagesEl = document.getElementById("chatMessages");
  const welcomeEl = document.getElementById("chatWelcome");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("chatSend");
  const resetBtn = document.getElementById("chatReset");

  if (!messagesEl || !input || !form) return;

  document.querySelectorAll(".chat-quick__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.dataset.prompt;
      if (prompt && !isBusy) sendMessage(prompt, { messagesEl, welcomeEl, input, sendBtn });
    });
  });

  input.addEventListener("input", () => {
    sendBtn.disabled = !input.value.trim() || isBusy;
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !sendBtn.disabled) form.requestSubmit();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || isBusy) return;
    sendMessage(text, { messagesEl, welcomeEl, input, sendBtn });
  });

  resetBtn?.addEventListener("click", () => resetChat(messagesEl, welcomeEl, input, sendBtn));

  return { focusInput: () => input.focus() };
}

async function sendMessage(text, ctx) {
  if (isBusy) return;
  isBusy = true;
  ctx.sendBtn.disabled = true;
  ctx.input.value = "";
  hideWelcome(ctx.welcomeEl);

  appendUserMessage(ctx.messagesEl, text);

  const reply = await fetchReply(text);
  const bubble = appendAiMessage(ctx.messagesEl);
  await streamText(bubble, reply);

  isBusy = false;
  ctx.sendBtn.disabled = !ctx.input.value.trim();
  ctx.input.focus();
}

function hideWelcome(el) {
  el?.classList.add("is-hidden");
}

function showWelcome(el) {
  el?.classList.remove("is-hidden");
}

function appendUserMessage(container, text) {
  const row = document.createElement("div");
  row.className = "msg msg--user";
  row.innerHTML = `
    <div class="msg__bubble"></div>
    <div class="msg__avatar msg__avatar--user" aria-hidden="true">你</div>
  `;
  row.querySelector(".msg__bubble").textContent = text;
  container.appendChild(row);
  scrollToBottom(container);
}

function appendAiMessage(container) {
  const row = document.createElement("div");
  row.className = "msg msg--ai";
  row.innerHTML = `
    <div class="msg__avatar msg__avatar--ai" aria-hidden="true">${AI_AVATAR_SVG}</div>
    <div class="msg__bubble"></div>
  `;
  container.appendChild(row);
  scrollToBottom(container);
  return row.querySelector(".msg__bubble");
}

async function streamText(bubble, fullText) {
  const cursor = document.createElement("span");
  cursor.className = "stream-cursor";
  bubble.appendChild(cursor);

  for (const ch of fullText) {
    cursor.before(document.createTextNode(ch));
    scrollToBottom(bubble.closest(".chat-messages"));
    await delay(STREAM_MS);
  }
  cursor.remove();
}

function pickMockReply(text) {
  for (const key of Object.keys(MOCK_REPLIES)) {
    if (key !== "default" && text.includes(key)) return MOCK_REPLIES[key];
  }
  const list = MOCK_REPLIES.default;
  const hash = [...text].reduce((a, c) => a + c.charCodeAt(0), 0);
  return list[hash % list.length];
}

async function fetchReply(userText) {
  const minDelay = 600;
  const start = Date.now();

  let reply;
  if (AI_CONFIG.mode === "openai" && AI_CONFIG.apiKey) {
    reply = await callOpenAI(userText);
  } else {
    await delay(300 + Math.random() * 400);
    reply = pickMockReply(userText);
  }

  const elapsed = Date.now() - start;
  if (elapsed < minDelay) await delay(minDelay - elapsed);
  return reply;
}

async function callOpenAI(userText) {
  try {
    const res = await fetch(AI_CONFIG.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: [
          { role: "system", content: "你是个人网站上的友好 AI 助手，用简洁中文回复。" },
          { role: "user", content: userText },
        ],
        max_tokens: 300,
      }),
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || "抱歉，暂时无法回复。";
  } catch {
    return "API 调用失败，请检查 Key，或保持 mock 模式。";
  }
}

function resetChat(messagesEl, welcomeEl, input, sendBtn) {
  messagesEl.querySelectorAll(".msg").forEach((m) => m.remove());
  showWelcome(welcomeEl);
  input.value = "";
  sendBtn.disabled = true;
  isBusy = false;
}

function scrollToBottom(el) {
  requestAnimationFrame(() => {
    el.scrollTop = el.scrollHeight;
  });
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
