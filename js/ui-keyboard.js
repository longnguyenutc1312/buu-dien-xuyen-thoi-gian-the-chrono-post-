// Global Keyboard Shortcuts & Accessible Zone Activation
function initKeyboardControls() {
  const isModalOpen = (id) => {
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains("hidden"));
  };

  const anyModalOpen = () => Boolean(document.querySelector(".modal:not(.hidden)"));

  const bindZoneActivation = (id, onActivate) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate();
      }
    });
  };

  bindZoneActivation("zone-lamp", inspectLamp);
  bindZoneActivation("zone-magnifier", () => inspectMagnifier());
  bindZoneActivation("zone-drawer", storeInDrawer);

  const zoneKettle = document.getElementById("zone-kettle");
  if (zoneKettle) {
    zoneKettle.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
        e.preventDefault();
        startSteamHold();
      }
    });
    zoneKettle.addEventListener("keyup", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        cancelSteamHold();
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (e.key === "Escape") {
      if (isModalOpen("soft-confirm-modal")) {
        e.preventDefault();
        if (typeof closeSoftConfirmModal === "function") closeSoftConfirmModal();
        return;
      }
      if (isModalOpen("pinboard-modal")) {
        e.preventDefault();
        closePinboard();
        return;
      }
      if (isModalOpen("map-modal")) {
        e.preventDefault();
        if (typeof state !== "undefined" && state.mapSelection) {
          state.mapSelection = null;
          if (typeof hideMapPreviewLine === "function") hideMapPreviewLine();
          renderMapModal();
        } else {
          closeMapModal();
        }
        return;
      }
      return;
    }

    if (inInput || e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key.toLowerCase();

    if (key === "p") {
      if (isModalOpen("pinboard-modal")) {
        e.preventDefault();
        closePinboard();
        return;
      }
      if (!anyModalOpen() && (typeof isPinboardUnlocked !== "function" || isPinboardUnlocked())) {
        e.preventDefault();
        openPinboard();
        return;
      }
    }

    if (key === "m") {
      if (isModalOpen("map-modal")) {
        e.preventDefault();
        if (typeof state !== "undefined" && state.mapSelection) {
          state.mapSelection = null;
          if (typeof hideMapPreviewLine === "function") hideMapPreviewLine();
          renderMapModal();
        } else {
          closeMapModal();
        }
        return;
      }
      if (!anyModalOpen() && (typeof isMapUnlocked !== "function" || isMapUnlocked())) {
        e.preventDefault();
        openMapModal();
        return;
      }
    }

    if (anyModalOpen()) return;

    // Shift + 1/2: deliver active mail to Town 1 or Town 2
    if (e.shiftKey && (e.code === "Digit1" || e.code === "Digit2")) {
      const idx = e.code === "Digit1" ? 0 : 1;
      const town = state.data && state.data.campaign && state.data.campaign.towns && state.data.campaign.towns[idx];
      if (town && state.activeMail) {
        e.preventDefault();
        sortActiveMailToTown(town.id);
      }
      return;
    }

    // 1..9 (without Shift): select mail from tray
    if (!e.shiftKey && e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      if (idx < state.sack.length) {
        e.preventDefault();
        selectMailFromTray(idx);
      }
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!state.sack.length) return;
      if (typeof isDay1GuidedActive === "function" && isDay1GuidedActive()) return;
      e.preventDefault();
      const curIdx = state.activeMail ? state.sack.findIndex((m) => m.id === state.activeMail.id) : -1;
      let nextIdx = 0;
      if (e.key === "ArrowDown") {
        nextIdx = curIdx < 0 ? 0 : (curIdx + 1) % state.sack.length;
      } else {
        nextIdx = curIdx < 0 ? state.sack.length - 1 : (curIdx - 1 + state.sack.length) % state.sack.length;
      }
      selectMailFromTray(nextIdx);
      return;
    }

    if (key === "l") {
      e.preventDefault();
      inspectLamp();
    } else if (key === "k") {
      e.preventDefault();
      inspectMagnifier();
    } else if (key === "f") {
      if (state.activeMail && (state.activeMail.itemType === "postcard" || state.activeMail.itemType === "flyer" || state.activeMail.freeOpen)) {
        e.preventDefault();
        flipPostcard();
      }
    } else if (key === "h" && !e.repeat) {
      e.preventDefault();
      startSteamHold();
    } else if (key === "d") {
      e.preventDefault();
      storeInDrawer();
    } else if (key === "t" || key === "x") {
      if (state.activeMail && (state.activeMail.isPersonalMail || state.activeMail.isFamilyMail) && state.activeMail._opened) {
        e.preventDefault();
        keepPersonalMail();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key && e.key.toLowerCase() === "h") {
      cancelSteamHold();
    }
  });
}
