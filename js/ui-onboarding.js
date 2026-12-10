// One-Time Contextual Onboarding Highlight (Time Mail & Rerouting)
const CONTEXTUAL_TUTORIAL_KEY = "chronoPost.tutorialSeen.v1";

function loadContextualTutorialSeen() {
  try {
    const raw = localStorage.getItem(CONTEXTUAL_TUTORIAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        timeMail: Boolean(parsed.timeMail),
        reroute: Boolean(parsed.reroute)
      };
    }
  } catch (e) {
    // ignore storage errors
  }
  return { timeMail: false, reroute: false };
}

function saveContextualTutorialSeen(seen) {
  try {
    localStorage.setItem(CONTEXTUAL_TUTORIAL_KEY, JSON.stringify(seen));
  } catch (e) {
    // ignore storage errors
  }
}

function markContextualTutorialSeen(key) {
  const seen = loadContextualTutorialSeen();
  if (seen[key]) return;
  seen[key] = true;
  saveContextualTutorialSeen(seen);
  updateOnboardingHighlight();
}

function startOnboarding() {
  state.onboarding = {
    active: true,
    inspectedFirstMail: false,
    xrayedMailId: null,
    currentKey: null
  };
  updateOnboardingHighlight();
}

function dismissOnboarding() {
  if (state.onboarding && state.onboarding.currentKey) {
    markContextualTutorialSeen(state.onboarding.currentKey);
    return;
  }
  if (!state.onboarding || !state.onboarding.active) return;
  state.onboarding.active = false;
  updateOnboardingHighlight();
}

function markOnboardingInspected() {
  if (!state.onboarding) return;
  state.onboarding.inspectedFirstMail = true;
  updateOnboardingHighlight();
}

function getContextualTargetSpec() {
  if (window.__skipOnboardingCoach) return null;
  const m = state.activeMail;
  if (!m) return null;

  const seen = loadContextualTutorialSeen();

  // Ngữ cảnh 1: Lần đầu gặp thư xuyên thời gian (Quá khứ hoặc Tương lai)
  if ((m.era === "past" || m.era === "future") && !seen.timeMail) {
    const hasXray = Boolean(m.exterior && m.exterior.xrayObject);
    const hasXrayedThisMail = Boolean(state.onboarding && state.onboarding.xrayedMailId === m.id);
    const year = m.exterior ? m.exterior.postmarkYear : "";

    if (hasXray && !m._opened && !hasXrayedThisMail) {
      return {
        key: "timeMail",
        el: document.getElementById("zone-lamp"),
        step: "THƯ LẠ",
        title: `Thư lạ (${year})`,
        text: `Thư lạ (${year}) — Bấm hoặc rê đèn để soi bên trong.`,
        prefer: "bottom"
      };
    }

    if (m.itemType === "envelope" && !m._opened) {
      if (m.freeOpen) {
        return {
          key: "timeMail",
          el: document.getElementById("btn-flip-postcard"),
          step: "MỞ ĐỌC",
          title: "Mép bì đã rách sẵn",
          text: "Bấm để mở đọc miễn phí (không tốn hơi nước).",
          prefer: "bottom"
        };
      }
      return {
        key: "timeMail",
        el: document.getElementById("zone-kettle"),
        step: "BÓC THƯ",
        title: "Hơ hơi nước bóc thư",
        text: "Giữ để hơ hơi nước bóc thư (tốn 1 lượt).",
        prefer: "bottom"
      };
    }

    if (m._opened) {
      return {
        key: "timeMail",
        el: document.getElementById("town-bins"),
        step: "XỬ LÝ THƯ",
        title: "Phân loại thư xuyên thời gian",
        text: "Xếp vào Hộc Thị Trấn liên quan (hoặc cất Ngăn Kéo Riêng).",
        prefer: "left"
      };
    }
  }

  // Ngữ cảnh 2: Lần đầu mở khóa Nhãn Chuyển Hướng từ Đêm 2 trở đi
  const rerouteUnlocked = typeof isRerouteUnlocked === "function" ? isRerouteUnlocked() : state.day >= 2;
  if (rerouteUnlocked && !seen.reroute && Array.isArray(m.rerouteOptions) && m.rerouteOptions.length > 0 && !m._rerouted) {
    return {
      key: "reroute",
      el: document.getElementById("btn-apply-reroute"),
      step: "CAN THIỆP",
      title: "Dán Nhãn Chuyển Hướng (-15.000đ)",
      text: "Chọn người nhận ở hiện tại rồi bấm Dán nhãn để đổi dòng thời gian.",
      prefer: "top"
    };
  }

  return null;
}

function updateOnboardingHighlight() {
  document.querySelectorAll(".coach-highlight").forEach((node) => {
    node.classList.remove("coach-highlight");
  });

  const workspace = document.querySelector(".workspace");
  const callout = document.getElementById("coach-callout");
  if (!callout) return;

  const anyModalOpen = Boolean(document.querySelector(".modal:not(.hidden)"));
  if (anyModalOpen || (state.onboarding && state.onboarding.active === false)) {
    callout.classList.add("hidden");
    if (workspace) workspace.classList.remove("has-coach-focus");
    return;
  }

  const spec = getContextualTargetSpec();
  if (!spec || !spec.el || spec.el.classList.contains("hidden")) {
    if (state.onboarding) state.onboarding.currentKey = null;
    callout.classList.add("hidden");
    if (workspace) workspace.classList.remove("has-coach-focus");
    return;
  }

  if (state.onboarding) state.onboarding.currentKey = spec.key;
  if (workspace) workspace.classList.add("has-coach-focus");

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
