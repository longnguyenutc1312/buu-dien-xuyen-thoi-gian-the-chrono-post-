// 1998 Topographic Map & Red Pencil Deduction Modal UI
function openMapModal() {
  renderMapModal();
  const modal = document.getElementById("map-modal");
  if (modal) modal.classList.remove("hidden");
  updateMusicMood();
}

function closeMapModal() {
  const modal = document.getElementById("map-modal");
  if (modal) modal.classList.add("hidden");
  updateMusicMood();
}

function handleMapHotspotClick(hotspotId) {
  const mapCfg = state.data && state.data.map;
  if (!mapCfg) return;

  if (!state.mapSelection) {
    state.mapSelection = hotspotId;
    const hs = mapCfg.hotspots.find((h) => h.id === hotspotId);
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = `Đã chấm bút chì tại "${hs ? hs.label : hotspotId}". Bấm điểm thứ 2 để nối, hoặc bấm "Khoanh tròn điểm chọn".`;
      fb.className = "pinboard-feedback";
    }
    renderMapModal();
    return;
  }

  if (state.mapSelection === hotspotId) {
    // Double click / second click on same point circles it
    circleSelectedMapHotspot();
    return;
  }

  const fromId = state.mapSelection;
  const toId = hotspotId;
  state.mapSelection = null;

  const res = window.ChronoEngine.evaluateMapDeduction(mapCfg.deductions, "connect", [fromId, toId]);
  if (res.matched) {
    applyMapDeduction(res.deduction, { type: "line", from: fromId, to: toId, solved: true });
  } else {
    state.mapDrawings.push({ type: "line", from: fromId, to: toId, solved: false });
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = "Hai địa điểm này chưa tạo ra mâu thuẫn lộ trình rõ ràng. Hãy đối chiếu lại giờ đóng dấu và địa hình!";
      fb.className = "pinboard-feedback err";
    }
    renderMapModal();
  }
}

function circleSelectedMapHotspot() {
  const mapCfg = state.data && state.data.map;
  if (!mapCfg || !state.mapSelection) return;
  const targetId = state.mapSelection;
  state.mapSelection = null;

  const res = window.ChronoEngine.evaluateMapDeduction(mapCfg.deductions, "circle", [targetId]);
  if (res.matched) {
    applyMapDeduction(res.deduction, { type: "circle", target: targetId, solved: true });
  } else {
    state.mapDrawings.push({ type: "circle", target: targetId, solved: false });
    const fb = document.getElementById("map-feedback");
    if (fb) {
      fb.textContent = "Điểm này chưa phải điểm mù địa hình cần khoanh dấu.";
      fb.className = "pinboard-feedback err";
    }
    renderMapModal();
  }
}

function applyMapDeduction(deduction, drawing) {
  const already = state.mapDeductions.some((d) => d.id === deduction.id);
  if (!already) {
    state.mapDeductions.push(deduction);
    state.mapDrawings.push(drawing);
    if (deduction.mapNote && !state.mapNotes.includes(deduction.mapNote)) {
      state.mapNotes.push(deduction.mapNote);
    }
    if (audioSynth) audioSynth.playStamp();
  }
  const fb = document.getElementById("map-feedback");
  if (fb) {
    fb.textContent = `✓ ĐÃ PHÁT HIỆN: ${deduction.title} — ${deduction.summary}`;
    fb.className = "pinboard-feedback ok";
  }
  renderAll();
  renderMapModal();
}

function clearMapDrawings() {
  state.mapSelection = null;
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

  const vbWidth = Number(String(mapCfg.viewBox || "0 0 2400 1792").trim().split(/\s+/)[2]) || 2400;
  const mapScale = vbWidth / 2400;
  svg.style.setProperty("--map-scale", String(mapScale));
  const hitR = Math.round(76 * Math.max(mapScale, 0.48));
  const ringR = Math.round(36 * mapScale);
  const dotR = Math.round(14 * mapScale);
  const circleR = Math.round(88 * mapScale);

  const byId = Object.fromEntries(mapCfg.hotspots.map((h) => [h.id, h]));

  const linesSvg = state.mapDrawings
    .map((d) => {
      if (d.type === "line" && byId[d.from] && byId[d.to]) {
        const a = byId[d.from];
        const b = byId[d.to];
        return `<line class="red-pencil-line ${d.solved ? "is-solved" : ""}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
      }
      if (d.type === "circle" && byId[d.target]) {
        const p = byId[d.target];
        return `<circle class="red-pencil-circle" cx="${p.x}" cy="${p.y}" r="${circleR}" />`;
      }
      return "";
    })
    .join("");

  const hotspotsSvg = mapCfg.hotspots
    .map((h) => {
      const selected = state.mapSelection === h.id;
      return `
        <g class="map-hotspot-group ${selected ? "is-selected" : ""}" data-hotspot-id="${h.id}">
          <circle class="map-hotspot-hit" cx="${h.x}" cy="${h.y}" r="${hitR}" />
          <circle class="map-hotspot-ring" cx="${h.x}" cy="${h.y}" r="${ringR}" />
          <circle class="map-hotspot-dot" cx="${h.x}" cy="${h.y}" r="${dotR}" />
        </g>`;
    })
    .join("");

  svg.innerHTML = linesSvg + hotspotsSvg;
  svg.querySelectorAll(".map-hotspot-group").forEach((g) => {
    g.addEventListener("click", () => handleMapHotspotClick(g.dataset.hotspotId));
  });

  const btnCircle = document.getElementById("btn-map-circle");
  if (btnCircle) btnCircle.disabled = !state.mapSelection;

  const hintEl = document.getElementById("map-selection-hint");
  if (hintEl) {
    if (state.mapSelection && byId[state.mapSelection]) {
      hintEl.textContent = `Đang chọn: ${byId[state.mapSelection].label} — bấm điểm khác để nối hoặc bấm "Khoanh tròn".`;
    } else {
      hintEl.textContent = "Chọn 1 địa điểm trên bản đồ để bắt đầu vẽ bút chì đỏ.";
    }
  }

  const sideCount = document.getElementById("map-side-count");
  if (sideCount) sideCount.textContent = state.mapDeductions.length;

  const listEl = document.getElementById("map-deductions-list");
  if (listEl) {
    listEl.innerHTML = mapCfg.deductions
      .map((d) => {
        const found = state.mapDeductions.some((x) => x.id === d.id);
        return found
          ? `<div class="map-deduction-item is-found"><strong>✓ ${d.title}</strong><span>${d.summary}</span></div>`
          : `<div class="map-deduction-item"><strong>? Chưa giải mã (${d.action === "connect" ? "Nối 2 điểm" : "Khoanh tròn 1 điểm"})</strong><span class="muted">Đối chiếu thư &amp; dấu mộc rồi dùng bút chì đỏ trên bản đồ.</span></div>`;
      })
      .join("");
  }
}

