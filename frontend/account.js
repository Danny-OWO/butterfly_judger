const accountElements = {
  forms: document.querySelector("#auth-forms"),
  loginForm: document.querySelector("#login-form"),
  registerForm: document.querySelector("#register-form"),
  message: document.querySelector("#account-message"),
  sessionPanel: document.querySelector("#session-panel"),
  sessionUsername: document.querySelector("#session-username"),
  logoutButton: document.querySelector("#logout-button"),
  progressList: document.querySelector("#progress-list"),
  progressSummary: document.querySelector("#progress-summary"),
};

const requestedNextPage = new URLSearchParams(window.location.search).get("next");
const safeNextPage = requestedNextPage === "community.html" ? requestedNextPage : null;

function showAccountMessage(message, tone = "error") {
  accountElements.message.textContent = message;
  accountElements.message.className = `banner ${tone}`;
  accountElements.message.hidden = false;
}

function clearAccountMessage() {
  accountElements.message.hidden = true;
  accountElements.message.textContent = "";
}

function setFormsDisabled(disabled) {
  for (const control of accountElements.forms.querySelectorAll("input, button")) {
    control.disabled = disabled;
  }
}

function credentialsFrom(form) {
  const data = new FormData(form);
  return {
    username: String(data.get("username") || ""),
    password: String(data.get("password") || ""),
  };
}

function renderProgress(progress) {
  const solved = progress.filter((item) => item.solved).length;
  accountElements.progressSummary.textContent = `${solved} / ${progress.length} 題完成`;
  if (!progress.length) {
    const empty = document.createElement("li");
    empty.className = "progress-empty";
    empty.textContent = "還沒有提交紀錄。去挑一題，讓蝴蝶開始飛。";
    accountElements.progressList.replaceChildren(empty);
    return;
  }
  const rows = progress.map((item) => {
    const row = document.createElement("li");
    row.className = `progress-row ${item.solved ? "solved" : "attempted"}`;
    const problem = document.createElement("strong");
    problem.textContent = item.problem_id;
    const result = document.createElement("span");
    result.textContent = item.solved
      ? `已完成 · ${item.attempts} 次嘗試`
      : `最佳 ${item.best_passed}/${item.total} · ${item.attempts} 次嘗試`;
    row.append(problem, result);
    return row;
  });
  accountElements.progressList.replaceChildren(...rows);
}

const board = document.querySelector("#leaderboard");
const search = document.querySelector("#ranking-search");
const refresh = document.querySelector("#ranking-refresh");
const statusLine = document.querySelector("#ranking-status");
const list = document.querySelector("#ranking-list");
let ranking = [];
let generation = 0;
let accountId = null;

function clearRanking() {
  generation++;
  ranking = [];
  list.replaceChildren();
  statusLine.textContent = "";
  search.value = "";
  search.disabled = true;
  refresh.disabled = false;
}

function hideRanking() {
  clearRanking();
  board.open = false;
  board.hidden = true;
}

async function checkAdmin() {
  hideRanking();
  const request = generation;
  try {
    const allowed = await window.ButterflyAccount.isLeaderboardAdmin();
    if (request === generation && allowed === true) board.hidden = false;
  } catch (error) {
    // An unavailable admin RPC must not block personal progress.
    console.warn("無法確認排行榜權限", error.code);
  }
}

function renderRanking() {
  const query = search.value.trim().toLowerCase();
  const rows = [];
  let rank = 0;
  ranking.forEach(({ username, problems }, index) => {
    if (!index || problems.length !== ranking[index - 1].problems.length) rank = index + 1;
    if (!username.toLowerCase().includes(query)) return;
    const row = document.createElement("details");
    const heading = document.createElement("summary");
    const name = document.createElement("strong");
    const count = document.createElement("span");
    name.textContent = `#${rank}　${username}`;
    count.textContent = `${problems.length} 題`;
    heading.append(name, count);
    row.append(heading);
    const groups = new Map();
    for (const id of problems) {
      const course = id.startsWith("snakify-") ? "Snakify C++" :
        id.startsWith("BFP") ? "Butterfly Flying Practice" : /^\d+$/.test(id) ? "TQC Python" : "其他";
      if (!groups.has(course)) groups.set(course, []);
      groups.get(course).push(id.replace(/^snakify-/, ""));
    }
    for (const [course, ids] of groups) {
      const line = document.createElement("p");
      line.textContent = `${course}（${ids.length} 題）　${ids.join("、")}`;
      row.append(line);
    }
    if (!problems.length) row.append("尚未通過任何題目");
    rows.push(row);
  });
  list.replaceChildren(...rows);
  statusLine.textContent = rows.length
    ? `顯示 ${rows.length} / ${ranking.length} 人 · 展開查看已通過的題號，同題只計一次`
    : query ? "找不到符合的帳號" : "目前沒有使用者";
}

async function loadRanking() {
  const request = ++generation;
  ranking = [];
  list.replaceChildren();
  refresh.disabled = search.disabled = true;
  statusLine.textContent = "正在讀取排行榜…";
  try {
    const data = await window.ButterflyAccount.leaderboard();
    if (request !== generation) return;
    ranking = data;
    search.disabled = false;
    renderRanking();
  } catch (error) {
    if (request !== generation) return;
    if (error.code === "42501") hideRanking();
    else statusLine.textContent = "讀取失敗，請重新整理排行榜。";
  } finally {
    if (request === generation) refresh.disabled = false;
  }
}

board.addEventListener("toggle", () => {
  if (board.open && !board.hidden) loadRanking();
  else if (!board.hidden) clearRanking();
});
refresh.addEventListener("click", loadRanking);
search.addEventListener("input", renderRanking);
window.ButterflyAccount.onSessionChange((id) => {
  if (accountId && id !== accountId) {
    showSignedOut();
    accountElements.progressList.replaceChildren();
    accountElements.sessionUsername.textContent = "";
  }
});
window.addEventListener("pagehide", hideRanking);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) window.location.reload();
});

async function showSignedIn(student) {
  accountId = student.id;
  checkAdmin();
  accountElements.sessionUsername.textContent = student.username;
  accountElements.forms.hidden = true;
  accountElements.sessionPanel.hidden = false;
  try {
    const progress = await window.ButterflyAccount.progress();
    if (accountId === student.id) renderProgress(progress);
  } catch (error) {
    accountElements.progressSummary.textContent = "讀取失敗";
    showAccountMessage(error.message);
  }
}

function showSignedOut() {
  accountId = null;
  hideRanking();
  accountElements.sessionPanel.hidden = true;
  accountElements.forms.hidden = false;
  setFormsDisabled(false);
}

async function submitCredentials(event, action) {
  event.preventDefault();
  clearAccountMessage();
  // The DOM's current target is only guaranteed while the event listener is
  // running synchronously. Keep the form itself before the first await.
  const form = event.currentTarget;
  const credentials = credentialsFrom(form);
  setFormsDisabled(true);
  try {
    const student = await action(credentials.username, credentials.password);
    form.reset();
    await showSignedIn(student);
    if (safeNextPage) window.location.assign(safeNextPage);
  } catch (error) {
    showAccountMessage(error.message);
    setFormsDisabled(false);
  }
}

accountElements.loginForm.addEventListener("submit", (event) =>
  submitCredentials(event, window.ButterflyAccount.login)
);
accountElements.registerForm.addEventListener("submit", (event) =>
  submitCredentials(event, window.ButterflyAccount.register)
);
accountElements.logoutButton.addEventListener("click", async () => {
  accountElements.logoutButton.disabled = true;
  try {
    await window.ButterflyAccount.logout();
    clearAccountMessage();
    showSignedOut();
  } catch (error) {
    showAccountMessage(error.message);
  } finally {
    accountElements.logoutButton.disabled = false;
  }
});

async function initializeAccountPage() {
  if (!window.ButterflyAccount.configured) {
    setFormsDisabled(true);
    showAccountMessage(
      "Supabase 尚未設定。請先在 supabase-config.js 填入 Project URL 與 publishable key。",
      "info"
    );
    return;
  }
  try {
    const student = await window.ButterflyAccount.currentStudent();
    if (student && safeNextPage) window.location.assign(safeNextPage);
    else if (student) await showSignedIn(student);
    else showSignedOut();
  } catch (error) {
    setFormsDisabled(true);
    showAccountMessage(error.message);
  }
}

initializeAccountPage();
