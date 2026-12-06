// End-of-Day Shift Ledger & Chapter 1 Ending UI
function getProjectedLedger(coalLitTonight) {
  const eco = state.data.campaign.economy;
  const shiftPay = eco.dailyShiftPay != null ? eco.dailyShiftPay : 35;
  const coalCost = eco.dailyHeatingCost != null ? eco.dailyHeatingCost : 20;
  const overflow = Math.max(0, state.drawer.length - eco.maxPrivateDrawerItems);
  return ChronoEngine.calculateShiftLedger({
    shiftPay,
    coalLitTonight,
    coalCost,
    reroutePenalty: state.dayStats.reroutePenalty,
    drawerOverflowCount: overflow,
    drawerOverflowPenalty: eco.drawerOverflowPenalty
  });
}

function updateLedgerPreview() {
  const eco = state.data.campaign.economy;
  const familyGoal = eco.familyGoal || 40;
  const chkCoal = document.getElementById("chk-coal-tonight");
  const coalLit = chkCoal ? chkCoal.checked : true;
  const ledger = getProjectedLedger(coalLit);
  const projectedBalance = state.money + ledger.net;
  const projectedFamily = Math.min(familyGoal, Math.max(0, projectedBalance));
  const overflow = Math.max(0, state.drawer.length - eco.maxPrivateDrawerItems);

  const lines = [
    [`Lương trực ca đêm ${state.day}`, `+${formatVnd(ledger.shiftPay)}`],
    [coalLit ? "Đốt lò than giữ ấm ca này" : "Tắt lò than (chịu rét ca sau)", coalLit ? `-${formatVnd(ledger.coalSpent)}` : "0đ"],
    ["Phạt chuyển hướng (Pricing Kindness)", `-${formatVnd(ledger.reroutePenalty)}`],
    [`Phạt quá tải Ngăn kéo (${state.drawer.length}/${eco.maxPrivateDrawerItems})`, `-${formatVnd(ledger.drawerPenalty)}`]
  ];

  document.getElementById("ledger-balance").textContent = formatVnd(projectedBalance);
  const famEl = document.getElementById("ledger-family");
  if (famEl) famEl.textContent = `${formatVnd(projectedFamily)} / ${formatVnd(familyGoal)}`;
  document.getElementById("ledger-lines").innerHTML = lines
    .map(([k, v]) => `<div class="ledger-row"><span>${k}</span><strong>${v}</strong></div>`)
    .join("");

  const endingBox = document.getElementById("chapter-ending-box");
  const nextBtn = document.getElementById("btn-next-day");
  if (state.day >= 4) {
    const totalColdNights = state.coldNightsCount + (coalLit ? 0 : 1);
    const ending = ChronoEngine.resolveChapter1Ending(state.flags, projectedBalance, {
      coldNights: totalColdNights,
      familyFundSaved: projectedFamily,
      familyGoal
    });
    endingBox.className = `ending-box tone-${ending.tone}`;
    endingBox.innerHTML = `
      <strong>${ending.title}</strong>
      <p>${ending.summary}</p>
      ${ending.financeNote ? `<div class="ending-finance">${ending.financeNote}</div>` : ""}
    `;
    endingBox.classList.remove("hidden");
    nextBtn.textContent = "Chơi lại Chương 1";
  } else {
    endingBox.classList.add("hidden");
    endingBox.innerHTML = "";
    nextBtn.textContent = "Xác nhận & Sang Đêm Tiếp Theo";
  }
}

function commitDayLedger() {
  const eco = state.data.campaign.economy;
  const familyGoal = eco.familyGoal || 40;
  const chkCoal = document.getElementById("chk-coal-tonight");
  const coalLit = chkCoal ? chkCoal.checked : true;
  const ledger = getProjectedLedger(coalLit);

  state.money += ledger.net;
  state.coalLitTonight = coalLit;
  state.coldTonight = !coalLit;
  if (coalLit) {
    state.coalNightsLit += 1;
  } else {
    state.coldNightsCount += 1;
  }
  state.familyFundSaved = Math.min(familyGoal, Math.max(0, state.money));
}

function endDay() {
  document.getElementById("ledger-day").textContent = state.day;
  const chkCoal = document.getElementById("chk-coal-tonight");
  if (chkCoal) chkCoal.checked = true;
  updateLedgerPreview();
  document.getElementById("ledger-modal").classList.remove("hidden");
  if (state.day >= 4 && audioSynth) {
    const ending = ChronoEngine.resolveChapter1Ending(state.flags, state.money);
    audioSynth.playStinger(ending.id === "ending_d" || ending.id === "ending_c" ? "ending_good" : "ending_bad");
  }
}

