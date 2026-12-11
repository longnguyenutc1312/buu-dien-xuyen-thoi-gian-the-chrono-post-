// Pinboard (Rule of Three — Case-First Investigation) Modal UI
function ensureActivePinboardCluster() {
  const clusters = (state.data && state.data.pinboard && Array.isArray(state.data.pinboard.clusters))
    ? state.data.pinboard.clusters
    : [];
  if (!clusters.length) {
    state.activeClusterId = null;
    return;
  }
  const solvedIds = new Set(state.solvedClusters.map((c) => c.id));
  if (!state.activeClusterId || solvedIds.has(state.activeClusterId)) {
    const firstUnsolved = clusters.find((c) => !solvedIds.has(c.id));
    state.activeClusterId = firstUnsolved ? firstUnsolved.id : clusters[0].id;
  }
}

function openPinboard() {
  ensureActivePinboardCluster();
  renderPinboard();
  document.getElementById("pinboard-modal").classList.remove("hidden");
  updateMusicMood();
}

function closePinboard() {
  document.getElementById("pinboard-modal").classList.add("hidden");
  updateMusicMood();
}

function selectPinboardCluster(clusterId) {
  state.activeClusterId = clusterId;
  state.pinSlotStatus = { past: null, present: null, future: null };
  const fb = document.getElementById("pinboard-feedback");
  if (fb) fb.textContent = "";
  renderPinboard();
}

function clearPinSlot(era) {
  if (!state.pinSelection[era]) return;
  state.pinSelection[era] = null;
  if (state.pinSlotStatus) state.pinSlotStatus[era] = null;
  renderPinboard();
}

function toggleClueSelection(clueId, era) {
  state.pinSelection[era] = state.pinSelection[era] === clueId ? null : clueId;
  if (!state.pinSlotStatus) state.pinSlotStatus = { past: null, present: null, future: null };
  state.pinSlotStatus[era] = null;
  document.getElementById("pinboard-feedback").textContent = "";
  renderPinboard();
}

function verifyPinboardCluster() {
  const { past, present, future } = state.pinSelection;
  if (!past || !present || !future) return;
  const result = ChronoEngine.evaluatePinboardCluster(
    state.data.pinboard.clusters,
    [past, present, future],
    state.activeClusterId
  );
  const fb = document.getElementById("pinboard-feedback");

  if (result.matched && result.cluster) {
    if (!state.solvedClusters.some((c) => c.id === result.cluster.id)) {
      state.solvedClusters.push(result.cluster);
    }
    state.pinSelection = { past: null, present: null, future: null };
    state.pinSlotStatus = { past: null, present: null, future: null };
    ensureActivePinboardCluster();
    fb.textContent = `✓ ĐÃ GIẢI MÃ: ${result.cluster.topicTitle}`;
    fb.style.color = "#4ade80";
    if (audioSynth) audioSynth.playStinger("clue_found");
  } else if (result.partialMatch && result.partialMatch.cluster) {
    const eraLabels = { past: "QUÁ KHỨ", present: "HIỆN TẠI", future: "TƯƠNG LAI" };
    const missingEra = result.partialMatch.mismatchedEra;
    const missingLabel = eraLabels[missingEra] || missingEra;
    state.activeClusterId = result.partialMatch.cluster.id;
    state.pinSlotStatus = {
      past: missingEra === "past" ? "wrong" : "ok",
      present: missingEra === "present" ? "wrong" : "ok",
      future: missingEra === "future" ? "wrong" : "ok"
    };
    state.pinSelection[missingEra] = null;
    fb.textContent = `Gần khớp «${result.partialMatch.cluster.topicTitle}» — đã giữ 2 mốc đúng (viền xanh), hãy chọn lại mảnh mốc ${missingLabel}!`;
    fb.style.color = "#fbbf24";
  } else {
    state.pinSlotStatus = { past: null, present: null, future: null };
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
  ensureActivePinboardCluster();
  const allClues = state.data.pinboard.clues;
  const allClusters = Array.isArray(state.data.pinboard.clusters) ? state.data.pinboard.clusters : [];
  const unlocked = allClues.filter((c) => state.clues.includes(c.id));

  const activeCase = allClusters.find((c) => c.id === state.activeClusterId);
  const banner = document.getElementById("pinboard-active-case-banner");
  if (banner) {
    banner.innerHTML = activeCase
      ? `Đang điều tra: <strong>${activeCase.topicTitle}</strong>`
      : `Đang điều tra: <strong>Chưa chọn hồ sơ</strong>`;
  }

  const getTitle = (id) => (allClues.find((c) => c.id === id) || {}).title || "Chưa chọn";
  ["past", "present", "future"].forEach((era) => {
    const slotText = document.getElementById(`slot-${era}`);
    if (slotText) {
      slotText.textContent = state.pinSelection[era] ? getTitle(state.pinSelection[era]) : "Chưa chọn";
    }
    const slotWrap = document.querySelector(`.pin-slot[data-era="${era}"]`);
    if (slotWrap) {
      const st = state.pinSlotStatus ? state.pinSlotStatus[era] : null;
      slotWrap.classList.toggle("is-correct", st === "ok" && Boolean(state.pinSelection[era]));
      slotWrap.classList.toggle("is-wrong", st === "wrong");
      slotWrap.onclick = () => clearPinSlot(era);
    }
  });

  const ready = Boolean(state.pinSelection.past && state.pinSelection.present && state.pinSelection.future);
  document.getElementById("btn-verify-cluster").disabled = !ready;

  const solvedById = Object.fromEntries(state.solvedClusters.map((sc) => [sc.id, sc]));
  const solvedClueIds = new Set();
  const activeClusterClueIds = new Set();
  allClusters.forEach((cl) => {
    const ids = [
      cl.pastClueId, cl.presentClueId, cl.futureClueId,
      ...(cl.altPastClueIds || []), ...(cl.altPresentClueIds || []), ...(cl.altFutureClueIds || [])
    ];
    if (solvedById[cl.id]) {
      ids.forEach((id) => solvedClueIds.add(id));
    } else {
      ids.forEach((id) => activeClusterClueIds.add(id));
    }
  });

  const activeClues = unlocked.filter((c) => !(solvedClueIds.has(c.id) && !activeClusterClueIds.has(c.id)));
  const usedRetiredClues = unlocked.filter((c) => solvedClueIds.has(c.id) && !activeClusterClueIds.has(c.id));

  const renderClueCard = (c, isRetired = false) => {
    const isSel = state.pinSelection[c.era] === c.id;
    const isTriadSolved = solvedClueIds.has(c.id);
    const disp = ChronoEngine.getClueDisplayState(c, state.flags);
    return `
      <div class="clue-card ${isSel ? "selected" : ""} ${disp.isInvalidated ? "invalidated" : ""} ${isTriadSolved ? "triad-solved" : ""} ${isRetired ? "is-retired" : ""}" onclick="toggleClueSelection('${c.id}', '${c.era}')">
        <div class="clue-card-head">
          <span><span class="badge">${getEraLabel(c.era)}</span> <strong>${c.title}</strong></span>
          ${isRetired ? `<span class="clue-solved-pill">✓ Đã dùng</span>` : (isTriadSolved ? `<span class="clue-solved-pill">✓ Đã khép hồ sơ</span>` : "")}
        </div>
        <div class="clue-orig">${c.summary}</div>
        ${disp.isInvalidated ? `<div class="clue-overwrite">${disp.displaySummary}</div>` : ""}
      </div>`;
  };

  const cluesEl = document.getElementById("pinboard-clues");
  if (!unlocked.length) {
    cluesEl.innerHTML = `<p class="muted">Chưa có manh mối nào được mở. Hãy hơ nước đọc phong bì hoặc lật bưu thiếp trong ca trực.</p>`;
  } else {
    const groups = [
      { era: "past", label: "MỐC QUÁ KHỨ" },
      { era: "present", label: "MỐC HIỆN TẠI (1998)" },
      { era: "future", label: "MỐC TƯƠNG LAI" }
    ];
    const activeGroupsHtml = groups
      .map((g) => {
        const items = activeClues.filter((c) => c.era === g.era);
        const cardsHtml = items.length
          ? items.map((c) => renderClueCard(c, false)).join("")
          : `<div class="muted pinboard-era-empty">Chưa mở manh mối còn dùng cho mốc này.</div>`;
        return `
          <div class="pinboard-era-group">
            <div class="pinboard-era-heading">${g.label} (${items.length})</div>
            ${cardsHtml}
          </div>`;
      })
      .join("");

    const retiredHtml = usedRetiredClues.length
      ? `
        <details class="pinboard-used-details">
          <summary>Manh mối đã khép hồ sơ — ✓ Đã dùng (${usedRetiredClues.length})</summary>
          <div class="pinboard-used-list">
            ${usedRetiredClues.map((c) => renderClueCard(c, true)).join("")}
          </div>
        </details>`
      : "";

    cluesEl.innerHTML = activeGroupsHtml + retiredHtml;
  }

  document.getElementById("pinboard-solved").innerHTML = allClusters.length
    ? allClusters
        .map((cl) => {
          const solved = solvedById[cl.id];
          const isActiveCase = state.activeClusterId === cl.id;
          if (solved) {
            return `
              <div class="solved-card ${isActiveCase ? "is-active-case" : ""}">
                <div class="solved-card-tag">✓ ĐÃ GIẢI MÃ</div>
                <strong>${solved.topicTitle}</strong>
                <p>${solved.resolutionText}</p>
              </div>`;
          }
          return `
            <div class="solved-card is-locked is-selectable ${isActiveCase ? "is-active-case" : ""}" onclick="selectPinboardCluster('${cl.id}')">
              <div class="locked-card-tag">${isActiveCase ? "📌 ĐANG ĐIỀU TRA" : "🔒 BẤM ĐỂ CHỌN HỒ SƠ"}</div>
              <strong>${cl.topicTitle}</strong>
              <div class="case-mini-slots">
                <span class="case-mini-pill">Quá khứ</span>
                <span class="case-mini-pill">Hiện tại</span>
                <span class="case-mini-pill">Tương lai</span>
              </div>
            </div>`;
        })
        .join("")
    : `<p class="muted">Chưa có hồ sơ vụ án nào.</p>`;
}
