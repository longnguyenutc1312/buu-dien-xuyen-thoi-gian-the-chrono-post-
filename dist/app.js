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
      { id: "xom_cang", name: "Xóm Cảng", binColor: "#0369a1" },
      {
        id: "tuyen_tinh",
        name: "Tuyến Tỉnh / Ngoại Huyện",
        binColor: "#475569",
        description: "Chuyển tiếp thư gửi Tỉnh Lỵ, Sở/Ban ngành hoặc ngoài Khu Mỏ & Xóm Cảng."
      }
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

const CHAPTERS = {
  chapter_1: {
    id: "chapter_1",
    dataPath: "data/vertical_slice_khu_mo.json",
    defaultSplashImage: "Model_Props 2D/Dr.Watermark_Gemini_1796460877715.jpg"
  },
  chapter_2: {
    id: "chapter_2",
    dataPath: "data/chapter2_deo_may.json",
    defaultSplashImage: "Model_Props 2D/poster_chrono_post_1998_titled.jpg"
  }
};

const state = {
  chapterId: "chapter_1",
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
  activeClusterId: null,
  pinSlotStatus: { past: null, present: null, future: null },
  mapDeductions: [],
  mapSelection: null,
  mapDrawings: [],
  mapToolMode: "connect",
  totalSortedCount: 0,
  totalReroutePenalty: 0,
  dayStats: { sortedCount: 0, reroutePenalty: 0, processedLogs: [] },
  magnifierActive: false,
  lampLitActive: false,
  revealedMicroClues: {},
  openedLetterIds: [],
  day1GuidedStep: 0,
  pendingSoftConfirm: null,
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

const SAVE_KEY_BASE = "chronoPost.save.v1";

function getSaveKey(chapterId = state.chapterId) {
  return `${SAVE_KEY_BASE}.${chapterId}`;
}

function getTotalDays() {
  return Number(state.data?.campaign?.totalDays) || 4;
}

function saveProgress() {
  if (state.usingFallbackData) return;
  try {
    localStorage.setItem(getSaveKey(), JSON.stringify(ChronoEngine.createSaveSnapshot(state)));
  } catch {}
}

function loadSavedProgress(chapterId = state.chapterId) {
  try {
    const raw =
      localStorage.getItem(getSaveKey(chapterId)) ||
      (chapterId === "chapter_1" ? localStorage.getItem(SAVE_KEY_BASE) : null);
    return ChronoEngine.parseSaveSnapshot(raw, getTotalDays());
  } catch {
    return null;
  }
}

function clearSavedProgress(chapterId = state.chapterId) {
  try {
    localStorage.removeItem(getSaveKey(chapterId));
    if (chapterId === "chapter_1") localStorage.removeItem(SAVE_KEY_BASE);
  } catch {}
}

function applySavedProgress(snap) {
  for (const f of ChronoEngine.SAVE_FIELDS) {
    if (snap[f] !== undefined && snap[f] !== null) state[f] = snap[f];
  }
  const defaults = {};
  for (const [k, v] of Object.entries(state.data.campaign.flags)) {
    defaults[k] = v.defaultValue;
  }
  state.flags = { ...defaults, ...snap.flags };
  state.pinSelection = { past: null, present: null, future: null };
  state.activeClusterId = null;
  state.pinSlotStatus = { past: null, present: null, future: null };
  state.mapSelection = null;
  state.mapToolMode = "connect";
  state.magnifierActive = false;
  state.lampLitActive = false;
  state.pendingSoftConfirm = null;
  if (!Array.isArray(state.openedLetterIds)) state.openedLetterIds = [];
  if (snap.day >= 2 || typeof snap.day1GuidedStep !== "number") {
    state.day1GuidedStep = 4;
  }
  state.onboarding = { active: false, inspectedFirstMail: false };
  startDay(snap.day);
}

let defaultChapter1Intro = null;

function applyChapterIntroUI(chapterId) {
  const splashEl = document.getElementById("intro-step-splash");
  const kickerEl = document.getElementById("intro-kicker");
  const titleEl = document.getElementById("intro-title");
  const storyEl = document.getElementById("intro-story");
  const camp = state.data?.campaign || {};
  const meta = CHAPTERS[chapterId] || CHAPTERS.chapter_1;

  if (!defaultChapter1Intro && kickerEl && titleEl && storyEl) {
    defaultChapter1Intro = {
      kicker: kickerEl.textContent,
      title: titleEl.textContent,
      storyHtml: storyEl.innerHTML
    };
  }

  document.querySelectorAll(".chapter-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.chapter === chapterId);
  });

  if (splashEl) {
    const img = camp.splashImage || meta.defaultSplashImage;
    splashEl.style.backgroundImage = `url("${img}")`;
  }

  if (kickerEl && titleEl && storyEl) {
    if (Array.isArray(camp.introParagraphs) && camp.introParagraphs.length > 0) {
      kickerEl.textContent = camp.introKicker || kickerEl.textContent;
      titleEl.textContent = camp.introTitle || camp.title || titleEl.textContent;
      storyEl.innerHTML = camp.introParagraphs.map((p) => `<p>${p}</p>`).join("");
    } else if (defaultChapter1Intro) {
      kickerEl.textContent = defaultChapter1Intro.kicker;
      titleEl.textContent = defaultChapter1Intro.title;
      storyEl.innerHTML = defaultChapter1Intro.storyHtml;
    }
  }
}

function refreshContinueButton() {
  const btnContinue = document.getElementById("btn-splash-continue");
  if (!btnContinue) return;
  const saved = state.usingFallbackData ? null : loadSavedProgress(state.chapterId);
  if (saved && saved.day > 1) {
    btnContinue.textContent = `Tiếp tục Đêm ${saved.day} →`;
    btnContinue.classList.remove("hidden");
  } else {
    btnContinue.classList.add("hidden");
  }
}

async function loadChapter(chapterId) {
  const meta = CHAPTERS[chapterId] || CHAPTERS.chapter_1;
  state.chapterId = meta.id;
  if (audioSynth && typeof audioSynth.setChapter === "function") {
    audioSynth.setChapter(state.chapterId);
  }
  state.usingFallbackData = false;
  try {
    const res = await fetch(meta.dataPath, { cache: "no-store" });
    if (!res.ok) throw new Error("Fetch failed");
    state.data = await res.json();
  } catch {
    state.data = FALLBACK_DATA;
    state.usingFallbackData = true;
    console.warn(`[ChronoPost] Không tải được ${meta.dataPath} — dùng FALLBACK_DATA.`);
  }

  const eco = state.data.campaign.economy;
  state.money = eco.startingMoney;
  state.steamLeft = eco.dailySteamLimit;
  state.flags = {};
  for (const [k, v] of Object.entries(state.data.campaign.flags)) {
    state.flags[k] = v.defaultValue;
  }
  state.drawer = [];
  state.mapNotes = [];
  state.clues = [];
  state.solvedClusters = [];
  state.pinSelection = { past: null, present: null, future: null };
  state.activeClusterId = null;
  state.pinSlotStatus = { past: null, present: null, future: null };
  state.mapDeductions = [];
  state.mapSelection = null;
  state.mapDrawings = [];
  state.mapToolMode = "connect";
  state.totalSortedCount = 0;
  state.totalReroutePenalty = 0;
  state.dayStats = { sortedCount: 0, reroutePenalty: 0, processedLogs: [] };
  state.magnifierActive = false;
  state.lampLitActive = false;
  state.revealedMicroClues = {};
  state.openedLetterIds = [];
  state.day1GuidedStep = 0;
  state.pendingSoftConfirm = null;
  state.coalLitTonight = true;
  state.coldTonight = false;
  state.coalNightsLit = 0;
  state.coldNightsCount = 0;
  state.familyFundSaved = 0;

  applyChapterIntroUI(state.chapterId);
  const mapImgEl = document.getElementById("map-bg-img");
  const mapSvgEl = document.getElementById("map-svg-overlay");
  if (mapImgEl && state.data?.map?.image) {
    mapImgEl.setAttribute("src", state.data.map.image);
  }
  if (mapSvgEl && state.data?.map?.viewBox) {
    mapSvgEl.setAttribute("viewBox", state.data.map.viewBox);
  }
  startDay(1);
  refreshContinueButton();

  if (state.usingFallbackData) {
    showActionToast(
      `Không tải được kịch bản (${meta.dataPath}) — đang chạy bản dự phòng rút gọn. Hãy mở game qua máy chủ web (python -m http.server).`,
      12000
    );
  }
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const initialChapter = CHAPTERS[params.get("chapter")] ? params.get("chapter") : "chapter_1";

  setupDropZones();
  bindEvents();
  await loadChapter(initialChapter);

  const btnContinue = document.getElementById("btn-splash-continue");
  if (btnContinue) {
    btnContinue.addEventListener("click", () => {
      const saved = state.usingFallbackData ? null : loadSavedProgress(state.chapterId);
      if (!saved || saved.day <= 1) return;
      applySavedProgress(saved);
      window.__skipOnboardingCoach = true;
      document.getElementById("btn-start-shift").click();
      showActionToast(`Đã khôi phục tiến độ đầu Đêm ${saved.day}.`);
    });
  }

  document.querySelectorAll(".chapter-tab").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = btn.dataset.chapter;
      if (!target || target === state.chapterId) return;
      await loadChapter(target);
      showActionToast(`Đã chuyển sang ${state.data?.campaign?.title || target}.`);
    });
  });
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
  const customNotes = state.data?.campaign?.sensoryNotes || {};
  const dayNotes = {
    1: "Mưa phùn lất phất gõ mái tôn. Bếp than còn ấm, tiếng nước thượng nguồn xa xăm.",
    2: "Mưa nặng hạt dần, gió bắc lùa qua khe cửa gỗ. Nhiệt độ ngoài trời giảm sâu.",
    3: "Gió bão giật mạnh trên mái tôn, tiếng rì rầm từ phía đập vọng về mỗi lúc một rõ.",
    4: "02:15 cận kề — mưa xối xả, hơi lạnh thấm qua từng kẽ ngón tay."
  };
  let base = customNotes[String(dayNum)] || dayNotes[dayNum] || dayNotes[1];
  if (state.chapterId === "chapter_2" && dayNum === 4) {
    if (!state.flags.train04_warned) {
      base = "01:40 — Một tiếng rầm trầm đục vọng dài từ hướng Vách Ta-luy Tây rồi im bặt. 05:45 sáng, ánh xám bạc hắt qua kính phủ sương; xe thư sớm thả xấp hồ sơ tổng kết xuống khay.";
    } else if (state.flags.xom_rung_supplied) {
      base = "01:40 — Không có tiếng đất đá đổ sập. Gần 05:00 sáng, một hồi còi tàu dài, đều và ấm vang từ Trạm Gác Đèo Mây (⊕) tiến về Xóm Rừng; 05:45 xe thư sớm thả hồ sơ tổng kết xuống khay.";
    } else {
      base = "01:40 — Không có tiếng sạt lở từ Ta-luy Tây, nhưng suốt bốn tiếng rạng sáng phía ngõ cụt Xóm Rừng im ắng lạ thường, không một hồi còi tàu tiếp tế.";
    }
  }
  if (coldTonight || money < 0) {
    return `${base} [Tắt lò than: hơi thở bốc khói, kính lúp rung nhẹ, dấu mộc đóng lệch góc]`;
  }
  return base;
}

function getCharacterDateLabel(dayNum) {
  const camp = state.data?.campaign || {};
  const startDom = Number(camp.startDayOfMonth) || 15;
  const month = Number(camp.month) || 11;
  const year = Number(camp.year) || 1998;
  const dom = startDom + dayNum - 1;
  return `${dom}/${month}/${year}`;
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

function isDangerMail(mailId) {
  if (DANGER_MAIL_IDS.has(mailId)) return true;
  const list = state.data?.campaign?.dangerMailIds;
  return Array.isArray(list) && list.includes(mailId);
}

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
    if (m.isFamilyMail || m.id === "c2_d4_env_ending_d" || m.id === "c2_d4_letter_personal_d") {
      audioSynth.setMood("warm_family");
      return;
    }
    if (isDangerMail(m.id)) {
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

const DAY1_GUIDED_SEQUENCE = {
  chapter_1: [
    "d1_env_dam_report_2004",
    "d1_family_letter_1",
    "d1_post_foreman_greeting",
    "d1_env_past_cement_1992"
  ],
  chapter_2: [
    "c2_d1_ticket_intro",
    "c2_d1_family_mai",
    "c2_d1_postcard_passenger_1989",
    "c2_d1_env_manifest_1989"
  ]
};

function getDay1GuidedSequence() {
  return DAY1_GUIDED_SEQUENCE[state.chapterId] || DAY1_GUIDED_SEQUENCE.chapter_1;
}

function isDay1GuidedActive() {
  if (!state || state.day !== 1 || window.__skipDay1Guided) return false;
  const seq = getDay1GuidedSequence();
  if (state.day1GuidedStep >= seq.length) return false;
  return seq.some((id, idx) => idx >= state.day1GuidedStep && state.sack.some((m) => m.id === id));
}

function getCurrentGuidedMailId() {
  if (!isDay1GuidedActive()) return null;
  const seq = getDay1GuidedSequence();
  for (let i = state.day1GuidedStep; i < seq.length; i++) {
    if (state.sack.some((m) => m.id === seq[i])) {
      state.day1GuidedStep = i;
      return seq[i];
    }
  }
  state.day1GuidedStep = seq.length;
  return null;
}

function isTrayItemGuidedLocked(mail) {
  if (!mail || !isDay1GuidedActive()) return false;
  const curId = getCurrentGuidedMailId();
  return Boolean(curId && mail.id !== curId);
}

function skipDay1GuidedFlow() {
  window.__skipDay1Guided = true;
  state.day1GuidedStep = 4;
  renderAll();
  showActionToast("Đã mở tự do toàn bộ Khay Thư Đêm 1.");
}

function advanceDay1GuidedIfMatch(mailId) {
  if (!isDay1GuidedActive()) return null;
  const seq = getDay1GuidedSequence();
  const curId = getCurrentGuidedMailId();
  if (!curId || curId !== mailId) return null;
  state.day1GuidedStep += 1;
  while (state.day1GuidedStep < seq.length && !state.sack.some((m) => m.id === seq[state.day1GuidedStep])) {
    state.day1GuidedStep += 1;
  }
  if (state.day1GuidedStep >= seq.length) {
    showActionToast("🎉 Đã hoàn tất 4 lá mở đầu — toàn bộ Khay Thư Đêm 1 đã mở tự do!", 3400);
    return null;
  }
  return seq[state.day1GuidedStep];
}

function getGuidedBannerText(mail) {
  if (!mail || !isDay1GuidedActive()) return "";
  const curId = getCurrentGuidedMailId();
  if (mail.id !== curId) return "";
  const idx = state.day1GuidedStep;
  if (idx === 0) {
    return state.chapterId === "chapter_2"
      ? "Lá dẫn dắt 1/4: Vé tàu năm 1989 là giấy tờ kỷ niệm/nội bộ — đọc xong hãy bấm Cất Túi Cá Nhân."
      : "Lá dẫn dắt 1/4: Phong bì từ năm 2004 bị rách mép nên mở đọc miễn phí (0 hơi nước). Đọc xong hãy giao vào Hộc Phân Tuyến.";
  }
  if (idx === 1) {
    return "Lá dẫn dắt 2/4: Thư gia đình giới thiệu mục tiêu 40.000đ cho bé An. Thư riêng luôn cất vào Túi Cá Nhân (không giao vào hộc, không chiếm Ngăn Kéo).";
  }
  if (idx === 2) {
    return "Lá dẫn dắt 3/4: Bật Kính Lúp [K] rồi rê vào dấu mộc nhòe trên thư để kiểm tra giờ đóng dấu — phát hiện bất thường sẽ mở khóa Bản Đồ!";
  }
  if (idx === 3) {
    return "Lá dẫn dắt 4/4: Với phong bì kín, hãy soi Đèn X-Ray [L] hoặc Kính Lúp [K] (miễn phí) trước khi giữ Ấm Nước [H] (-1 hơi nước).";
  }
  return "";
}

function flashNotebook() {
  const nb = document.getElementById("notebook-details");
  if (!nb) return;
  nb.classList.remove("notebook-flash");
  void nb.offsetWidth;
  nb.classList.add("notebook-flash");
  setTimeout(() => nb.classList.remove("notebook-flash"), 1300);
}

function showMailClueSaved(text) {
  const badge = document.getElementById("mail-clue-saved-badge");
  if (badge && text) {
    badge.textContent = `✓ Đã lưu vào Sổ Tay: ${text}`;
    badge.classList.remove("hidden");
  }
  flashNotebook();
}

function startDay(dayNum) {
  state.day = dayNum;
  if (dayNum >= 2) {
    state.day1GuidedStep = 4;
  }
  state.steamLeft = state.data.campaign.economy.dailySteamLimit;
  state.dayStats = { sortedCount: 0, reroutePenalty: 0, processedLogs: [] };
  state.sack = ChronoEngine.buildDaySack(state.data, dayNum, state.flags);
  state.activeMail = null;
  resetToolOutputs();
  renderAll();
  if (state.coldTonight && audioSynth) audioSynth.playStinger("cold_shiver");
  if (state.chapterId === "chapter_2" && dayNum === 4 && audioSynth) {
    if (!state.flags.train04_warned) {
      audioSynth.playStinger("danger_reveal");
    } else if (state.flags.xom_rung_supplied) {
      audioSynth.playStinger("train_whistle");
    }
  }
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
  if (isTrayItemGuidedLocked(picked)) {
    showActionToast("Hãy xử lý xong lá thư dẫn dắt hiện tại trước khi mở lá khác.");
    return;
  }
  returnActiveDrawerItemIfNeeded();
  state.activeMail = picked;
  if (picked.freeOpen && !picked._opened) {
    openActiveMail(false);
    return;
  }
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
  state.lampLitActive = false;
  document.getElementById("lamp-output").textContent = "";
  const lampStatus = document.getElementById("lamp-status-line");
  if (lampStatus) lampStatus.textContent = "Đang tắt · Miễn phí";
  document.getElementById("magnifier-output").textContent = state.magnifierActive
    ? "Rê kính lúp lên phong bì để soi vi chi tiết..."
    : "";
  document.getElementById("kettle-output").textContent = "";
  const badgeSaved = document.getElementById("mail-clue-saved-badge");
  if (badgeSaved) badgeSaved.classList.add("hidden");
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

let lastPointerPos = { x: null, y: null, insideCard: false };

function isMapUnlocked() {
  if (!state || !state.data) return false;
  return (
    state.day >= 2 ||
    state.mapDeductions.length > 0 ||
    Boolean(state.revealedMicroClues && state.revealedMicroClues["mc_d1_greeting_stamp"]) ||
    Boolean(state.revealedMicroClues && state.revealedMicroClues["mc_c2_d1_bag_time"]) ||
    Boolean(state.revealedMicroClues && state.revealedMicroClues["c2_mc_d1_stamp_0120"])
  );
}

function isRerouteUnlocked() {
  return Boolean(state && state.day >= 2);
}

function isPinboardUnlocked() {
  if (!state || !state.data) return false;
  if (state.day >= 3 || state.solvedClusters.length > 0) return true;
  if (state.day === 2 && state.clues.length > 0) {
    const allClues = (state.data.pinboard && Array.isArray(state.data.pinboard.clues)) ? state.data.pinboard.clues : [];
    const hasPast = state.clues.some((cid) => {
      const c = allClues.find((item) => item.id === cid);
      return c && c.era === "past";
    });
    const hasFuture = state.clues.some((cid) => {
      const c = allClues.find((item) => item.id === cid);
      return c && c.era === "future";
    });
    return hasPast && hasFuture;
  }
  return false;
}

function syncMagnifierUI() {
  const card = document.getElementById("active-mail-card");
  const lens = document.getElementById("magnifier-lens");
  const btn = document.getElementById("btn-inspect-mag");
  const pill = document.getElementById("magnifier-state-pill");
  const zone = document.getElementById("zone-magnifier");
  const on = Boolean(state.magnifierActive && state.activeMail);
  if (card) card.classList.toggle("magnifier-active", on);
  if (lens) {
    lens.classList.toggle("hidden", !on);
    lens.classList.toggle("is-cold", Boolean(state.coldTonight));
    if (on) {
      if (lastPointerPos.x !== null && lastPointerPos.insideCard) {
        lens.style.left = `${Math.round(lastPointerPos.x)}px`;
        lens.style.top = `${Math.round(lastPointerPos.y)}px`;
      } else if (card) {
        const cRect = card.getBoundingClientRect();
        lens.style.left = `${Math.round(cRect.left + cRect.width / 2)}px`;
        lens.style.top = `${Math.round(cRect.top + cRect.height / 2)}px`;
      }
    }
  }
  if (btn) {
    btn.textContent = state.magnifierActive ? "Kính Lúp: Bật" : "Kính Lúp: Tắt";
    btn.classList.toggle("is-active", state.magnifierActive);
  }
  if (pill) {
    pill.textContent = state.magnifierActive ? "Đang bật" : "Đang tắt";
    pill.classList.toggle("is-active", state.magnifierActive);
  }
  if (zone) zone.classList.toggle("tool-active", state.magnifierActive);
}

function inspectMagnifier(forceOn) {
  state.magnifierActive = typeof forceOn === "boolean" ? forceOn : !state.magnifierActive;
  pulseTool("zone-magnifier");
  syncMagnifierUI();
  if (!state.activeMail) {
    document.getElementById("magnifier-output").textContent = state.magnifierActive
      ? "Rê kính lúp lên thư để soi vi chi tiết."
      : "";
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
  const wasMapUnlocked = isMapUnlocked();
  let newlyRevealed = false;
  if (!state.revealedMicroClues[clueId]) {
    state.revealedMicroClues[clueId] = true;
    newlyRevealed = true;
    const spot = document.querySelector(`[data-magnify-target="${clueId}"]`);
    if (spot) spot.classList.add("is-revealed");
    if (audioSynth) audioSynth.playStinger("clue_found");
  }
  document.getElementById("magnifier-output").textContent = `VI CHI TIẾT: ${mc.revealedText}`;
  if (newlyRevealed) {
    showMailClueSaved(mc.targetLabel || "Vi chi tiết Kính Lúp");
  }
  if (!wasMapUnlocked && isMapUnlocked()) {
    showActionToast("🗺️ Phát hiện dấu mộc bất thường! Đã mở khóa Bản Đồ Địa Hình — bấm nút Bản Đồ trên thanh trên cùng để đối chiếu.", 4500);
    renderAll();
    const btnMap = document.getElementById("btn-open-map");
    if (btnMap) {
      btnMap.classList.add("hud-unlock-pulse");
      setTimeout(() => btnMap.classList.remove("hud-unlock-pulse"), 2500);
    }
  } else if (newlyRevealed) {
    updateOnboardingHighlight();
  }
}

function inspectLamp() {
  if (!state.activeMail) return;
  const xray = state.activeMail.exterior.xrayObject;
  const desk = document.getElementById("desk-stage");
  const preview = document.getElementById("xray-preview");
  const xrayLayer = document.getElementById("envelope-xray-layer");
  const xrayUse = document.getElementById("envelope-xray-use");
  const lampStatus = document.getElementById("lamp-status-line");

  if (xray) {
    state.lampLitActive = true;
    desk.classList.add("lamp-lit");
    document.getElementById("zone-lamp").classList.add("tool-active");
    if (lampStatus) lampStatus.textContent = "Đang soi · Có bóng lạ";
    preview.classList.remove("hidden");
    xrayUse.setAttribute("href", `#${xray.shapeId}`);
    xrayLayer.classList.add("visible");
    document.getElementById("xray-svg-wrap").innerHTML = `<svg viewBox="0 0 120 80" class="xray-svg"><use href="#${xray.shapeId}"></use></svg>`;
    document.getElementById("xray-hint-text").textContent = xray.hintText;
    document.getElementById("lamp-output").textContent = `X-RAY: ${xray.hintText}`;
    showMailClueSaved(`Bóng X-Ray (${xray.hintText.slice(0, 42)}...)`);
  } else {
    state.lampLitActive = false;
    desk.classList.remove("lamp-lit");
    document.getElementById("zone-lamp").classList.remove("tool-active");
    if (lampStatus) lampStatus.textContent = "Đang tắt · Không có vật lạ";
    preview.classList.add("hidden");
    xrayLayer.classList.remove("visible");
    document.getElementById("lamp-output").textContent =
      "Không thấy vật thể lạ bên trong (hoặc là bưu thiếp).";
  }
  if (audioSynth) audioSynth.playPaper(state.activeMail.era);
  if (state.onboarding) {
    state.onboarding.xrayedMailId = state.activeMail.id;
  }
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
  if (!state.activeMail) return;
  if (state.activeMail.itemType === "envelope" && !state.activeMail.freeOpen) return;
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
  if (state.activeMail.freeOpen) {
    openActiveMail(false);
    return;
  }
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
  if (!Array.isArray(state.openedLetterIds)) state.openedLetterIds = [];
  if (!state.openedLetterIds.includes(state.activeMail.id)) {
    state.openedLetterIds.push(state.activeMail.id);
  }
  document.getElementById("active-mail-card").classList.remove("steam-holding");
  document.getElementById("zone-kettle").classList.remove("tool-active");
  document.getElementById("active-mail-card").style.setProperty("--steam-progress", "0");
  document.getElementById("active-mail-card").style.setProperty("--curl-deg", "0deg");

  const body = state.activeMail.body;
  let savedFeedbackText = "";
  if (body.updatesMapNote && !state.mapNotes.includes(body.updatesMapNote)) {
    state.mapNotes.push(body.updatesMapNote);
    savedFeedbackText = body.updatesMapNote;
    showActionToast("📝 Đã ghi chú địa danh mới vào Sổ Tay!");
  }
  if (body.hiddenClueId && !state.clues.includes(body.hiddenClueId)) {
    state.clues.push(body.hiddenClueId);
    const allClues = (state.data && state.data.pinboard && Array.isArray(state.data.pinboard.clues))
      ? state.data.pinboard.clues
      : [];
    const clueObj = allClues.find((c) => c.id === body.hiddenClueId);
    savedFeedbackText = clueObj ? clueObj.title : body.hiddenClueId;
    const clusters = (state.data && state.data.pinboard && Array.isArray(state.data.pinboard.clusters))
      ? state.data.pinboard.clusters
      : [];
    const matchedCluster = clusters.find((c) => {
      const ids = [
        c.pastClueId, c.presentClueId, c.futureClueId,
        ...(c.altPastClueIds || []), ...(c.altPresentClueIds || []), ...(c.altFutureClueIds || [])
      ];
      return ids.includes(body.hiddenClueId);
    });
    const clusterName = matchedCluster ? (matchedCluster.topicTitle || matchedCluster.title || "") : "";
    if (state.day === 1 && state.clues.length === 1) {
      showActionToast(
        clusterName
          ? `🔎 Đã lưu manh mối vào Sổ Tay (thuộc hồ sơ "${clusterName}")!`
          : "🔎 Đã lưu manh mối đầu tiên vào Sổ Tay!"
      );
    } else if (clusterName) {
      showActionToast(`🔎 Đã nối manh mối với hồ sơ "${clusterName}"`);
    } else {
      showActionToast("🔍 Đã thu thập thêm manh mối mới!");
    }
  }
  if (audioSynth && isDangerMail(state.activeMail.id)) {
    audioSynth.playStinger("danger_reveal");
  }
  state.onboarding.inspectedFirstMail = true;
  renderAll();
  if (savedFeedbackText) {
    showMailClueSaved(savedFeedbackText);
  }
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
  if (!state.activeMail || !state.activeMail.rerouteOptions || !isRerouteUnlocked()) return;
  const idx = Number(document.getElementById("reroute-select").value);
  const opt = state.activeMail.rerouteOptions[idx];
  if (!opt) return;
  state.activeMail._rerouted = opt;
  if (typeof markContextualTutorialSeen === "function") markContextualTutorialSeen("reroute");
  triggerStampAndShake("CHUYỂN HƯỚNG", true);
  if (audioSynth) audioSynth.playStinger("reroute_sacrifice");
  renderAll();
}

function updateRerouteCostPreview() {
  const el = document.getElementById("reroute-cost-preview");
  const selectEl = document.getElementById("reroute-select");
  if (!el || !selectEl || !state.activeMail || !Array.isArray(state.activeMail.rerouteOptions)) return;
  const opt = state.activeMail.rerouteOptions[Number(selectEl.value)];
  if (!opt) {
    el.textContent = "";
    return;
  }
  const projectedAfter = state.money - state.dayStats.reroutePenalty - opt.salaryPenalty;
  el.textContent = `Phí nghiệp vụ: -${formatVnd(opt.salaryPenalty)} · Tiền công còn lại dự kiến: ${formatVnd(projectedAfter)}`;
  el.classList.toggle("is-warning", projectedAfter < 0);
}

function getSoftGuardrailReason(mail) {
  if (!mail) return null;
  if (isRerouteUnlocked() && Array.isArray(mail.rerouteOptions) && mail.rerouteOptions.length > 0 && !mail._rerouted) {
    return {
      title: "Chưa dán Nhãn Chuyển Hướng",
      message: "Bưu phẩm này có tùy chọn chuyển hướng can thiệp dòng thời gian. Giao thẳng vào hộc sẽ giữ nguyên diễn biến gốc. Bạn vẫn muốn giao?"
    };
  }
  if (
    mail.itemType === "envelope" &&
    !mail._opened &&
    !mail.freeOpen &&
    (mail.era === "past" || mail.era === "future") &&
    state.steamLeft > 0
  ) {
    return {
      title: "Phong bì lạc niên đại chưa mở",
      message: `Phong bì từ năm ${mail.exterior.postmarkYear} chưa được hơ hơi nước mở đọc (bạn vẫn còn ${state.steamLeft} lượt hơi nước). Giao thẳng sẽ bỏ qua nội dung bên trong. Bạn vẫn muốn giao?`
    };
  }
  const visibleMicros = Array.isArray(mail.microClues)
    ? mail.microClues.filter((mc) => mc.surface === "exterior" || (mail._opened && mc.surface === "body"))
    : [];
  const unrevealed = visibleMicros.filter((mc) => !state.revealedMicroClues[mc.id]);
  if (unrevealed.length > 0) {
    return {
      title: "Còn chi tiết chưa soi Kính Lúp",
      message: "Bưu phẩm này vẫn còn vùng nghi vấn chưa soi bằng Kính Lúp [K] (có thể chứa giờ đóng dấu hoặc chứng cứ quan trọng). Bạn vẫn muốn giao thẳng?"
    };
  }
  return null;
}

function openSoftConfirmModal(title, message, onProceed) {
  const modal = document.getElementById("soft-confirm-modal");
  if (!modal) {
    onProceed();
    return;
  }
  state.pendingSoftConfirm = onProceed;
  const titleEl = document.getElementById("soft-confirm-title");
  const msgEl = document.getElementById("soft-confirm-message");
  if (titleEl) titleEl.textContent = title;
  if (msgEl) msgEl.textContent = message;
  modal.classList.remove("hidden");
}

function closeSoftConfirmModal() {
  state.pendingSoftConfirm = null;
  const modal = document.getElementById("soft-confirm-modal");
  if (modal) modal.classList.add("hidden");
}

function finishProcessedMailTransition(processedId) {
  const nextGuidedId = advanceDay1GuidedIfMatch(processedId);
  removeActiveMailFromTray();
  state.activeMail = null;
  resetToolOutputs();
  if (nextGuidedId) {
    const nextIdx = state.sack.findIndex((m) => m.id === nextGuidedId);
    if (nextIdx !== -1) {
      selectMailFromTray(nextIdx);
      return;
    }
  }
  renderAll();
}

function sortActiveMailToTown(townId, forceProceed = false) {
  if (!state.activeMail) return;
  if (state.activeMail.isPersonalMail || state.activeMail.isFamilyMail) {
    showActionToast("Thư cá nhân/gia đình hãy bấm Cất Túi Cá Nhân ở mặt bàn!");
    return;
  }
  const mail = state.activeMail;
  if (!forceProceed && !mail._guardrailConfirmed) {
    const reason = getSoftGuardrailReason(mail);
    if (reason) {
      openSoftConfirmModal(reason.title, reason.message, () => {
        mail._guardrailConfirmed = true;
        sortActiveMailToTown(townId, true);
      });
      return;
    }
  }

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
  const expectedTownObj = state.data.campaign.towns.find((t) => t.id === mail.townId);
  if (!Array.isArray(state.dayStats.processedLogs)) state.dayStats.processedLogs = [];
  state.dayStats.processedLogs.push({
    letterId: mail.id,
    recipientName: mail.exterior.recipientName,
    postmarkYear: mail.exterior.postmarkYear,
    action: mail._rerouted ? "rerouted" : (mail.townId === townId ? "delivered" : "misrouted"),
    targetTownId: townId,
    targetTownName: townObj ? townObj.name : townId,
    expectedTownId: mail.townId,
    expectedTownName: expectedTownObj ? expectedTownObj.name : mail.townId,
    rerouteLabel: mail._rerouted ? mail._rerouted.targetLabel : null,
    reroutePenalty: mail._rerouted ? mail._rerouted.salaryPenalty : 0,
    setsFlag: mail._rerouted ? mail._rerouted.setsFlag : null
  });
  const remainingCount = Math.max(0, state.sack.length - 1);
  showActionToast(`✉ Đã xếp thư vào Hộc ${townObj ? townObj.name : townId} (còn ${remainingCount} thư)`);
  if (typeof markContextualTutorialSeen === "function") {
    if (mail.era === "past" || mail.era === "future") markContextualTutorialSeen("timeMail");
    if (mail.rerouteOptions && mail.rerouteOptions.length > 0 && isRerouteUnlocked()) {
      markContextualTutorialSeen("reroute");
    }
  }
  setTimeout(() => {
    finishProcessedMailTransition(mail.id);
  }, 150);
}

function keepPersonalMail() {
  if (!state.activeMail) return;
  if (!(state.activeMail.isPersonalMail || state.activeMail.isFamilyMail)) return;
  const mail = state.activeMail;
  if (!Array.isArray(state.dayStats.processedLogs)) state.dayStats.processedLogs = [];
  state.dayStats.processedLogs.push({
    letterId: mail.id,
    recipientName: mail.exterior.recipientName,
    postmarkYear: mail.exterior.postmarkYear,
    action: "personal"
  });
  triggerStampAndShake("CẤT TÚI CÁ NHÂN", false);
  showActionToast("👜 Đã cất thư vào Túi Cá Nhân.");
  if (typeof markContextualTutorialSeen === "function" && (mail.era === "past" || mail.era === "future")) {
    markContextualTutorialSeen("timeMail");
  }
  setTimeout(() => {
    finishProcessedMailTransition(mail.id);
  }, 150);
}

function storeInDrawer() {
  if (!state.activeMail) return;
  const mail = state.activeMail;
  showActionToast("🗄️ Đã cất thư vào Ngăn kéo riêng.");
  if (typeof markContextualTutorialSeen === "function" && (mail.era === "past" || mail.era === "future")) {
    markContextualTutorialSeen("timeMail");
  }
  if (audioSynth) audioSynth.playDrawerSlide();
  state.drawer.push(mail);
  finishProcessedMailTransition(mail.id);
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

function resetCampaign() {
  clearSavedProgress();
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
  state.activeClusterId = null;
  state.pinSlotStatus = { past: null, present: null, future: null };
  state.mapDeductions = [];
  state.mapSelection = null;
  state.mapDrawings = [];
  state.mapToolMode = "connect";
  state.totalSortedCount = 0;
  state.totalReroutePenalty = 0;
  state.dayStats = { sortedCount: 0, reroutePenalty: 0, processedLogs: [] };
  state.magnifierActive = false;
  state.lampLitActive = false;
  state.revealedMicroClues = {};
  state.openedLetterIds = [];
  state.day1GuidedStep = 0;
  state.pendingSoftConfirm = null;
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
  const hudDayNum = document.getElementById("hud-day-num");
  if (hudDayNum) hudDayNum.textContent = `Ca ${state.day}`;
  document.getElementById("hud-char-date").textContent = getCharacterDateLabel(state.day);
  document.getElementById("hud-money").textContent = formatVnd(state.money);
  const hudFamily = document.getElementById("hud-family");
  if (hudFamily) {
    const currentSaved = Math.min(familyGoal, Math.max(0, state.money));
    hudFamily.textContent = `${formatVnd(currentSaved)} / ${formatVnd(familyGoal)}`;
  }
  document.getElementById("hud-heat").textContent = state.coldTonight ? "Rét · Tay run" : "Ấm";
  const hudHeatStat = document.getElementById("hud-heat-stat");
  if (hudHeatStat) {
    hudHeatStat.title = state.coldTonight
      ? "Lò than: Đã tắt (Ca sau phòng lạnh & tay run)"
      : `Lò than: Đang đốt ấm (-${formatVnd(eco.dailyHeatingCost)}/đêm)`;
  }
  const frostEl = document.getElementById("desk-frost-overlay");
  if (frostEl) frostEl.classList.toggle("hidden", !state.coldTonight);
  const sensoryEl = document.getElementById("desk-sensory-note");
  if (sensoryEl) {
    sensoryEl.textContent = getSensoryMotif(state.day, state.money, state.coldTonight);
    sensoryEl.classList.toggle("is-freezing", state.coldTonight || state.money < 0);
  }
  document.getElementById("hud-steam").textContent = `${state.steamLeft}/${eco.dailySteamLimit}`;
  document.getElementById("hud-drawer").textContent = `${state.drawer.length}/${eco.maxPrivateDrawerItems}`;
  const kettleStatusLine = document.getElementById("kettle-status-line");
  if (kettleStatusLine) {
    kettleStatusLine.textContent = state.steamLeft > 0 ? `Còn ${state.steamLeft}/${eco.dailySteamLimit} lượt` : "Hết hơi nước";
  }
  const lampStatusLine = document.getElementById("lamp-status-line");
  if (lampStatusLine && !state.lampLitActive) {
    lampStatusLine.textContent = "Đang tắt · Miễn phí";
  }
  document.getElementById("sack-count").textContent = state.sack.length;
  const trayStatusLine = document.getElementById("tray-status-line");
  if (trayStatusLine) {
    trayStatusLine.textContent = `Ca ${state.day} · Còn lại: ${state.sack.length} thư · Hơi nước: ${state.steamLeft}/${eco.dailySteamLimit}`;
  }
  const notebookCountEl = document.getElementById("notebook-clue-count");
  if (notebookCountEl) {
    notebookCountEl.textContent = String(state.clues.length + state.mapNotes.length);
  }

  const activeIsInTray = state.activeMail && state.sack.some((m) => m.id === state.activeMail.id);
  document.getElementById("btn-end-day").disabled = state.sack.length > 0 || (Boolean(state.activeMail) && !activeIsInTray);
  document.getElementById("btn-store-drawer").disabled = !state.activeMail;

  document.getElementById("mail-tray-list").innerHTML = state.sack.length
    ? state.sack
        .map((m, idx) => {
          const isAct = state.activeMail && state.activeMail.id === m.id;
          const isLocked = isTrayItemGuidedLocked(m);
          const isPersonal = Boolean(m.isPersonalMail || m.isFamilyMail);
          const isAnomalyUnopened = !isPersonal && (m.era === "past" || m.era === "future") && !m._opened;
          const townObj = state.data.campaign.towns.find((t) => t.id === m.townId);
          const routeLabel = isPersonal ? "Túi Cá Nhân" : (townObj ? townObj.name : m.townId);
          const routeBadgeHtml = isAnomalyUnopened
            ? `<span class="badge badge-anomaly">Thư lạc niên đại · Cần kiểm tra</span>`
            : `<span class="badge badge-route">Tuyến: ${routeLabel}</span>`;
          return `
            <li class="tray-item ${isAct ? "active" : ""} ${isLocked ? "is-guided-locked" : ""}" onclick="selectMailFromTray(${idx})">
              <div class="tray-item-top">
                <span class="badge">Niên đại: ${m.exterior.postmarkYear}</span>
                ${routeBadgeHtml}
                <span class="muted">${isLocked ? "Đợi lá trước" : (m._opened ? "Đã mở" : "Chưa mở")}</span>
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
    card.classList.toggle("is-handwritten", Boolean(m.isFamilyMail));
    document.getElementById("mail-type-badge").textContent = getItemTypeLabel(m.itemType);
    document.getElementById("mail-era-badge").textContent = getEraLabel(m.era);
    const rerouteStamp = document.getElementById("mail-reroute-stamp");
    if (rerouteStamp) rerouteStamp.classList.toggle("hidden", !m._rerouted);
    const guidedBanner = document.getElementById("mail-guided-banner");
    if (guidedBanner) {
      const guidedMsg = getGuidedBannerText(m);
      if (guidedMsg) {
        guidedBanner.innerHTML = `<span>${guidedMsg}</span> <button type="button" class="btn btn-mini" onclick="skipDay1GuidedFlow()">Bỏ qua dẫn dắt</button>`;
        guidedBanner.classList.remove("hidden");
      } else {
        guidedBanner.classList.add("hidden");
        guidedBanner.innerHTML = "";
      }
    }
    document.getElementById("mail-sender").textContent = m.exterior.senderName;
    document.getElementById("mail-recipient").textContent = m._rerouted ? m._rerouted.targetLabel : m.exterior.recipientName;
    document.getElementById("mail-address").textContent = m.exterior.addressText;
    document.getElementById("mail-year").textContent = m.exterior.postmarkYear;

    document.getElementById("mail-body-box").classList.toggle("hidden", !m._opened);
    let bodyText = m.body.text;
    if (m.id === "d4_payroll_summary" || m.id === "d4_family_epilogue" || m.id === "c2_d4_payroll_summary" || m.id === "c2_d4_family_epilogue") {
      const shiftPay = eco.dailyShiftPay != null ? eco.dailyShiftPay : 35;
      const coalCost = eco.dailyHeatingCost != null ? eco.dailyHeatingCost : 20;
      const totalPay = 4 * shiftPay;
      const totalHeat = state.coalNightsLit * coalCost;
      const totalPenalty = state.totalReroutePenalty + state.dayStats.reroutePenalty;
      const projectedBalance = state.money + shiftPay - state.dayStats.reroutePenalty;
      const projectedFamily = Math.min(familyGoal, Math.max(0, projectedBalance));
      const famOutcome = ChronoEngine.resolveFamilyOutcome(projectedFamily, familyGoal, state.chapterId);
      if (m.id === "d4_payroll_summary" || m.id === "c2_d4_payroll_summary") {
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
    const isFreeOpen = Boolean(m.freeOpen);
    const isPersonal = Boolean(m.isPersonalMail || m.isFamilyMail);
    const btnFlip = document.getElementById("btn-flip-postcard");
    if (btnFlip) {
      btnFlip.textContent = isEnv && isFreeOpen ? "Mở đọc (Mép đã rách · Miễn phí)" : "Lật mặt sau (Miễn phí)";
      btnFlip.classList.toggle("hidden", (isEnv && !isFreeOpen) || m._opened);
    }
    const btnSteam = document.getElementById("btn-steam-hold");
    if (btnSteam) btnSteam.classList.toggle("hidden", !isEnv || isFreeOpen || m._opened);
    const btnKeepPersonal = document.getElementById("btn-keep-personal");
    if (btnKeepPersonal) {
      btnKeepPersonal.classList.toggle("hidden", !(isPersonal && m._opened));
    }

    const reroutePanel = document.getElementById("reroute-panel");
    if (isRerouteUnlocked() && m._opened && m.rerouteOptions && m.rerouteOptions.length > 0 && !m._rerouted) {
      reroutePanel.classList.remove("hidden");
      document.getElementById("reroute-select").innerHTML = m.rerouteOptions
        .map((o, i) => `<option value="${i}">${o.targetLabel} (Phạt -${formatVnd(o.salaryPenalty)})</option>`)
        .join("");
      updateRerouteCostPreview();
    } else {
      reroutePanel.classList.add("hidden");
    }
  }

  // Render town bins
  const isPersonalActive = Boolean(state.activeMail && (state.activeMail.isPersonalMail || state.activeMail.isFamilyMail));
  const disableTownBins = !state.activeMail || isPersonalActive;
  const binsContainer = document.getElementById("town-bins");
  binsContainer.classList.toggle("is-personal-locked", isPersonalActive);
  const personalNote = document.getElementById("personal-bins-note");
  if (personalNote) personalNote.classList.toggle("hidden", !isPersonalActive);
  binsContainer.innerHTML = state.data.campaign.towns
    .map(
      (t) => `
      <div class="town-bin" data-town-id="${t.id}">
        <div class="town-bin-header">
          <strong>${t.name}</strong>
          <button class="btn" onclick="sortActiveMailToTown('${t.id}')" ${disableTownBins ? "disabled" : ""}>Giao vào hộc</button>
        </div>
        <div class="town-bin-desc">${t.description || ""}</div>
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

  if (typeof renderDevPanel === "function") {
    renderDevPanel();
  } else {
    document.getElementById("flags-debug-list").innerHTML = Object.entries(state.flags)
      .map(([k, v]) => `<li><code>${k}</code>: <strong>${v}</strong></li>`)
      .join("");
  }

  document.getElementById("solved-count").textContent = state.solvedClusters.length;
  const mapCountEl = document.getElementById("map-deduction-count");
  if (mapCountEl) mapCountEl.textContent = state.mapDeductions.length;

  // Progressive Disclosure across nights
  const btnMap = document.getElementById("btn-open-map");
  if (btnMap) {
    btnMap.classList.toggle("hidden", !isMapUnlocked());
  }
  const btnPinboard = document.getElementById("btn-open-pinboard");
  if (btnPinboard) {
    btnPinboard.classList.toggle("hidden", !isPinboardUnlocked());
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
    bar.textContent = `📌 Việc cần làm: Bấm "Lật mặt sau" để đọc, rồi giao vào đúng Hộc Phân Tuyến (còn ${remaining} thư).`;
    return;
  }

  if (m.itemType === "envelope" && !m._opened) {
    bar.textContent = `📌 Trình tự: 1. Soi Đèn X-Ray [L] / Kính Lúp [K] (miễn phí) → 2. Giữ Ấm Nước [H] (-1 hơi nước) → 3. Giao Hộc hoặc giữ Ngăn Kéo (còn ${remaining} thư).`;
    return;
  }

  bar.textContent = `📌 Việc cần làm: Kiểm tra địa chỉ & đối chiếu, rồi kéo hoặc bấm Giao vào Hộc Phân Tuyến (còn ${remaining} thư).`;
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
    if (clientX === null || clientY === null) return;
    if (desk.classList.contains("lamp-lit")) {
      const dRect = desk.getBoundingClientRect();
      const dx = ((clientX - dRect.left) / dRect.width) * 100;
      const dy = ((clientY - dRect.top) / dRect.height) * 100;
      desk.style.setProperty("--lamp-x", `${dx.toFixed(1)}%`);
      desk.style.setProperty("--lamp-y", `${dy.toFixed(1)}%`);

      if (!card.classList.contains("hidden")) {
        const cRect = card.getBoundingClientRect();
        const cx = (clientX - cRect.left) + card.scrollLeft;
        const cy = (clientY - cRect.top) + card.scrollTop;
        card.style.setProperty("--xray-x", `${cx.toFixed(1)}px`);
        card.style.setProperty("--xray-y", `${cy.toFixed(1)}px`);
      }
    }

    if (state.magnifierActive && !card.classList.contains("hidden")) {
      const cRect = card.getBoundingClientRect();
      const inside =
        clientX >= cRect.left &&
        clientX <= cRect.right &&
        clientY >= cRect.top &&
        clientY <= cRect.bottom;
      lastPointerPos = { x: clientX, y: clientY, insideCard: inside };
      const lens = document.getElementById("magnifier-lens");
      if (lens) {
        if (inside) {
          lens.classList.remove("hidden");
          lens.style.left = `${Math.round(clientX)}px`;
          lens.style.top = `${Math.round(clientY)}px`;
        } else {
          lens.classList.add("hidden");
        }
      }
      if (inside) {
        const elsAtPoint = document.elementsFromPoint(clientX, clientY);
        for (const el of elsAtPoint) {
          const targetSpot = el.closest("[data-magnify-target]");
          if (targetSpot) {
            revealMicroClue(targetSpot.dataset.magnifyTarget);
            break;
          }
        }
      }
    }
  };

  card.addEventListener("scroll", () => {
    if (lastPointerPos.x !== null && lastPointerPos.y !== null) {
      updateSpotlight(lastPointerPos.x, lastPointerPos.y);
    }
  });

  card.addEventListener("mouseleave", () => {
    lastPointerPos.insideCard = false;
    const lens = document.getElementById("magnifier-lens");
    if (lens && state.magnifierActive) lens.classList.add("hidden");
  });

  card.addEventListener("click", (e) => {
    if (!state.magnifierActive) return;
    const spot = e.target.closest("[data-magnify-target]");
    if (spot) revealMicroClue(spot.dataset.magnifyTarget);
  });

  desk.addEventListener("pointermove", (e) => {
    lastPointerPos.x = e.clientX;
    lastPointerPos.y = e.clientY;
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
  const btnInspectLamp = document.getElementById("btn-inspect-lamp");
  if (btnInspectLamp) btnInspectLamp.addEventListener("click", inspectLamp);
  const btnInspectMag = document.getElementById("btn-inspect-mag");
  if (btnInspectMag) btnInspectMag.addEventListener("click", () => inspectMagnifier());
  document.getElementById("btn-flip-postcard").addEventListener("click", flipPostcard);
  const btnKeepPersonal = document.getElementById("btn-keep-personal");
  if (btnKeepPersonal) btnKeepPersonal.addEventListener("click", keepPersonalMail);
  const rerouteSelect = document.getElementById("reroute-select");
  if (rerouteSelect) rerouteSelect.addEventListener("change", updateRerouteCostPreview);
  document.getElementById("btn-apply-reroute").addEventListener("click", applyReroute);
  const btnSoftCancel = document.getElementById("btn-soft-confirm-cancel");
  if (btnSoftCancel) btnSoftCancel.addEventListener("click", closeSoftConfirmModal);
  const btnSoftProceed = document.getElementById("btn-soft-confirm-proceed");
  if (btnSoftProceed) {
    btnSoftProceed.addEventListener("click", () => {
      const fn = state.pendingSoftConfirm;
      closeSoftConfirmModal();
      if (typeof fn === "function") fn();
    });
  }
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
  const btnMapClear = document.getElementById("btn-map-clear");
  if (btnMapClear) btnMapClear.addEventListener("click", clearMapDrawings);
  document.querySelectorAll('input[name="coal-choice"]').forEach((radio) => {
    radio.addEventListener("change", updateLedgerPreview);
  });

  document.getElementById("btn-next-day").addEventListener("click", () => {
    document.getElementById("ledger-modal").classList.add("hidden");
    if (state.day >= getTotalDays()) {
      resetCampaign();
    } else {
      commitDayLedger();
      startDay(state.day + 1);
      saveProgress();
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
  if (typeof initKeyboardControls === "function") initKeyboardControls();
}

init();
