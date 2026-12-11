// 1998 Topographic Map & Red Pencil Deduction Modal UI
const MAP_TUTORIAL_KEY = "chronoPost.mapTutorialSeen";
let mapListenersBound = false;
let mapResizeTimer = null;

function isCoarsePointer() {
  return Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
}

function updateMapTutorialVerbs() {
  const verb = isCoarsePointer() ? "Chạm" : "Bấm";
  document.querySelectorAll("#map-tutorial-overlay .map-verb").forEach((el) => {
    el.textContent = verb;
  });
}

function showMapTutorial(force) {
  const overlay = document.getElementById("map-tutorial-overlay");
  if (!overlay) return;
  updateMapTutorialVerbs();
  if (force) {
    overlay.classList.toggle("hidden");
    return;
  }
  let seen = false;
  try {
    seen = localStorage.getItem(MAP_TUTORIAL_KEY) === "1";
  } catch {
    seen = false;
  }
  if (!seen) {
    overlay.classList.remove("hidden");
  }
}

function clientToSvgCoords(svg, clientX, clientY) {
  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const vb = String(svg.getAttribute("viewBox") || "0 0 2400 1792").trim().split(/\s+/).map(Number);
  const vbX = vb[0] || 0;
  const vbY = vb[1] || 0;
  const vbW = vb[2] || 2400;
  const vbH = vb[3] || 1792;
  return {
    x: vbX + ((clientX - rect.left) / rect.width) * vbW,
    y: vbY + ((clientY - rect.top) / rect.height) * vbH
  };
}

function hideMapPreviewLine() {
  const line = document.getElementById("map-preview-line");
  if (line) line.style.display = "none";
}

function ensureMapListeners() {
  if (mapListenersBound) return;
  mapListenersBound = true;

  const btnOk = document.getElementById("btn-map-tutorial-ok");
  if (btnOk) {
    btnOk.addEventListener("click", () => {
      const overlay = document.getElementById("map-tutorial-overlay");
      if (overlay) overlay.classList.add("hidden");
      try {
        localStorage.setItem(MAP_TUTORIAL_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    });
  }

  const btnHelp = document.getElementById("btn-map-help");
  if (btnHelp) {
    btnHelp.addEventListener("click", () => showMapTutorial(true));
  }

  const btnModeConnect = document.getElementById("btn-map-mode-connect");
  if (btnModeConnect) {
    btnModeConnect.addEventListener("click", () => setMapToolMode("connect"));
  }
  const btnModeCircle = document.getElementById("btn-map-mode-circle");
  if (btnModeCircle) {
    btnModeCircle.addEventListener("click", () => setMapToolMode("circle"));
  }

  const svg = document.getElementById("map-svg-overlay");
  if (svg) {
    svg.addEventListener("pointermove", (e) => {
      if ((state.mapToolMode || "connect") !== "connect" || !state.mapSelection || e.pointerType === "touch") {
        hideMapPreviewLine();
        return;
      }
      const mapCfg = state.data && state.data.map;
      const fromHs = mapCfg && mapCfg.hotspots.find((h) => h.id === state.mapSelection);
      const preview = document.getElementById("map-preview-line");
      if (!fromHs || !preview) return;
      const pt = clientToSvgCoords(svg, e.clientX, e.clientY);
      if (!pt) return;
      preview.setAttribute("x1", String(fromHs.x));
      preview.setAttribute("y1", String(fromHs.y));
      preview.setAttribute("x2", String(Math.round(pt.x)));
      preview.setAttribute("y2", String(Math.round(pt.y)));
      preview.style.display = "";
    });

    svg.addEventListener("pointerleave", hideMapPreviewLine);

    svg.addEventListener("click", (e) => {
      if (e.target === svg && state.mapSelection) {
        state.mapSelection = null;
        hideMapPreviewLine();
        const fb = document.getElementById("map-feedback");
        if (fb) {
          fb.textContent = "Đã bỏ chọn điểm hiện tại.";
          fb.className = "pinboard-feedback muted";
        }
        renderMapModal();
      }
    });
  }

  window.addEventListener("resize", () => {
    const modal = document.getElementById("map-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    clearTimeout(mapResizeTimer);
    mapResizeTimer = setTimeout(() => renderMapModal(), 120);
  });
}

function setMapToolMode(mode) {
  state.mapToolMode = mode === "circle" ? "circle" : "connect";
  state.mapSelection = null;
  hideMapPreviewLine();
  const fb = document.getElementById("map-feedback");
  if (fb) {
    fb.textContent =
      state.mapToolMode === "circle"
        ? "Chế độ Khoanh điểm mù: bấm trực tiếp vào 1 địa điểm trên bản đồ."
        : "Chế độ Nối lộ trình: bấm lần lượt 2 địa điểm để nối.";
    fb.className = "pinboard-feedback muted";
  }
  renderMapModal();
}

function getCollectedEvidenceForDeduction(deduction) {
  const refs = Array.isArray(deduction && deduction.evidenceRefs) ? deduction.evidenceRefs : [];
  if (!refs.length) return [];
  const clues = Array.isArray(state.clues) ? state.clues : [];
  const micros = state.revealedMicroClues || {};
  const opened = Array.isArray(state.openedLetterIds) ? state.openedLetterIds : [];
  const mapNotes = Array.isArray(state.mapNotes) ? state.mapNotes : [];

  return refs.filter((ref) => {
    if (ref.clueId && clues.includes(ref.clueId)) return true;
    if (ref.microClueId && Boolean(micros[ref.microClueId])) return true;
    if (ref.letterId && opened.includes(ref.letterId)) return true;
    if (ref.mapNoteMatch && mapNotes.some((n) => String(n).includes(ref.mapNoteMatch))) return true;
    return false;
  });
}

function openMapModal() {
  ensureMapListeners();
  const modal = document.getElementById("map-modal");
  if (modal) modal.classList.remove("hidden");
  renderMapModal();
  showMapTutorial(false);
  updateMusicMood();
}

function closeMapModal() {
  state.mapSelection = null;
  hideMapPreviewLine();
  const modal = document.getElementById("map-modal");
  if (modal) modal.classList.add("hidden");
  updateMusicMood();
}

function scheduleWrongDrawingFade(tempId) {
  setTimeout(() => {
    const before = state.mapDrawings.length;
    state.mapDrawings = state.mapDrawings.filter((d) => d.tempId !== tempId);
    if (state.mapDrawings.length !== before) {
      const modal = document.getElementById("map-modal");
      if (modal && !modal.classList.contains("hidden")) {
        renderMapModal();
      }
    }
  }, 2500);
}

function handleMapHotspotClick(hotspotId) {
  const mapCfg = state.data && state.data.map;
  if (!mapCfg) return;
  const mode = state.mapToolMode || "connect";

  if (mode === "circle") {
    circleMapHotspot(hotspotId);
    return;
  }

  if (!state.mapSelection) {
    state.mapSelection = hotspotId;
    const hs = mapCfg.hotspots.find((h) => h.id === hotspotId);
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = `Đã chấm điểm đầu tại "${hs ? hs.label : hotspotId}". ${isCoarsePointer() ? "Chạm" : "Bấm"} điểm thứ 2 để nối (hoặc bấm lại để bỏ chọn).`;
      fb.className = "pinboard-feedback";
    }
    renderMapModal();
    return;
  }

  if (state.mapSelection === hotspotId) {
    state.mapSelection = null;
    hideMapPreviewLine();
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = "Đã bỏ chọn điểm đầu tiên.";
      fb.className = "pinboard-feedback muted";
    }
    renderMapModal();
    return;
  }

  const fromId = state.mapSelection;
  const toId = hotspotId;
  state.mapSelection = null;
  hideMapPreviewLine();

  const res = window.ChronoEngine.evaluateMapDeduction(mapCfg.deductions, "connect", [fromId, toId]);
  if (res.matched) {
    applyMapDeduction(res.deduction, { type: "line", from: fromId, to: toId, solved: true });
  } else {
    const tempId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    state.mapDrawings.push({ type: "line", from: fromId, to: toId, solved: false, wrong: true, tempId });
    const fromHs = mapCfg.hotspots.find((h) => h.id === fromId);
    const toHs = mapCfg.hotspots.find((h) => h.id === toId);
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = `"${fromHs ? fromHs.label : fromId}" → "${toHs ? toHs.label : toId}" chưa tạo ra mâu thuẫn lộ trình rõ ràng. Hãy đối chiếu lại giờ đóng dấu và địa hình!`;
      fb.className = "pinboard-feedback err";
    }
    renderMapModal();
    scheduleWrongDrawingFade(tempId);
  }
}

function circleMapHotspot(targetId) {
  const mapCfg = state.data && state.data.map;
  if (!mapCfg || !targetId) return;
  state.mapSelection = null;
  hideMapPreviewLine();

  const res = window.ChronoEngine.evaluateMapDeduction(mapCfg.deductions, "circle", [targetId]);
  if (res.matched) {
    applyMapDeduction(res.deduction, { type: "circle", target: targetId, solved: true });
  } else {
    const tempId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    state.mapDrawings.push({ type: "circle", target: targetId, solved: false, wrong: true, tempId });
    const targetHs = mapCfg.hotspots.find((h) => h.id === targetId);
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = `"${targetHs ? targetHs.label : targetId}" chưa phải điểm mù địa hình cần khoanh dấu.`;
      fb.className = "pinboard-feedback err";
    }
    renderMapModal();
    scheduleWrongDrawingFade(tempId);
  }
}

function circleSelectedMapHotspot() {
  if (state.mapSelection) circleMapHotspot(state.mapSelection);
}

function applyMapDeduction(deduction, drawing) {
  const already = state.mapDeductions.some((d) => d.id === deduction.id);
  if (!already) {
    state.mapDeductions.push(deduction);
    state.mapDrawings.push(drawing);
    if (deduction.mapNote && !state.mapNotes.includes(deduction.mapNote)) {
      state.mapNotes.push(deduction.mapNote);
    }
    if (audioSynth && typeof audioSynth.playStampThud === "function") audioSynth.playStampThud();
    if (typeof flashNotebook === "function") flashNotebook();
  }
  const fb = document.getElementById("map-feedback");
  if (fb) {
    fb.textContent = `✓ Đã đối chiếu: ${deduction.title} — ${deduction.summary} (Đã ghi vào Sổ Tay)`;
    fb.className = "pinboard-feedback ok";
  }
  renderAll();
  renderMapModal();
}

function clearMapDrawings() {
  state.mapSelection = null;
  hideMapPreviewLine();
  state.mapDrawings = state.mapDrawings.filter((d) => d.solved);
  const fb = document.getElementById("map-feedback");
  if (fb) {
    fb.textContent = "Đã xóa các nét bút chì tạm (giữ lại các phát hiện đã khóa).";
    fb.className = "pinboard-feedback muted";
  }
  renderMapModal();
}

function renderMapModal() {
  const mapCfg = state.data && state.data.map;
  const svg = document.getElementById("map-svg-overlay");
  if (!mapCfg || !svg) return;

  const imgEl = document.getElementById("map-bg-img");
  if (imgEl && mapCfg.image && imgEl.getAttribute("src") !== mapCfg.image) {
    imgEl.setAttribute("src", mapCfg.image);
  }
  if (mapCfg.viewBox && svg.getAttribute("viewBox") !== mapCfg.viewBox) {
    svg.setAttribute("viewBox", mapCfg.viewBox);
  }

  const vbParts = String(mapCfg.viewBox || "0 0 2400 1792").trim().split(/\s+/).map(Number);
  const vbX = vbParts[0] || 0;
  const vbY = vbParts[1] || 0;
  const vbWidth = vbParts[2] || 2400;
  const vbHeight = vbParts[3] || 1792;

  const stageEl = document.getElementById("map-stage");
  if (stageEl) {
    stageEl.style.aspectRatio = `${vbWidth} / ${vbHeight}`;
  }

  const mapScale = vbWidth / 2400;
  svg.style.setProperty("--map-scale", String(mapScale));

  const svgRect = svg.getBoundingClientRect();
  const vbPerPx = svgRect.width > 0 ? vbWidth / svgRect.width : 1;
  const baseHitR = Math.round(76 * Math.max(mapScale, 0.48));
  const hitR = Math.max(baseHitR, Math.ceil(24 * vbPerPx));
  const ringR = Math.round(36 * mapScale);
  const dotR = Math.round(14 * mapScale);
  const circleR = Math.round(88 * mapScale);
  const labelFontSize = Math.round(Math.max(26 * mapScale, 11 * vbPerPx));
  const labelStrokeW = Math.round(Math.max(8 * mapScale, 3.5 * vbPerPx));

  const byId = Object.fromEntries(mapCfg.hotspots.map((h) => [h.id, h]));

  const linesSvg = state.mapDrawings
    .map((d) => {
      if (d.type === "line" && byId[d.from] && byId[d.to]) {
        const a = byId[d.from];
        const b = byId[d.to];
        const cls = `red-pencil-line ${d.solved ? "is-solved" : ""} ${d.wrong ? "red-pencil-wrong" : ""}`.trim();
        return `<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
      }
      if (d.type === "circle" && byId[d.target]) {
        const p = byId[d.target];
        const cls = `red-pencil-circle ${d.wrong ? "red-pencil-wrong" : ""}`.trim();
        return `<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="${circleR}" />`;
      }
      return "";
    })
    .join("");

  const previewSvg = `<line id="map-preview-line" class="red-pencil-preview" style="display:none" x1="0" y1="0" x2="0" y2="0" />`;

  const hotspotsSvg = mapCfg.hotspots
    .map((h) => {
      const selected = state.mapSelection === h.id;
      const nearTop = h.y < vbY + vbHeight * 0.16;
      const labelY = nearTop
        ? h.y + ringR + Math.round(labelFontSize * 1.1)
        : h.y - ringR - Math.round(labelFontSize * 0.45);
      let anchor = "middle";
      let labelX = h.x;
      if (h.x < vbX + vbWidth * 0.16) {
        anchor = "start";
        labelX = Math.max(vbX + 12 * mapScale, h.x - ringR);
      } else if (h.x > vbX + vbWidth * 0.84) {
        anchor = "end";
        labelX = Math.min(vbX + vbWidth - 12 * mapScale, h.x + ringR);
      }
      return `
        <g class="map-hotspot-group ${selected ? "is-selected" : ""}" data-hotspot-id="${h.id}">
          <title>${h.label}</title>
          <circle class="map-hotspot-hit" cx="${h.x}" cy="${h.y}" r="${hitR}" />
          <circle class="map-hotspot-ring" cx="${h.x}" cy="${h.y}" r="${ringR}" />
          <circle class="map-hotspot-dot" cx="${h.x}" cy="${h.y}" r="${dotR}" />
          <text class="map-hotspot-label" x="${labelX}" y="${labelY}" text-anchor="${anchor}" style="font-size:${labelFontSize}px;stroke-width:${labelStrokeW}px">${h.label}</text>
        </g>`;
    })
    .join("");

  svg.innerHTML = linesSvg + previewSvg + hotspotsSvg;
  svg.querySelectorAll(".map-hotspot-group").forEach((g) => {
    g.addEventListener("click", (e) => {
      e.stopPropagation();
      handleMapHotspotClick(g.dataset.hotspotId);
    });
  });

  const mode = state.mapToolMode || "connect";
  const btnModeConnect = document.getElementById("btn-map-mode-connect");
  const btnModeCircle = document.getElementById("btn-map-mode-circle");
  if (btnModeConnect) {
    btnModeConnect.classList.toggle("is-active", mode === "connect");
    btnModeConnect.setAttribute("aria-pressed", mode === "connect" ? "true" : "false");
  }
  if (btnModeCircle) {
    btnModeCircle.classList.toggle("is-active", mode === "circle");
    btnModeCircle.setAttribute("aria-pressed", mode === "circle" ? "true" : "false");
  }

  const hintEl = document.getElementById("map-selection-hint");
  if (hintEl) {
    const verb = isCoarsePointer() ? "Chạm" : "Bấm";
    if (mode === "circle") {
      hintEl.textContent = `Chế độ Khoanh điểm mù: ${verb.toLowerCase()} thẳng vào 1 địa điểm cần đánh dấu.`;
    } else if (state.mapSelection && byId[state.mapSelection]) {
      hintEl.textContent = `Đang chọn điểm đầu: ${byId[state.mapSelection].label} — ${verb.toLowerCase()} điểm thứ 2 để nối lộ trình.`;
    } else {
      hintEl.textContent = `Chế độ Nối lộ trình: ${verb.toLowerCase()} lần lượt 2 địa điểm trên bản đồ.`;
    }
  }

  const sideCount = document.getElementById("map-side-count");
  if (sideCount) sideCount.textContent = state.mapDeductions.length;
  const sideTotal = document.getElementById("map-side-total");
  if (sideTotal) sideTotal.textContent = mapCfg.deductions.length;

  const listEl = document.getElementById("map-deductions-list");
  if (listEl) {
    const hints = window.ChronoEngine && typeof window.ChronoEngine.getMapDeductionHints === "function"
      ? window.ChronoEngine.getMapDeductionHints(mapCfg.deductions, state.day)
      : [];
    const hintById = Object.fromEntries(hints.map((h) => [h.id, h]));

    listEl.innerHTML = mapCfg.deductions
      .map((d) => {
        const found = state.mapDeductions.some((x) => x.id === d.id);
        if (found) {
          return `<div class="map-deduction-item is-found"><strong>✓ ${d.title}</strong><span>${d.summary}</span></div>`;
        }
        const shortMode = d.action === "connect" ? "Nối" : "Khoanh";
        const actionPill = `<button type="button" class="map-action-pill is-${d.action}" onclick="setMapToolMode('${d.action}')" title="Chuyển sang chế độ ${shortMode}">[${shortMode}]</button>`;
        const hintInfo = hintById[d.id];
        if (hintInfo && hintInfo.unlocked && hintInfo.hint) {
          const collected = getCollectedEvidenceForDeduction(d);
          const evidenceHtml = collected.length
            ? `<div class="map-evidence-list">${collected
                .map((ev) => `<div class="map-evidence-item"><strong>${ev.label}:</strong> ${ev.text}</div>`)
                .join("")}</div>`
            : `<div class="map-evidence-empty muted">Chưa có trích dẫn đối chiếu — hãy đọc &amp; soi thêm thư trong ca.</div>`;
          return `<div class="map-deduction-item is-hint"><strong>? Nghi vấn ${actionPill}</strong><span>${hintInfo.hint}</span>${evidenceHtml}</div>`;
        }
        return `<div class="map-deduction-item"><strong>? Chưa có nghi vấn ${actionPill}</strong><span class="muted">Tiếp tục đọc thư ở các ca trực để phát hiện mâu thuẫn.</span></div>`;
      })
      .join("");
  }
}
