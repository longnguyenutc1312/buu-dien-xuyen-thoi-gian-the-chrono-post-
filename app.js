// The Chrono Post — Phase 3 Vertical Slice
// State Engine + Pinboard Rule of Three + 3-Day Khu Mỏ Cũ Campaign

const FALLBACK_DATA = {
  campaign: {
    economy: {
      startingMoney: 0,
      dailyShiftPay: 35,
      basePayPerItem: 0,
      dailyHeatingCost: 20,
      familyGoal: 40,
      dailySteamLimit: 2,
      maxPrivateDrawerItems: 2,
      drawerOverflowPenalty: 30
    },
    towns: [
      { id: "khu_mo", name: "Khu Mỏ Cũ", binColor: "#b45309" },
      { id: "xom_cang", name: "Xóm Cảng", binColor: "#0369a1" }
    ],
    flags: {
      dam_warned: { townId: "khu_mo", defaultValue: false, description: "Kỹ sư trưởng nhận được thư cảnh báo nứt đập." },
      foreman_exposed: { townId: "khu_mo", defaultValue: false, description: "Sổ sách gian lận của cai mỏ bị phanh phui." }
    }
  },
  letters: [
    {
      id: "d1_post_street_rename",
      day: 1,
      itemType: "postcard",
      era: "present",
      townId: "khu_mo",
      exterior: {
        senderName: "Bà Tư Tạp Hóa",
        recipientName: "Chú Ba Thợ Mỏ",
        addressText: "Số 12 Phố Đập Cũ, Khu Mỏ Cũ",
        postmarkYear: 1998,
        stampNote: "Tem phổ thông 1998, mực đóng dấu còn rất mới."
      },
      body: {
        text: "Chú Ba nhớ ghé tiệm mới nhé, Phố Đập Cũ mới đổi tên thành Đường Bình Minh tuần trước rồi đấy!",
        updatesMapNote: "Phố Đập Cũ (1998) -> Đường Bình Minh"
      }
    },
    {
      id: "d1_env_dam_crack",
      day: 1,
      itemType: "envelope",
      era: "future",
      townId: "khu_mo",
      exterior: {
        senderName: "Lưu trữ Bưu cục TW",
        recipientName: "Kỹ sư Trần Minh",
        addressText: "Trạm Thủy Lợi, Đường Bình Minh, Khu Mỏ Cũ",
        postmarkYear: 2004,
        stampNote: "Dấu bưu điện mờ nhòe: 'KHẨN - NĂM 2004'. Giấy sờn lạnh.",
        xrayObject: {
          shapeId: "broken_blueprint_key",
          hintText: "Bóng mờ của một mảnh bản vẽ kỹ thuật gấp tư và chìa khóa đồng."
        }
      },
      body: {
        text: "Báo cáo điều tra sự cố vỡ đập năm 1998: vết nứt ở cửa xả số 3 đã xuất hiện từ tháng 11/1998 nhưng bị cai mỏ giấu nhẹm.",
        hiddenClueId: "clue_future_dam_report"
      },
      rerouteOptions: [
        {
          targetCharacterId: "eng_tran_minh_1998",
          targetLabel: "Kỹ sư Trần Minh (Hiện tại - 1998)",
          setsFlag: "dam_warned",
          salaryPenalty: 15
        }
      ]
    },
    {
      id: "d1_env_harbor_meds",
      day: 1,
      itemType: "envelope",
      era: "present",
      townId: "xom_cang",
      exterior: {
        senderName: "Kho Dược Tỉnh",
        recipientName: "Y sĩ Lan",
        addressText: "Trạm Xá Xóm Cảng",
        postmarkYear: 1998,
        stampNote: "Tem chữ thập đỏ, gửi bảo đảm.",
        xrayObject: {
          shapeId: "medicine_vial",
          hintText: "Bóng mờ của 2 ống thủy tinh nhỏ."
        }
      },
      body: {
        text: "Lô thuốc kháng sinh tháng này bị cắt giảm một nửa nếu ngân sách tỉnh chuyển sang gia cố đập Khu Mỏ.",
        hiddenClueId: "clue_present_harbor_budget"
      }
    }
  ]
};

const state = {
  data: null,
  day: 1,
  money: 0,
  steamLeft: 2,
  flags: {},
  sack: [],
  activeMail: null,
  drawer: [],
  mapNotes: [],
  clues: [],
  solvedClusters: [],
  pinSelection: { past: null, present: null, future: null },
  mapDeductions: [],
  mapSelection: null,
  mapDrawings: [],
  totalSortedCount: 0,
  totalReroutePenalty: 0,
  dayStats: { sortedCount: 0, reroutePenalty: 0 },
  magnifierActive: false,
  revealedMicroClues: {},
  coalLitTonight: true,
  coldTonight: false,
  coalNightsLit: 0,
  coldNightsCount: 0,
  familyFundSaved: 0,
  onboarding: {
    active: false,
    inspectedFirstMail: false
  }
};

let steamTimer = null;
let steamProgress = 0;
const audioSynth = typeof PostalAudioSynth !== "undefined" ? new PostalAudioSynth() : null;
let ambienceEnabled = false;

async function init() {
  try {
    const res = await fetch("data/vertical_slice_khu_mo.json");
    if (!res.ok) throw new Error("Fetch failed");
    state.data = await res.json();
  } catch {
    state.data = FALLBACK_DATA;
  }

  const eco = state.data.campaign.economy;
  state.money = eco.startingMoney;
  state.steamLeft = eco.dailySteamLimit;
  for (const [k, v] of Object.entries(state.data.campaign.flags)) {
    state.flags[k] = v.defaultValue;
  }

  setupDropZones();
  bindEvents();
  startDay(1);
}

const ITEM_TYPE_LABELS = {
  envelope: "PHONG BÌ",
  postcard: "BƯU THIẾP",
  flyer: "TỜ RƠI"
};

const ERA_LABELS = {
  past: "QUÁ KHỨ",
  present: "HIỆN TẠI",
  future: "TƯƠNG LAI"
};

function getItemTypeLabel(itemType) {
  return ITEM_TYPE_LABELS[itemType] || String(itemType || "").toUpperCase();
}

function getEraLabel(era) {
  return ERA_LABELS[era] || String(era || "").toUpperCase();
}

function formatVnd(amount) {
  if (!amount) return "0đ";
  const sign = amount < 0 ? "-" : "";
  return `${sign}${Math.abs(amount)}.000đ`;
}

function getSensoryMotif(dayNum, money, coldTonight) {
  const dayNotes = {
    1: "Mưa phùn lất phất gõ mái tôn. Bếp than còn ấm, tiếng nước thượng nguồn xa xăm.",
    2: "Mưa nặng hạt dần, gió bắc lùa qua khe cửa gỗ. Nhiệt độ ngoài trời giảm sâu.",
    3: "Gió bão giật mạnh trên mái tôn, tiếng rì rầm từ phía đập vọng về mỗi lúc một rõ.",
    4: "02:15 cận kề — mưa xối xả, hơi lạnh thấm qua từng kẽ ngón tay."
  };
  const base = dayNotes[dayNum] || dayNotes[1];
  if (coldTonight || money < 0) {
    return `${base} [Tắt lò than: hơi thở bốc khói, kính lúp rung nhẹ, dấu mộc đóng lệch góc]`;
  }
  return base;
}

function getCharacterDateLabel(dayNum) {
  const baseDay = 14 + dayNum; // Ngày 1 = 15/11/1998
  return `${baseDay}/11/1998`;
}

const DANGER_MAIL_IDS = new Set([
  "d1_env_dam_report_2004",
  "d2_env_future_warning",
  "d3_env_dam_collapsed",
  "d3_env_future_harbor_tragedy",
  "d3_env_butterfly_harbor_cut",
  "d4_env_ending_a",
  "d4_env_ending_b"
]);

function updateMusicMood() {
  if (!audioSynth || typeof audioSynth.setMood !== "function") return;
  const pinOpen = !document.getElementById("pinboard-modal").classList.contains("hidden");
  const mapOpen = !document.getElementById("map-modal").classList.contains("hidden");
  if (pinOpen || mapOpen) {
    audioSynth.setMood("mystery");
    return;
  }
  const m = state.activeMail;
  if (m) {
    if (m.isFamilyMail) {
      audioSynth.setMood("warm_family");
      return;
    }
    if (DANGER_MAIL_IDS.has(m.id)) {
      audioSynth.setMood("danger");
      return;
    }
    if (m.era === "future" || m.id.includes("bribe") || m.id.includes("seized")) {
      audioSynth.setMood("tense");
      return;
    }
  }
  if (state.day >= 3 || state.coldTonight) {
    audioSynth.setMood("tense");
    return;
  }
  audioSynth.setMood("calm");
}

function startDay(dayNum) {
  state.day = dayNum;
  state.steamLeft = state.data.campaign.economy.dailySteamLimit;
  state.dayStats = { sortedCount: 0, reroutePenalty: 0 };
  state.sack = ChronoEngine.buildDaySack(state.data, dayNum, state.flags);
  state.activeMail = null;
  resetToolOutputs();
  renderAll();
  if (state.coldTonight && audioSynth) audioSynth.playStinger("cold_shiver");
  updateMusicMood();
}

function returnActiveDrawerItemIfNeeded() {
  if (!state.activeMail) return;
  const inTray = state.sack.some((m) => m.id === state.activeMail.id);
  if (!inTray) {
    state.drawer.push(state.activeMail);
  }
}

function scrollDeskIntoViewOnMobile() {
  if (window.innerWidth <= 960) {
    const desk = document.getElementById("desk-stage");
    if (desk) desk.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function selectMailFromTray(index) {
  const picked = state.sack[index];
  if (!picked) return;
  returnActiveDrawerItemIfNeeded();
  state.activeMail = picked;
  if (audioSynth) audioSynth.playPaper(picked.era);
  resetToolOutputs();
  renderAll();
  scrollDeskIntoViewOnMobile();
}

function removeActiveMailFromTray() {
  if (!state.activeMail) return;
  const idx = state.sack.findIndex((m) => m.id === state.activeMail.id);
  if (idx !== -1) {
    state.sack.splice(idx, 1);
  }
}

function resetToolOutputs() {
  document.getElementById("lamp-output").textContent = "Kéo phong bì vào đây hoặc bấm nút để soi bóng mờ";
  document.getElementById("magnifier-output").textContent = state.magnifierActive
    ? "Kính lúp đang BẬT — rê chuột lên vùng nghi vấn trên thư để soi vi chi tiết."
    : "Bật kính lúp để soi dấu mộc nhòe, vết tẩy xóa & mép phong bì";
  document.getElementById("kettle-output").textContent = "Giữ chuột để hơ mở phong bì (-1 hơi nước)";
  document.getElementById("steam-progress").style.width = "0%";
  document.getElementById("desk-stage").classList.remove("lamp-lit");
  document.getElementById("zone-lamp").classList.remove("tool-active");
  document.getElementById("xray-preview").classList.add("hidden");
  document.getElementById("envelope-xray-layer").classList.remove("visible");
  document.getElementById("active-mail-card").classList.remove("steam-holding");
  document.getElementById("zone-kettle").classList.remove("tool-active");
  document.getElementById("active-mail-card").style.setProperty("--steam-progress", "0");
  document.getElementById("active-mail-card").style.setProperty("--curl-deg", "0deg");
  document.getElementById("stamp-overlay").classList.add("hidden");
  syncMagnifierUI();
}

function syncMagnifierUI() {
  const card = document.getElementById("active-mail-card");
  const lens = document.getElementById("magnifier-lens");
  const btn = document.getElementById("btn-inspect-mag");
  const zone = document.getElementById("zone-magnifier");
  const on = Boolean(state.magnifierActive && state.activeMail);
  if (card) card.classList.toggle("magnifier-active", on);
  if (lens) {
    lens.classList.toggle("hidden", !on);
    lens.classList.toggle("is-cold", Boolean(state.coldTonight));
  }
  if (btn) {
    btn.textContent = state.magnifierActive ? "Kính Lúp: Bật" : "Kính Lúp: Tắt";
    btn.classList.toggle("is-active", state.magnifierActive);
  }
  if (zone) zone.classList.toggle("tool-active", state.magnifierActive);
}

function inspectMagnifier(forceOn) {
  state.magnifierActive = typeof forceOn === "boolean" ? forceOn : !state.magnifierActive;
  pulseTool("zone-magnifier");
  syncMagnifierUI();
  if (!state.activeMail) {
    document.getElementById("magnifier-output").textContent = state.magnifierActive
      ? "Kính lúp đã BẬT — chọn một lá thư rồi rê chuột lên vùng vi chi tiết."
      : "Bật kính lúp để soi dấu mộc nhòe, vết tẩy xóa & mép phong bì";
    if (audioSynth) audioSynth.playStinger("magnifier_tick");
    return;
  }
  const ext = state.activeMail.exterior;
  document.getElementById("magnifier-output").textContent = state.magnifierActive
    ? `KÍNH LÚP BẬT (Năm ${ext.postmarkYear}): ${ext.stampNote || ""} Rê kính lúp vào các vùng nghi vấn trên thư!`
    : `Năm ${ext.postmarkYear} — ${ext.stampNote || "Không có dấu hiệu bất thường."}`;
  if (audioSynth) {
    audioSynth.playStinger("magnifier_tick");
    audioSynth.playPaper(state.activeMail.era);
  }
  if (state.magnifierActive) markOnboardingInspected();
}

function revealMicroClue(clueId) {
  if (!state.activeMail || !Array.isArray(state.activeMail.microClues)) return;
  const mc = state.activeMail.microClues.find((x) => x.id === clueId);
  if (!mc) return;
  if (!state.revealedMicroClues[clueId]) {
    state.revealedMicroClues[clueId] = true;
    const spot = document.querySelector(`[data-magnify-target="${clueId}"]`);
    if (spot) spot.classList.add("is-revealed");
    if (audioSynth) audioSynth.playStinger("clue_found");
  }
  document.getElementById("magnifier-output").textContent = `VI CHI TIẾT: ${mc.revealedText}`;
}

function inspectLamp() {
  if (!state.activeMail) return;
  const xray = state.activeMail.exterior.xrayObject;
  const desk = document.getElementById("desk-stage");
  const preview = document.getElementById("xray-preview");
  const xrayLayer = document.getElementById("envelope-xray-layer");
  const xrayUse = document.getElementById("envelope-xray-use");

  if (xray) {
    desk.classList.add("lamp-lit");
    document.getElementById("zone-lamp").classList.add("tool-active");
    preview.classList.remove("hidden");
    xrayUse.setAttribute("href", `#${xray.shapeId}`);
    xrayLayer.classList.add("visible");
    document.getElementById("xray-svg-wrap").innerHTML = `<svg viewBox="0 0 120 80" class="xray-svg"><use href="#${xray.shapeId}"></use></svg>`;
    document.getElementById("xray-hint-text").textContent = xray.hintText;
    document.getElementById("lamp-output").textContent = `X-RAY: ${xray.hintText}`;
  } else {
    desk.classList.remove("lamp-lit");
    document.getElementById("zone-lamp").classList.remove("tool-active");
    preview.classList.add("hidden");
    xrayLayer.classList.remove("visible");
    document.getElementById("lamp-output").textContent =
      "Không thấy vật thể lạ bên trong (hoặc là bưu thiếp).";
  }
  if (audioSynth) audioSynth.playPaper(state.activeMail.era);
  markOnboardingInspected();
}

function pulseTool(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("tool-pulse");
  void el.offsetWidth;
  el.classList.add("tool-pulse");
}

// inspectMagnifier moved above with syncMagnifierUI & revealMicroClue

function flipPostcard() {
  if (!state.activeMail || state.activeMail.itemType === "envelope") return;
  if (audioSynth) audioSynth.playPaper(state.activeMail.era);
  state.onboarding.inspectedFirstMail = true;
  openActiveMail(false);
}

function spawnSteamPuff() {
  const container = document.getElementById("steam-particles");
  if (!container) return;
  const img = document.createElement("img");
  const puffIdx = Math.floor(Math.random() * 5);
  img.src = `Model_Props 2D/PNG/White puff/whitePuff0${puffIdx}.png`;
  img.className = "steam-puff";
  img.style.left = `${40 + Math.random() * 20}%`;
  img.style.top = `${52 + Math.random() * 12}%`;
  container.appendChild(img);
  setTimeout(() => img.remove(), 1100);
}

function startSteamHold() {
  if (!state.activeMail || state.activeMail.itemType !== "envelope" || state.activeMail._opened) return;
  if (state.steamLeft <= 0) {
    document.getElementById("kettle-output").textContent = "Hết hơi nước hôm nay! Hãy giao thư đi hoặc cất ngăn kéo.";
    return;
  }
  steamProgress = 0;
  clearInterval(steamTimer);
  document.getElementById("zone-kettle").classList.add("tool-active");
  document.getElementById("active-mail-card").classList.add("steam-holding");
  steamTimer = setInterval(() => {
    steamProgress += 8;
    const pct = Math.min(100, steamProgress);
    const norm = pct / 100;
    document.getElementById("steam-progress").style.width = `${pct}%`;
    document.getElementById("active-mail-card").style.setProperty("--steam-progress", String(norm));
    document.getElementById("active-mail-card").style.setProperty("--curl-deg", `${norm * 14}deg`);
    if (audioSynth) audioSynth.updateSteamHiss(norm);
    if (pct % 24 === 0) spawnSteamPuff();
    if (steamProgress >= 100) {
      clearInterval(steamTimer);
      openActiveMail(true);
    }
  }, 90);
}

function cancelSteamHold() {
  clearInterval(steamTimer);
  if (audioSynth) audioSynth.stopSteamHiss();
  document.getElementById("zone-kettle").classList.remove("tool-active");
  document.getElementById("active-mail-card").classList.remove("steam-holding");
  if (steamProgress < 100) {
    steamProgress = 0;
    document.getElementById("steam-progress").style.width = "0%";
    document.getElementById("active-mail-card").classList.remove("steam-holding");
  document.getElementById("zone-kettle").classList.remove("tool-active");
  document.getElementById("active-mail-card").style.setProperty("--steam-progress", "0");
    document.getElementById("active-mail-card").style.setProperty("--curl-deg", "0deg");
  }
}

function openActiveMail(consumeSteam) {
  if (!state.activeMail || state.activeMail._opened) return;
  if (consumeSteam) {
    state.steamLeft -= 1;
    if (audioSynth) audioSynth.playEnvelopeOpen();
  }
  state.activeMail._opened = true;
  document.getElementById("active-mail-card").classList.remove("steam-holding");
  document.getElementById("zone-kettle").classList.remove("tool-active");
  document.getElementById("active-mail-card").style.setProperty("--steam-progress", "0");
  document.getElementById("active-mail-card").style.setProperty("--curl-deg", "0deg");

  const body = state.activeMail.body;
  if (body.updatesMapNote && !state.mapNotes.includes(body.updatesMapNote)) {
    state.mapNotes.push(body.updatesMapNote);
    showActionToast("📝 Đã ghi chú địa danh mới vào Sổ tay!");
  }
  if (body.hiddenClueId && !state.clues.includes(body.hiddenClueId)) {
    state.clues.push(body.hiddenClueId);
    if (state.day === 1 && state.clues.length === 1) {
      showActionToast("🔓 Đã mở khóa Bảng Điều Tra & thu thập manh mối đầu tiên!");
    } else {
      showActionToast("🔍 Đã thu thập thêm manh mối mới!");
    }
  }
  if (audioSynth && DANGER_MAIL_IDS.has(state.activeMail.id)) {
    audioSynth.playStinger("danger_reveal");
  }
  state.onboarding.inspectedFirstMail = true;
  renderAll();
}

function triggerStampAndShake(labelText, isReroute) {
  const desk = document.getElementById("desk-stage");
  const stamp = document.getElementById("stamp-overlay");
  stamp.textContent = labelText;
  stamp.classList.remove("hidden", "stamp-normal", "stamp-crooked");
  if (!isReroute) stamp.classList.add("stamp-normal");
  if (state.coldTonight || state.money < 0) stamp.classList.add("stamp-crooked");
  desk.classList.remove("shake", "desk-shake-active");
  void desk.offsetWidth;
  desk.classList.add("desk-shake-active");
  if (audioSynth) audioSynth.playStampThud();
}

function applyReroute() {
  if (!state.activeMail || !state.activeMail.rerouteOptions) return;
  const idx = Number(document.getElementById("reroute-select").value);
  const opt = state.activeMail.rerouteOptions[idx];
  if (!opt) return;
  state.activeMail._rerouted = opt;
  triggerStampAndShake("CHUYỂN HƯỚNG", true);
  if (audioSynth) audioSynth.playStinger("reroute_sacrifice");
  renderAll();
}

function sortActiveMailToTown(townId) {
  if (!state.activeMail) return;
  if (state.activeMail.isPersonalMail || state.activeMail.isFamilyMail) return;
  const mail = state.activeMail;

  if (mail._rerouted) {
    state.dayStats.reroutePenalty += mail._rerouted.salaryPenalty;
    state.totalReroutePenalty += mail._rerouted.salaryPenalty;
    state.flags[mail._rerouted.setsFlag] = true;
  }
  if (mail.townId === townId) {
    state.dayStats.sortedCount += 1;
    state.totalSortedCount += 1;
  }

  triggerStampAndShake(mail._rerouted ? "CHUYỂN HƯỚNG" : "ĐÃ PHÂN LOẠI", Boolean(mail._rerouted));
  const townObj = state.data.campaign.towns.find((t) => t.id === townId);
  const remainingCount = Math.max(0, state.sack.length - 1);
  showActionToast(`✉ Đã xếp thư vào Hộc ${townObj ? townObj.name : townId} (còn ${remainingCount} thư)`);
  dismissOnboarding();
  setTimeout(() => {
    removeActiveMailFromTray();
    state.activeMail = null;
    resetToolOutputs();
    renderAll();
  }, 150);
}

function keepPersonalMail() {
  if (!state.activeMail) return;
  if (!(state.activeMail.isPersonalMail || state.activeMail.isFamilyMail)) return;
  triggerStampAndShake("CẤT TÚI CÁ NHÂN", false);
  showActionToast("👜 Đã cất thư vào Túi Cá Nhân.");
  dismissOnboarding();
  setTimeout(() => {
    removeActiveMailFromTray();
    state.activeMail = null;
    resetToolOutputs();
    renderAll();
  }, 150);
}

function storeInDrawer() {
  if (!state.activeMail) return;
  showActionToast("🗄️ Đã cất thư vào Ngăn kéo riêng.");
  dismissOnboarding();
  if (audioSynth) audioSynth.playDrawerSlide();
  removeActiveMailFromTray();
  state.drawer.push(state.activeMail);
  state.activeMail = null;
  resetToolOutputs();
  renderAll();
}

function pullFromDrawer(index) {
  const picked = state.drawer.splice(index, 1)[0];
  if (!picked) return;
  if (audioSynth) audioSynth.playDrawerSlide();
  returnActiveDrawerItemIfNeeded();
  state.activeMail = picked;
  resetToolOutputs();
  renderAll();
  scrollDeskIntoViewOnMobile();
}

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

function resetCampaign() {
  const eco = state.data.campaign.economy;
  state.money = eco.startingMoney;
  state.steamLeft = eco.dailySteamLimit;
  for (const [k, v] of Object.entries(state.data.campaign.flags)) {
    state.flags[k] = v.defaultValue;
  }
  state.drawer = [];
  state.mapNotes = [];
  state.clues = [];
  state.solvedClusters = [];
  state.pinSelection = { past: null, present: null, future: null };
  state.mapDeductions = [];
  state.mapSelection = null;
  state.mapDrawings = [];
  state.totalSortedCount = 0;
  state.totalReroutePenalty = 0;
  state.magnifierActive = false;
  state.revealedMicroClues = {};
  state.coalLitTonight = true;
  state.coldTonight = false;
  state.coalNightsLit = 0;
  state.coldNightsCount = 0;
  state.familyFundSaved = 0;
  state.onboarding = { active: false, inspectedFirstMail: false };
  startDay(1);
}

function renderActiveMailMicroClues(mail) {
  const box = document.getElementById("micro-clues-box");
  if (!box) return;
  const list = Array.isArray(mail && mail.microClues)
    ? mail.microClues.filter((mc) => mc.surface === "exterior" || (mail._opened && mc.surface === "body"))
    : [];
  if (list.length === 0) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  box.classList.remove("hidden");
  box.innerHTML = list
    .map((mc) => {
      const revealed = Boolean(state.revealedMicroClues[mc.id]);
      return `
        <div class="micro-clue-spot ${revealed ? "is-revealed" : ""}" data-magnify-target="${mc.id}">
          <span class="muted">[Soi Kính Lúp: ${mc.targetLabel}]</span>
          <div class="micro-clue-blur">${mc.revealedText}</div>
        </div>`;
    })
    .join("");
}

function renderAll() {
  const eco = state.data.campaign.economy;
  const familyGoal = eco.familyGoal || 40;
  document.getElementById("hud-char-date").textContent = getCharacterDateLabel(state.day);
  document.getElementById("hud-money").textContent = formatVnd(state.money);
  const hudFamily = document.getElementById("hud-family");
  if (hudFamily) {
    const currentSaved = Math.min(familyGoal, Math.max(0, state.money));
    hudFamily.textContent = `${formatVnd(currentSaved)} / ${formatVnd(familyGoal)}`;
  }
  document.getElementById("hud-heat").textContent = state.coldTonight
    ? "Tắt (Lạnh cóng)"
    : `Ấm (-${formatVnd(eco.dailyHeatingCost)})`;
  const frostEl = document.getElementById("desk-frost-overlay");
  if (frostEl) frostEl.classList.toggle("hidden", !state.coldTonight);
  const sensoryEl = document.getElementById("desk-sensory-note");
  if (sensoryEl) {
    sensoryEl.textContent = getSensoryMotif(state.day, state.money, state.coldTonight);
    sensoryEl.classList.toggle("is-freezing", state.coldTonight || state.money < 0);
  }
  document.getElementById("hud-steam").textContent = `${state.steamLeft} / ${eco.dailySteamLimit}`;
  document.getElementById("hud-drawer").textContent = `${state.drawer.length} / ${eco.maxPrivateDrawerItems}`;
  document.getElementById("sack-count").textContent = state.sack.length;

  const activeIsInTray = state.activeMail && state.sack.some((m) => m.id === state.activeMail.id);
  document.getElementById("btn-end-day").disabled = state.sack.length > 0 || (Boolean(state.activeMail) && !activeIsInTray);
  document.getElementById("btn-store-drawer").disabled = !state.activeMail;

  document.getElementById("mail-tray-list").innerHTML = state.sack.length
    ? state.sack
        .map((m, idx) => {
          const isAct = state.activeMail && state.activeMail.id === m.id;
          return `
            <li class="tray-item ${isAct ? "active" : ""}" onclick="selectMailFromTray(${idx})">
              <div class="tray-item-top">
                <span class="badge">${getItemTypeLabel(m.itemType)} • ${m.exterior.postmarkYear}</span>
                <span class="muted">${m._opened ? "Đã mở" : "Chưa mở"}</span>
              </div>
              <div><strong>${m.exterior.recipientName}</strong></div>
              <div class="muted">${m.exterior.addressText}</div>
            </li>`;
        })
        .join("")
    : `<li class="muted">Đã xử lý hết thư trong ca.</li>`;

  // Render active mail
  const card = document.getElementById("active-mail-card");
  const emptyMsg = document.getElementById("empty-desk-msg");
  if (!state.activeMail) {
    card.classList.add("hidden");
    emptyMsg.classList.remove("hidden");
  } else {
    const m = state.activeMail;
    emptyMsg.classList.add("hidden");
    card.classList.remove("hidden", "era-past", "era-present", "era-future", "is-flyer");
    card.classList.add(`era-${m.era}`);
    card.classList.toggle("is-flyer", m.itemType === "flyer");
    document.getElementById("mail-type-badge").textContent = getItemTypeLabel(m.itemType);
    document.getElementById("mail-era-badge").textContent = getEraLabel(m.era);
    document.getElementById("mail-reroute-badge").classList.toggle("hidden", !m._rerouted);
    document.getElementById("mail-sender").textContent = m.exterior.senderName;
    document.getElementById("mail-recipient").textContent = m._rerouted ? m._rerouted.targetLabel : m.exterior.recipientName;
    document.getElementById("mail-address").textContent = m.exterior.addressText;
    document.getElementById("mail-year").textContent = m.exterior.postmarkYear;

    document.getElementById("mail-body-box").classList.toggle("hidden", !m._opened);
    let bodyText = m.body.text;
    if (m.id === "d4_payroll_summary" || m.id === "d4_family_epilogue") {
      const shiftPay = eco.dailyShiftPay != null ? eco.dailyShiftPay : 35;
      const coalCost = eco.dailyHeatingCost != null ? eco.dailyHeatingCost : 20;
      const totalPay = 4 * shiftPay;
      const totalHeat = state.coalNightsLit * coalCost;
      const totalPenalty = state.totalReroutePenalty + state.dayStats.reroutePenalty;
      const projectedBalance = state.money + shiftPay - state.dayStats.reroutePenalty;
      const projectedFamily = Math.min(familyGoal, Math.max(0, projectedBalance));
      const famOutcome = ChronoEngine.resolveFamilyOutcome(projectedFamily, familyGoal);
      if (m.id === "d4_payroll_summary") {
        const note =
          state.coldNightsCount > 0 || projectedBalance < 0
            ? ` (Đã tắt lò than ${state.coldNightsCount} đêm để dồn tiền.)`
            : "";
        bodyText = bodyText
          .replace("{totalPay}", formatVnd(totalPay))
          .replace("{coalNights}", String(state.coalNightsLit))
          .replace("{totalHeat}", formatVnd(totalHeat))
          .replace("{totalPenalty}", formatVnd(totalPenalty))
          .replace("{familySent}", formatVnd(projectedFamily))
          .replace("{balance}", formatVnd(projectedBalance))
          .replace("{financeNote}", note);
      } else {
        bodyText = bodyText.replace("{familyEpilogueNote}", famOutcome.note);
      }
    }
    document.getElementById("mail-body-text").textContent = bodyText;
    const attachBox = document.getElementById("mail-attachment");
    const attachImg = document.getElementById("mail-attachment-img");
    const attachCap = document.getElementById("mail-attachment-caption");
    if (attachBox && attachImg && attachCap) {
      if (m._opened && m.body && m.body.attachmentImage) {
        attachImg.src = m.body.attachmentImage;
        attachImg.alt = m.body.attachmentCaption || "Ảnh đính kèm trong thư";
        attachCap.textContent = m.body.attachmentCaption || "";
        attachBox.classList.remove("hidden");
      } else {
        attachBox.classList.add("hidden");
        attachImg.removeAttribute("src");
        attachCap.textContent = "";
      }
    }
    renderActiveMailMicroClues(m);
    syncMagnifierUI();
    updateMusicMood();

    const isEnv = m.itemType === "envelope";
    const isPersonal = Boolean(m.isPersonalMail || m.isFamilyMail);
    document.getElementById("btn-flip-postcard").classList.toggle("hidden", isEnv || m._opened);
    document.getElementById("btn-steam-hold").classList.toggle("hidden", !isEnv || m._opened);
    const btnKeepPersonal = document.getElementById("btn-keep-personal");
    if (btnKeepPersonal) {
      btnKeepPersonal.classList.toggle("hidden", !(isPersonal && m._opened));
    }

    const reroutePanel = document.getElementById("reroute-panel");
    if (m.rerouteOptions && m.rerouteOptions.length > 0 && !m._rerouted) {
      reroutePanel.classList.remove("hidden");
      document.getElementById("reroute-select").innerHTML = m.rerouteOptions
        .map((o, i) => `<option value="${i}">${o.targetLabel} (Phạt -${formatVnd(o.salaryPenalty)})</option>`)
        .join("");
    } else {
      reroutePanel.classList.add("hidden");
    }
  }

  // Render town bins
  const disableTownBins = !state.activeMail || Boolean(state.activeMail.isPersonalMail || state.activeMail.isFamilyMail);
  document.getElementById("town-bins").innerHTML = state.data.campaign.towns
    .map(
      (t) => `
      <div class="town-bin" data-town-id="${t.id}">
        <div>
          <strong>${t.name}</strong>
          <div class="muted">${t.id}</div>
        </div>
        <button class="btn" onclick="sortActiveMailToTown('${t.id}')" ${disableTownBins ? "disabled" : ""}>Giao vào hộc</button>
      </div>`
    )
    .join("");
  bindBinDrops();

  // Render drawer
  document.getElementById("drawer-list").innerHTML = state.drawer
    .map(
      (d, idx) => `
      <li class="drawer-item" onclick="pullFromDrawer(${idx})">
        <span>${d.exterior.recipientName} (${d.exterior.postmarkYear})</span>
        <button type="button" class="btn" onclick="event.stopPropagation(); pullFromDrawer(${idx})">Lấy ra</button>
      </li>`
    )
    .join("");

  // Render notes & flags
  document.getElementById("map-notes-list").innerHTML = state.mapNotes.length
    ? state.mapNotes.map((n) => `<li>• ${n}</li>`).join("")
    : `<li class="muted">Chưa có cập nhật mới.</li>`;

  document.getElementById("clues-list").innerHTML = state.clues.length
    ? state.clues
        .map((cid) => {
          const clueObj = state.data.pinboard.clues.find((item) => item.id === cid);
          if (!clueObj) return `<li>• ${cid}</li>`;
          const disp = window.ChronoEngine.getClueDisplayState(clueObj, state.flags);
          return disp.isInvalidated
            ? `<li>• <s class="muted">${clueObj.title}</s></li>`
            : `<li>• ${clueObj.title}</li>`;
        })
        .join("")
    : `<li class="muted">Chưa mở được manh mối nào.</li>`;

  document.getElementById("flags-debug-list").innerHTML = Object.entries(state.flags)
    .map(([k, v]) => `<li><code>${k}</code>: <strong>${v}</strong></li>`)
    .join("");

  document.getElementById("solved-count").textContent = state.solvedClusters.length;
  const mapCountEl = document.getElementById("map-deduction-count");
  if (mapCountEl) mapCountEl.textContent = state.mapDeductions.length;

  // Progressive Disclosure on Day 1: hide Map/Pinboard until relevant
  const btnMap = document.getElementById("btn-open-map");
  if (btnMap) {
    const showMap = state.day > 1 || state.mapNotes.length > 0 || state.totalSortedCount >= 2 || state.mapDeductions.length > 0;
    btnMap.classList.toggle("hidden", !showMap);
  }
  const btnPinboard = document.getElementById("btn-open-pinboard");
  if (btnPinboard) {
    const showPinboard = state.day > 1 || state.clues.length > 0 || state.solvedClusters.length > 0;
    btnPinboard.classList.toggle("hidden", !showPinboard);
  }

  renderObjectiveBar();
  renderPinboard();
  updateOnboardingHighlight();
}

let actionToastTimer = null;
function showActionToast(message, durationMs = 2400) {
  const el = document.getElementById("action-toast");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden");
  if (actionToastTimer) clearTimeout(actionToastTimer);
  actionToastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, durationMs);
}

function renderObjectiveBar() {
  const bar = document.getElementById("objective-bar");
  if (!bar) return;
  const remaining = state.sack.length;

  if (remaining === 0 && !state.activeMail) {
    bar.classList.add("is-complete");
    bar.textContent = "✅ Đã xử lý hết thư! Bấm \"Kết thúc ca\" ở góc trên để tổng kết & nhận lương.";
    return;
  }

  bar.classList.remove("is-complete");
  if (!state.activeMail) {
    bar.textContent = `📌 Việc cần làm: Chọn 1 bưu phẩm trong Khay Thư (còn ${remaining} thư).`;
    return;
  }

  const m = state.activeMail;
  if (m.isPersonalMail || m.isFamilyMail) {
    bar.textContent = m._opened
      ? `📌 Việc cần làm: Bấm "Đã đọc — Cất vào Túi Cá Nhân" (còn ${remaining} thư).`
      : `📌 Việc cần làm: Mở đọc thư riêng, rồi bấm "Cất vào Túi Cá Nhân" (còn ${remaining} thư).`;
    return;
  }

  if (m.itemType !== "envelope" && !m._opened) {
    bar.textContent = `📌 Việc cần làm: Bấm "Lật mặt sau" để đọc, rồi giao vào đúng Hộc Thị Trấn (còn ${remaining} thư).`;
    return;
  }

  bar.textContent = `📌 Việc cần làm: Kiểm tra địa chỉ / Đèn & Kính lúp, rồi kéo hoặc bấm giao vào Hộc Thị Trấn (còn ${remaining} thư).`;
}

function startOnboarding() {
  if (state.day !== 1) return;
  state.onboarding = { active: true, inspectedFirstMail: false };
  updateOnboardingHighlight();
}

function dismissOnboarding() {
  if (!state.onboarding.active) return;
  state.onboarding.active = false;
  updateOnboardingHighlight();
}

function markOnboardingInspected() {
  if (!state.onboarding.active || state.onboarding.inspectedFirstMail) return;
  state.onboarding.inspectedFirstMail = true;
  updateOnboardingHighlight();
}

function getOnboardingTargetSpec() {
  if (!state.activeMail) {
    const firstItem = document.querySelector("#mail-tray-list li:first-child");
    return firstItem
      ? {
          el: firstItem,
          step: "BƯỚC 1/2",
          title: "Chọn lá thư đầu tiên",
          text: "Bấm vào bưu phẩm đầu tiên trong khay để đặt lên bàn kiểm tra.",
          prefer: "right"
        }
      : null;
  }

  if (!state.onboarding.inspectedFirstMail) {
    const flipBtn = document.getElementById("btn-flip-postcard");
    if (flipBtn && !flipBtn.classList.contains("hidden")) {
      return {
        el: flipBtn,
        step: "BƯỚC 1/2",
        title: "Đọc mặt sau (Miễn phí)",
        text: "Bưu thiếp không dán kín — bấm Lật mặt sau để đọc nội dung.",
        prefer: "bottom"
      };
    }
    if (state.activeMail.exterior && state.activeMail.exterior.xrayObject) {
      return {
        el: document.getElementById("btn-inspect-lamp"),
        step: "BƯỚC 1/2",
        title: "Soi Đèn Bàn X-Ray",
        text: "Bấm Soi Đèn Bàn để nhìn thấu vật thể bên trong phong bì.",
        prefer: "bottom"
      };
    }
    if (Array.isArray(state.activeMail.microClues) && state.activeMail.microClues.length > 0) {
      return {
        el: document.getElementById("btn-inspect-mag"),
        step: "BƯỚC 1/2",
        title: "Bật Kính Lúp Vi Chi Tiết",
        text: "Bật Kính Lúp rồi rê chuột lên phong bì để soi dấu vết ẩn.",
        prefer: "bottom"
      };
    }
    return {
      el: document.getElementById("zone-lamp"),
      step: "BƯỚC 1/2",
      title: "Kiểm tra bưu phẩm",
      text: "Thử bật Đèn Bàn hoặc Kính Lúp trước khi phân loại.",
      prefer: "bottom"
    };
  }

  if (state.activeMail.isPersonalMail || state.activeMail.isFamilyMail) {
    const personalBtn = document.getElementById("btn-keep-personal");
    if (personalBtn && !personalBtn.classList.contains("hidden")) {
      return {
        el: personalBtn,
        step: "BƯỚC 2/2",
        title: "Cất vào Túi Cá Nhân",
        text: "Thư gia đình không cần giao — bấm để cất vào Túi Cá Nhân.",
        prefer: "bottom"
      };
    }
  }

  return {
    el: document.getElementById("town-bins"),
    step: "BƯỚC 2/2",
    title: "Giao vào Hộc Thị Trấn",
    text: "Kéo lá thư từ mặt bàn (hoặc bấm trực tiếp) vào đúng Hộc Thị Trấn bên phải.",
    prefer: "left"
  };
}

function updateOnboardingHighlight() {
  document.querySelectorAll(".coach-highlight").forEach((node) => {
    node.classList.remove("coach-highlight");
  });

  const callout = document.getElementById("coach-callout");
  if (!callout) return;

  const modalOpen = !document.getElementById("start-shift-modal")?.classList.contains("hidden");
  if (!state.onboarding.active || state.day !== 1 || modalOpen) {
    callout.classList.add("hidden");
    return;
  }

  const spec = getOnboardingTargetSpec();
  if (!spec || !spec.el) {
    callout.classList.add("hidden");
    return;
  }

  spec.el.classList.add("coach-highlight");
  if (window.innerWidth <= 960) {
    const r = spec.el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      spec.el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
  document.getElementById("coach-step-badge").textContent = spec.step;
  document.getElementById("coach-callout-title").textContent = spec.title;
  document.getElementById("coach-callout-text").textContent = spec.text;
  callout.classList.remove("hidden");

  const rect = spec.el.getBoundingClientRect();
  const cRect = callout.getBoundingClientRect();
  const pad = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let arrow = spec.prefer || "bottom";
  let top = 0;
  let left = 0;

  if (vw <= 760) {
    arrow = rect.top > vh * 0.52 ? "bottom" : "top";
    left = Math.max(pad, Math.min(vw - cRect.width - pad, rect.left + rect.width / 2 - cRect.width / 2));
    top = arrow === "bottom" ? rect.top - cRect.height - 12 : rect.bottom + 12;
  } else if (arrow === "right" && rect.right + cRect.width + 20 <= vw) {
    arrow = "left";
    left = rect.right + 14;
    top = rect.top + 8;
  } else if (arrow === "left" && rect.left - cRect.width - 20 >= 0) {
    arrow = "right";
    left = rect.left - cRect.width - 14;
    top = rect.top + 8;
  } else if (arrow === "top" && rect.top - cRect.height - 20 >= 0) {
    arrow = "bottom";
    left = rect.left + rect.width / 2 - cRect.width / 2;
    top = rect.top - cRect.height - 14;
  } else if (arrow === "bottom" && rect.bottom + cRect.height + 20 <= vh) {
    arrow = "top";
    left = rect.left + rect.width / 2 - cRect.width / 2;
    top = rect.bottom + 14;
  } else {
    arrow = "top";
    left = rect.left + rect.width / 2 - cRect.width / 2;
    top = rect.bottom + 14;
  }

  left = Math.max(pad, Math.min(vw - cRect.width - pad, left));
  top = Math.max(pad, Math.min(vh - cRect.height - pad, top));

  callout.setAttribute("data-arrow", arrow);
  callout.style.left = `${Math.round(left)}px`;
  callout.style.top = `${Math.round(top)}px`;
}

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

function startOnboarding() {
  if (state.day !== 1) return;
  state.onboarding = { active: true, inspectedFirstMail: false };
  updateOnboardingHighlight();
}

function dismissOnboarding() {
  if (!state.onboarding.active) return;
  state.onboarding.active = false;
  updateOnboardingHighlight();
}

function markOnboardingInspected() {
  if (!state.onboarding.active || state.onboarding.inspectedFirstMail) return;
  state.onboarding.inspectedFirstMail = true;
  updateOnboardingHighlight();
}

function getOnboardingTargetSpec() {
  if (!state.activeMail) {
    const firstItem = document.querySelector("#mail-tray-list li:first-child");
    return firstItem
      ? {
          el: firstItem,
          step: "BƯỚC 1/2",
          title: "Chọn lá thư đầu tiên",
          text: "Bấm vào bưu phẩm đầu tiên trong khay để đặt lên bàn kiểm tra.",
          prefer: "right"
        }
      : null;
  }

  if (!state.onboarding.inspectedFirstMail) {
    const flipBtn = document.getElementById("btn-flip-postcard");
    if (flipBtn && !flipBtn.classList.contains("hidden")) {
      return {
        el: flipBtn,
        step: "BƯỚC 1/2",
        title: "Đọc mặt sau (Miễn phí)",
        text: "Bưu thiếp không dán kín — bấm Lật mặt sau để đọc nội dung.",
        prefer: "bottom"
      };
    }
    if (state.activeMail.exterior && state.activeMail.exterior.xrayObject) {
      return {
        el: document.getElementById("btn-inspect-lamp"),
        step: "BƯỚC 1/2",
        title: "Soi Đèn Bàn X-Ray",
        text: "Bấm Soi Đèn Bàn để nhìn thấu vật thể bên trong phong bì.",
        prefer: "bottom"
      };
    }
    if (Array.isArray(state.activeMail.microClues) && state.activeMail.microClues.length > 0) {
      return {
        el: document.getElementById("btn-inspect-mag"),
        step: "BƯỚC 1/2",
        title: "Bật Kính Lúp Vi Chi Tiết",
        text: "Bật Kính Lúp rồi rê chuột lên phong bì để soi dấu vết ẩn.",
        prefer: "bottom"
      };
    }
    return {
      el: document.getElementById("zone-lamp"),
      step: "BƯỚC 1/2",
      title: "Kiểm tra bưu phẩm",
      text: "Thử bật Đèn Bàn hoặc Kính Lúp trước khi phân loại.",
      prefer: "bottom"
    };
  }

  if (state.activeMail.isPersonalMail || state.activeMail.isFamilyMail) {
    const personalBtn = document.getElementById("btn-keep-personal");
    if (personalBtn && !personalBtn.classList.contains("hidden")) {
      return {
        el: personalBtn,
        step: "BƯỚC 2/2",
        title: "Cất vào Túi Cá Nhân",
        text: "Thư gia đình không cần giao — bấm để cất vào Túi Cá Nhân.",
        prefer: "bottom"
      };
    }
  }

  return {
    el: document.getElementById("town-bins"),
    step: "BƯỚC 2/2",
    title: "Giao vào Hộc Thị Trấn",
    text: "Kéo lá thư từ mặt bàn (hoặc bấm trực tiếp) vào đúng Hộc Thị Trấn bên phải.",
    prefer: "left"
  };
}

function updateOnboardingHighlight() {
  document.querySelectorAll(".coach-highlight").forEach((node) => {
    node.classList.remove("coach-highlight");
  });

  const callout = document.getElementById("coach-callout");
  if (!callout) return;

  const modalOpen = !document.getElementById("start-shift-modal")?.classList.contains("hidden");
  if (!state.onboarding.active || state.day !== 1 || modalOpen) {
    callout.classList.add("hidden");
    return;
  }

  const spec = getOnboardingTargetSpec();
  if (!spec || !spec.el) {
    callout.classList.add("hidden");
    return;
  }

  spec.el.classList.add("coach-highlight");
  if (window.innerWidth <= 960) {
    const r = spec.el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      spec.el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
  document.getElementById("coach-step-badge").textContent = spec.step;
  document.getElementById("coach-callout-title").textContent = spec.title;
  document.getElementById("coach-callout-text").textContent = spec.text;
  callout.classList.remove("hidden");

  const rect = spec.el.getBoundingClientRect();
  const cRect = callout.getBoundingClientRect();
  const pad = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let arrow = spec.prefer || "bottom";
  let top = 0;
  let left = 0;

  if (vw <= 760) {
    arrow = rect.top > vh * 0.52 ? "bottom" : "top";
    left = Math.max(pad, Math.min(vw - cRect.width - pad, rect.left + rect.width / 2 - cRect.width / 2));
    top = arrow === "bottom" ? rect.top - cRect.height - 12 : rect.bottom + 12;
  } else if (arrow === "right" && rect.right + cRect.width + 20 <= vw) {
    arrow = "left";
    left = rect.right + 14;
    top = rect.top + 8;
  } else if (arrow === "left" && rect.left - cRect.width - 20 >= 0) {
    arrow = "right";
    left = rect.left - cRect.width - 14;
    top = rect.top + 8;
  } else if (arrow === "top" && rect.top - cRect.height - 20 >= 0) {
    arrow = "bottom";
    left = rect.left + rect.width / 2 - cRect.width / 2;
    top = rect.top - cRect.height - 14;
  } else if (arrow === "bottom" && rect.bottom + cRect.height + 20 <= vh) {
    arrow = "top";
    left = rect.left + rect.width / 2 - cRect.width / 2;
    top = rect.bottom + 14;
  } else {
    arrow = "top";
    left = rect.left + rect.width / 2 - cRect.width / 2;
    top = rect.bottom + 14;
  }

  left = Math.max(pad, Math.min(vw - cRect.width - pad, left));
  top = Math.max(pad, Math.min(vh - cRect.height - pad, top));

  callout.setAttribute("data-arrow", arrow);
  callout.style.left = `${Math.round(left)}px`;
  callout.style.top = `${Math.round(top)}px`;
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
  });

  const cluesEl = document.getElementById("pinboard-clues");
  cluesEl.innerHTML = unlocked.length
    ? unlocked
        .map((c) => {
          const isSel = state.pinSelection[c.era] === c.id;
          const isTriadSolved = solvedClueIds.has(c.id);
          const disp = ChronoEngine.getClueDisplayState(c, state.flags);
          return `
            <div class="clue-card ${isSel ? "selected" : ""} ${disp.isInvalidated ? "invalidated" : ""} ${isTriadSolved ? "triad-solved" : ""}" onclick="toggleClueSelection('${c.id}', '${c.era}')">
              <div><span class="badge">${getEraLabel(c.era)}</span> <strong>${c.title}</strong></div>
              <div class="clue-orig">${c.summary}</div>
              ${disp.isInvalidated ? `<div class="clue-overwrite">${disp.displaySummary}</div>` : ""}
            </div>`;
        })
        .join("")
    : `<p class="muted">Chưa có manh mối nào được mở. Hãy hơ nước đọc phong bì hoặc lật bưu thiếp trong ca trực.</p>`;

  document.getElementById("pinboard-solved").innerHTML = state.solvedClusters.length
    ? state.solvedClusters
        .map(
          (sc) => `
          <div class="solved-card">
            <strong>${sc.topicTitle}</strong>
            <p>${sc.resolutionText}</p>
          </div>`
        )
        .join("")
    : `<p class="muted">Chưa giải mã hồ sơ nào.</p>`;
}

function setupDropZones() {
  const card = document.getElementById("active-mail-card");
  const desk = document.getElementById("desk-stage");

  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", "active-mail");
    card.classList.add("dragging");
    document.body.classList.add("drag-active");
    if (audioSynth && state.activeMail) {
      audioSynth.playPaper(state.activeMail.era);
    }

    // Tạo ảnh kéo nhỏ gọn thay cho thẻ thư lớn để không che khuất Hộc Thị Trấn
    if (state.activeMail && e.dataTransfer.setDragImage) {
      const ghost = document.createElement("div");
      ghost.className = "mail-drag-ghost";
      const label = state.activeMail._rerouted
        ? state.activeMail._rerouted.targetLabel
        : state.activeMail.exterior.recipientName;
      ghost.textContent = `✉ ${label}`;
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, 24, 20);
      setTimeout(() => ghost.remove(), 0);
    }
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    document.body.classList.remove("drag-active");
  });

  // Quầng sáng Đèn bàn X-ray & Kính lúp di chuyển theo con trỏ chuột hoặc ngón tay
  const updateSpotlight = (clientX, clientY) => {
    if (desk.classList.contains("lamp-lit")) {
      const dRect = desk.getBoundingClientRect();
      const dx = ((clientX - dRect.left) / dRect.width) * 100;
      const dy = ((clientY - dRect.top) / dRect.height) * 100;
      desk.style.setProperty("--lamp-x", `${dx.toFixed(1)}%`);
      desk.style.setProperty("--lamp-y", `${dy.toFixed(1)}%`);

      if (!card.classList.contains("hidden")) {
        const cRect = card.getBoundingClientRect();
        const cx = ((clientX - cRect.left) / cRect.width) * 100;
        const cy = ((clientY - cRect.top) / cRect.height) * 100;
        card.style.setProperty("--xray-x", `${cx.toFixed(1)}%`);
        card.style.setProperty("--xray-y", `${cy.toFixed(1)}%`);
      }
    }

    if (state.magnifierActive && !card.classList.contains("hidden")) {
      const cRect = card.getBoundingClientRect();
      const mx = ((clientX - cRect.left) / cRect.width) * 100;
      const my = ((clientY - cRect.top) / cRect.height) * 100;
      const lens = document.getElementById("magnifier-lens");
      if (lens) {
        lens.style.setProperty("--mag-x", `${Math.max(0, Math.min(100, mx)).toFixed(1)}%`);
        lens.style.setProperty("--mag-y", `${Math.max(0, Math.min(100, my)).toFixed(1)}%`);
      }
      const elAtPoint = document.elementFromPoint(clientX, clientY);
      const targetSpot = elAtPoint ? elAtPoint.closest("[data-magnify-target]") : null;
      if (targetSpot) {
        revealMicroClue(targetSpot.dataset.magnifyTarget);
      }
    }
  };

  card.addEventListener("click", (e) => {
    if (!state.magnifierActive) return;
    const spot = e.target.closest("[data-magnify-target]");
    if (spot) revealMicroClue(spot.dataset.magnifyTarget);
  });

  desk.addEventListener("pointermove", (e) => {
    updateSpotlight(e.clientX, e.clientY);
  });

  desk.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches[0]) {
        updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  const makeZone = (id, onDrop) => {
    const el = document.getElementById(id);
    el.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.classList.add("drag-over");
    });
    el.addEventListener("dragleave", (e) => {
      if (!el.contains(e.relatedTarget)) el.classList.remove("drag-over");
    });
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      el.classList.remove("drag-over");
      onDrop();
    });
  };

  makeZone("zone-lamp", inspectLamp);
  makeZone("zone-magnifier", () => inspectMagnifier(true));
  makeZone("zone-drawer", storeInDrawer);
}

function bindBinDrops() {
  document.querySelectorAll(".town-bin").forEach((bin) => {
    bin.addEventListener("dragover", (e) => {
      e.preventDefault();
      bin.classList.add("drag-over");
    });
    bin.addEventListener("dragleave", (e) => {
      if (!bin.contains(e.relatedTarget)) bin.classList.remove("drag-over");
    });
    bin.addEventListener("drop", (e) => {
      e.preventDefault();
      bin.classList.remove("drag-over");
      sortActiveMailToTown(bin.dataset.townId);
    });
  });
}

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
        return `<circle class="red-pencil-circle" cx="${p.x}" cy="${p.y}" r="88" />`;
      }
      return "";
    })
    .join("");

  const hotspotsSvg = mapCfg.hotspots
    .map((h) => {
      const selected = state.mapSelection === h.id;
      return `
        <g class="map-hotspot-group ${selected ? "is-selected" : ""}" data-hotspot-id="${h.id}">
          <circle class="map-hotspot-hit" cx="${h.x}" cy="${h.y}" r="76" />
          <circle class="map-hotspot-ring" cx="${h.x}" cy="${h.y}" r="36" />
          <circle class="map-hotspot-dot" cx="${h.x}" cy="${h.y}" r="14" />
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

function bindEvents() {
  document.getElementById("btn-start-shift").addEventListener("click", () => {
    document.getElementById("start-shift-modal").classList.add("hidden");
    if (audioSynth) {
      audioSynth.muted = false;
      audioSynth.init();
      ambienceEnabled = audioSynth.toggleAmbience(true);
      document.getElementById("btn-toggle-ambience").textContent = ambienceEnabled
        ? "Âm thanh: Bật"
        : "Âm thanh: Tắt";
    }
    if (!window.__skipOnboardingCoach && state.day === 1) {
      if (!state.activeMail && state.sack.length > 0) {
        selectMailFromTray(0);
      }
      startOnboarding();
    } else {
      updateOnboardingHighlight();
    }
  });

  const btnDismissCoach = document.getElementById("btn-dismiss-coach");
  if (btnDismissCoach) btnDismissCoach.addEventListener("click", dismissOnboarding);
  window.addEventListener("resize", updateOnboardingHighlight);

  document.getElementById("btn-toggle-ambience").addEventListener("click", (e) => {
    if (!audioSynth) return;
    const nextState = !ambienceEnabled;
    audioSynth.muted = !nextState;
    ambienceEnabled = audioSynth.toggleAmbience(nextState);
    if (!ambienceEnabled) audioSynth.stopSteamHiss();
    e.target.textContent = ambienceEnabled ? "Âm thanh: Bật" : "Âm thanh: Tắt";
  });
  document.getElementById("btn-inspect-lamp").addEventListener("click", inspectLamp);
  document.getElementById("btn-inspect-mag").addEventListener("click", () => inspectMagnifier());
  document.getElementById("btn-flip-postcard").addEventListener("click", flipPostcard);
  const btnKeepPersonal = document.getElementById("btn-keep-personal");
  if (btnKeepPersonal) btnKeepPersonal.addEventListener("click", keepPersonalMail);
  document.getElementById("btn-apply-reroute").addEventListener("click", applyReroute);
  document.getElementById("btn-store-drawer").addEventListener("click", storeInDrawer);
  const zoneDrawer = document.getElementById("zone-drawer");
  if (zoneDrawer) zoneDrawer.addEventListener("click", storeInDrawer);
  document.getElementById("btn-end-day").addEventListener("click", endDay);
  document.getElementById("btn-open-pinboard").addEventListener("click", openPinboard);
  document.getElementById("btn-close-pinboard").addEventListener("click", closePinboard);
  document.getElementById("btn-ledger-pinboard").addEventListener("click", openPinboard);
  document.getElementById("btn-verify-cluster").addEventListener("click", verifyPinboardCluster);

  const btnOpenMap = document.getElementById("btn-open-map");
  if (btnOpenMap) btnOpenMap.addEventListener("click", openMapModal);
  const btnNotebookMap = document.getElementById("btn-notebook-open-map");
  if (btnNotebookMap) btnNotebookMap.addEventListener("click", openMapModal);
  const btnCloseMap = document.getElementById("btn-close-map");
  if (btnCloseMap) btnCloseMap.addEventListener("click", closeMapModal);
  const btnMapCircle = document.getElementById("btn-map-circle");
  if (btnMapCircle) btnMapCircle.addEventListener("click", circleSelectedMapHotspot);
  const btnMapClear = document.getElementById("btn-map-clear");
  if (btnMapClear) btnMapClear.addEventListener("click", clearMapDrawings);
  const chkCoal = document.getElementById("chk-coal-tonight");
  if (chkCoal) chkCoal.addEventListener("change", updateLedgerPreview);

  document.getElementById("btn-next-day").addEventListener("click", () => {
    document.getElementById("ledger-modal").classList.add("hidden");
    if (state.day >= 4) {
      resetCampaign();
    } else {
      commitDayLedger();
      startDay(state.day + 1);
    }
  });

  const bindSteamHoldTarget = (el) => {
    if (!el) return;
    el.addEventListener("mousedown", startSteamHold);
    el.addEventListener("mouseup", cancelSteamHold);
    el.addEventListener("mouseleave", cancelSteamHold);
    el.addEventListener("touchstart", (e) => {
      e.preventDefault();
      startSteamHold();
    });
    el.addEventListener("touchend", cancelSteamHold);
  };

  bindSteamHoldTarget(document.getElementById("btn-steam-hold"));
  bindSteamHoldTarget(document.getElementById("zone-kettle"));

  document.getElementById("zone-lamp").addEventListener("click", inspectLamp);
  document.getElementById("zone-magnifier").addEventListener("click", () => inspectMagnifier());
}

init();
