// Pinboard (Rule of Three) Modal UI
function openPinboard() {
  renderPinboard();
  document.getElementById("pinboard-modal").classList.remove("hidden");
  updateMusicMood();
}

function closePinboard() {
  document.getElementById("pinboard-modal").classList.add("hidden");
  updateMusicMood();
}

function toggleClueSelection(clueId, era) {
  state.pinSelection[era] = state.pinSelection[era] === clueId ? null : clueId;
  document.getElementById("pinboard-feedback").textContent = "";
  renderPinboard();
}

function verifyPinboardCluster() {
  const { past, present, future } = state.pinSelection;
  if (!past || !present || !future) return;
  const result = ChronoEngine.evaluatePinboardCluster(state.data.pinboard.clusters, [past, present, future]);
  const fb = document.getElementById("pinboard-feedback");

  if (result.matched && result.cluster) {
    if (!state.solvedClusters.some((c) => c.id === result.cluster.id)) {
      state.solvedClusters.push(result.cluster);
    }
    state.pinSelection = { past: null, present: null, future: null };
    fb.textContent = `ĐÃ GIẢI MÃ: ${result.cluster.topicTitle}`;
    fb.style.color = "#4ade80";
    if (audioSynth) audioSynth.playStinger("clue_found");
  } else if (result.partialMatch && result.partialMatch.cluster) {
    const eraLabels = { past: "QUÁ KHỨ", present: "HIỆN TẠI", future: "TƯƠNG LAI" };
    const missingLabel = eraLabels[result.partialMatch.mismatchedEra] || result.partialMatch.mismatchedEra;
    fb.textContent = `Gần khớp với «${result.partialMatch.cluster.topicTitle}» (2/3 mốc đã đúng trục nhân quả) — hãy thử đổi lại manh mối mốc ${missingLabel}!`;
    fb.style.color = "#fbbf24";
  } else {
    fb.textContent = "Chưa khớp thành một chuỗi nhân quả hoàn chỉnh. Hãy kiểm tra lại 3 mốc thời gian.";
    fb.style.color = "#fbbf24";
  }
  document.getElementById("solved-count").textContent = state.solvedClusters.length;
  const mapCountEl = document.getElementById("map-deduction-count");
  if (mapCountEl) mapCountEl.textContent = state.mapDeductions.length;
  renderPinboard();
  updateOnboardingHighlight();
}

function renderPinboard() {
  if (!state.data || !state.data.pinboard) return;
  const allClues = state.data.pinboard.clues;
  const unlocked = allClues.filter((c) => state.clues.includes(c.id));

  const getTitle = (id) => (allClues.find((c) => c.id === id) || {}).title || "Chưa chọn";
  document.getElementById("slot-past").textContent = state.pinSelection.past ? getTitle(state.pinSelection.past) : "Chưa chọn";
  document.getElementById("slot-present").textContent = state.pinSelection.present ? getTitle(state.pinSelection.present) : "Chưa chọn";
  document.getElementById("slot-future").textContent = state.pinSelection.future ? getTitle(state.pinSelection.future) : "Chưa chọn";

  const ready = Boolean(state.pinSelection.past && state.pinSelection.present && state.pinSelection.future);
  document.getElementById("btn-verify-cluster").disabled = !ready;

  const solvedClueIds = new Set();
  state.solvedClusters.forEach((sc) => {
    solvedClueIds.add(sc.pastClueId);
    solvedClueIds.add(sc.presentClueId);
    solvedClueIds.add(sc.futureClueId);
    (sc.altPastClueIds || []).forEach((id) => solvedClueIds.add(id));
    (sc.altPresentClueIds || []).forEach((id) => solvedClueIds.add(id));
    (sc.altFutureClueIds || []).forEach((id) => solvedClueIds.add(id));
  });

  const cluesEl = document.getElementById("pinboard-clues");
  if (!unlocked.length) {
    cluesEl.innerHTML = `<p class="muted">Chưa có manh mối nào được mở. Hãy hơ nước đọc phong bì hoặc lật bưu thiếp trong ca trực.</p>`;
  } else {
    const groups = [
      { era: "past", label: "MỐC QUÁ KHỨ" },
      { era: "present", label: "MỐC HIỆN TẠI (1998)" },
      { era: "future", label: "MỐC TƯƠNG LAI" }
    ];
    cluesEl.innerHTML = groups
      .map((g) => {
        const items = unlocked.filter((c) => c.era === g.era);
        const cardsHtml = items.length
          ? items
              .map((c) => {
                const isSel = state.pinSelection[c.era] === c.id;
                const isTriadSolved = solvedClueIds.has(c.id);
                const disp = ChronoEngine.getClueDisplayState(c, state.flags);
                return `
                  <div class="clue-card ${isSel ? "selected" : ""} ${disp.isInvalidated ? "invalidated" : ""} ${isTriadSolved ? "triad-solved" : ""}" onclick="toggleClueSelection('${c.id}', '${c.era}')">
                    <div class="clue-card-head">
                      <span><span class="badge">${getEraLabel(c.era)}</span> <strong>${c.title}</strong></span>
                      ${isTriadSolved ? `<span class="clue-solved-pill">✓ Đã khép hồ sơ</span>` : ""}
                    </div>
                    <div class="clue-orig">${c.summary}</div>
                    ${disp.isInvalidated ? `<div class="clue-overwrite">${disp.displaySummary}</div>` : ""}
                  </div>`;
              })
              .join("")
          : `<div class="muted pinboard-era-empty">Chưa mở manh mối mốc này.</div>`;
        return `
          <div class="pinboard-era-group">
            <div class="pinboard-era-heading">${g.label} (${items.length})</div>
            ${cardsHtml}
          </div>`;
      })
      .join("");
  }

  const allClusters = Array.isArray(state.data.pinboard.clusters) ? state.data.pinboard.clusters : [];
  const solvedById = Object.fromEntries(state.solvedClusters.map((sc) => [sc.id, sc]));
  document.getElementById("pinboard-solved").innerHTML = allClusters.length
    ? allClusters
        .map((cl) => {
          const solved = solvedById[cl.id];
          if (solved) {
            return `
              <div class="solved-card">
                <div class="solved-card-tag">✓ ĐÃ GIẢI MÃ</div>
                <strong>${solved.topicTitle}</strong>
                <p>${solved.resolutionText}</p>
              </div>`;
          }
          return `
            <div class="solved-card is-locked">
              <div class="locked-card-tag">🔒 CHƯA KHÉP HỒ SƠ</div>
              <strong>${cl.topicTitle}</strong>
              <p class="muted">Cần ghép đủ 3 mốc: Quá khứ • Hiện tại • Tương lai.</p>
            </div>`;
        })
        .join("")
    : `<p class="muted">Chưa có hồ sơ vụ án nào.</p>`;
}
