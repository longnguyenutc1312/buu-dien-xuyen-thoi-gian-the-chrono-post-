// First-Time Player Visual Coach / Onboarding Highlight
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

