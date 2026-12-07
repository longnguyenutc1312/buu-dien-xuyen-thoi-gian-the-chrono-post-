// Dev Director Panel (F2 / ?debug=1): Jump Chapters, Days, Trigger Endings, Toggle Flags

function devCloseIntroIfOpen() {
  const modal = document.getElementById("start-shift-modal");
  if (modal && !modal.classList.contains("hidden")) {
    window.__skipOnboardingCoach = true;
    modal.classList.add("hidden");
  }
  if (typeof dismissOnboarding === "function") dismissOnboarding();
}

async function devJumpChapter(chapterId) {
  devCloseIntroIfOpen();
  if (typeof loadChapter === "function") {
    await loadChapter(chapterId);
    showActionToast(`[DEV] Đã chuyển sang ${state.data?.campaign?.title || chapterId}.`);
  }
}

function devJumpDay(dayNum) {
  devCloseIntroIfOpen();
  const maxD = typeof getTotalDays === "function" ? getTotalDays() : 4;
  const target = Math.max(1, Math.min(maxD, Number(dayNum) || 1));
  document.getElementById("ledger-modal")?.classList.add("hidden");
  startDay(target);
  showActionToast(`[DEV] Đã nhảy cóc tới Đêm ${target}/${maxD}.`);
}

function devToggleFlag(flagKey) {
  if (!(flagKey in state.flags)) return;
  state.flags[flagKey] = !state.flags[flagKey];
  render();
  showActionToast(`[DEV] ${flagKey} = ${state.flags[flagKey]}`);
}

function devTriggerEnding(presetId) {
  devCloseIntroIfOpen();
  const maxD = typeof getTotalDays === "function" ? getTotalDays() : 4;

  if (state.chapterId === "chapter_2") {
    if (presetId === "c2_warn") {
      state.flags.train04_warned = true;
      state.flags.khai_exposed = true;
      state.money = 15;
    } else {
      state.flags.train04_warned = false;
      state.flags.khai_exposed = false;
      state.money = 35;
    }
  } else {
    state.flags.dam_warned = presetId === "ending_b" || presetId === "ending_d";
    state.flags.foreman_exposed = presetId === "ending_c" || presetId === "ending_d";
    state.flags.clinic_rescued = presetId === "ending_d";
    if (presetId === "ending_d") {
      state.money = 40;
      state.familyFundSaved = 40;
    } else if (presetId === "ending_a") {
      state.money = 10;
      state.familyFundSaved = 10;
    } else {
      state.money = 25;
      state.familyFundSaved = 25;
    }
  }

  state.day = maxD;
  state.sack = [];
  state.activeMail = null;
  render();
  if (typeof endDay === "function") endDay();
}

function devApplyQuickTool(action) {
  devCloseIntroIfOpen();
  if (action === "steam99") {
    state.steamLeft = 99;
    showActionToast("[DEV] Đã đặt Hơi nước = 99.");
  } else if (action === "money50") {
    state.money += 50;
    state.familyFundSaved = Math.min(state.data?.campaign?.economy?.familyGoal || 40, Math.max(0, state.money));
    showActionToast("[DEV] Đã cộng +50.000đ.");
  } else if (action === "moneyNeg") {
    state.money = -20;
    showActionToast("[DEV] Đã đặt tiền = -20.000đ (âm quỹ).");
  } else if (action === "toggleCold") {
    state.coldTonight = !state.coldTonight;
    showActionToast(`[DEV] Chế độ Cóng Lạnh = ${state.coldTonight ? "BẬT" : "TẮT"}.`);
  } else if (action === "unlockAll") {
    for (const c of state.data?.pinboard?.clues || []) {
      if (!state.clues.includes(c.id)) state.clues.push(c.id);
    }
    for (const d of state.data?.map?.deductions || []) {
      if (!state.mapDeductions.includes(d.id)) state.mapDeductions.push(d.id);
    }
    showActionToast("[DEV] Đã mở toàn bộ Manh mối & Phát hiện Bản đồ.");
  } else if (action === "clearSack") {
    state.sack = [];
    state.activeMail = null;
    showActionToast("[DEV] Đã dọn sạch Khay Thư — có thể bấm Kết thúc ca ngay.");
  }
  render();
}

function renderDevPanel() {
  const ctrl = document.getElementById("dev-director-controls");
  const flagsList = document.getElementById("flags-debug-list");
  if (!ctrl || !flagsList) return;

  const maxD = typeof getTotalDays === "function" ? getTotalDays() : 4;
  const dayBtns = Array.from({ length: maxD }, (_, i) => i + 1)
    .map(
      (d) =>
        `<button type="button" class="dev-btn ${state.day === d ? "is-active" : ""}" onclick="devJumpDay(${d})">Đêm ${d}</button>`
    )
    .join("");

  const endingBtns =
    state.chapterId === "chapter_2"
      ? `
        <button type="button" class="dev-btn dev-btn-accent" onclick="devTriggerEnding('c2_default')">Xem Kết Đêm 1 (Chưa cảnh báo)</button>
        <button type="button" class="dev-btn dev-btn-accent" onclick="devTriggerEnding('c2_warn')">Xem Kết Đêm 1 (Đã đặt Flag)</button>
      `
      : `
        <button type="button" class="dev-btn dev-btn-bad" onclick="devTriggerEnding('ending_a')">Ending A (Đập vỡ)</button>
        <button type="button" class="dev-btn dev-btn-warn" onclick="devTriggerEnding('ending_b')">Ending B (Butterfly)</button>
        <button type="button" class="dev-btn dev-btn-info" onclick="devTriggerEnding('ending_c')">Ending C (Minh oan)</button>
        <button type="button" class="dev-btn dev-btn-good" onclick="devTriggerEnding('ending_d')">Ending D (True End)</button>
      `;

  ctrl.innerHTML = `
    <div class="dev-section">
      <div class="dev-label">Chuyển Chương:</div>
      <div class="dev-btn-grid">
        <button type="button" class="dev-btn ${state.chapterId === "chapter_1" ? "is-active" : ""}" onclick="devJumpChapter('chapter_1')">Chương 1</button>
        <button type="button" class="dev-btn ${state.chapterId === "chapter_2" ? "is-active" : ""}" onclick="devJumpChapter('chapter_2')">Chương 2 (Đèo Mây)</button>
      </div>
    </div>
    <div class="dev-section">
      <div class="dev-label">Nhảy cóc Đêm:</div>
      <div class="dev-btn-grid">${dayBtns}</div>
    </div>
    <div class="dev-section">
      <div class="dev-label">Xem thẳng Kết cục:</div>
      <div class="dev-btn-grid">${endingBtns}</div>
    </div>
    <div class="dev-section">
      <div class="dev-label">Công cụ Test nhanh:</div>
      <div class="dev-btn-grid">
        <button type="button" class="dev-btn" onclick="devApplyQuickTool('steam99')">Hơi nước = 99</button>
        <button type="button" class="dev-btn" onclick="devApplyQuickTool('money50')">+50.000đ</button>
        <button type="button" class="dev-btn" onclick="devApplyQuickTool('moneyNeg')">Âm quỹ (-20k)</button>
        <button type="button" class="dev-btn" onclick="devApplyQuickTool('toggleCold')">Bật/Tắt Rét</button>
        <button type="button" class="dev-btn" onclick="devApplyQuickTool('unlockAll')">Mở hết Manh mối</button>
        <button type="button" class="dev-btn" onclick="devApplyQuickTool('clearSack')">Dọn sạch Khay</button>
      </div>
    </div>
  `;

  flagsList.innerHTML = Object.entries(state.flags)
    .map(
      ([k, v]) => `
        <li class="dev-flag-row">
          <button type="button" class="dev-flag-btn ${v ? "is-on" : ""}" onclick="devToggleFlag('${k}')">
            <code>${k}</code>: <strong>${v ? "TRUE" : "FALSE"}</strong>
          </button>
        </li>
      `
    )
    .join("");
}
