// End-of-Day Shift Ledger & Chapter 1 Ending UI
const SHIFT_NEWS_BY_FLAG = {
  dam_warned: "Kỹ sư Trần Minh nhận được thư lạ, lập tức đánh điện xin rút Quỹ Dự Phòng Tỉnh để gia cố Cửa xả số 3.",
  foreman_exposed: "Thanh tra Tỉnh tiếp nhận hồ sơ kiểm toán 1993 và cho người chốt chặn trục Ngã Ba Tỉnh Lỵ.",
  clinic_rescued: "Lệnh giải ngân được chuyển thẳng sang Kho Dược Trung tâm; xe bưu chính chuẩn bị theo tuyến đồi cao 6 km.",
  train04_warned: "Trực ban Ga Đá Trắng tiếp nhận cảnh báo khẩn cấp, phát lệnh dừng Chuyến tàu đêm số 04 và sơ tán đội khoan Vách Ta-luy Tây.",
  khai_exposed: "Thanh tra Đường sắt Trung ương tiếp nhận hồ sơ 1989 và lập tổ kiểm tra hộp đèn tín hiệu tại kho Ga Đá Trắng.",
  xom_rung_supplied: "Đoàn tàu tiếp tế số 06 đã được mở ghi rẽ qua Trạm Gác Đèo Mây lên Xóm Rừng."
};

const SHIFT_NEWS_BY_LETTER = {
  d1_post_foreman_greeting: "Thiệp chúc mừng đã tới bàn làm việc của Kỹ sư Minh; dấu mộc 08:15 được lưu lại trên sổ trực.",
  d1_env_harbor_clinic: "Y sĩ Lan nhận công văn dự phòng kháng sinh cho 4 bệnh nhi Bến Cá.",
  d2_post_foreman_moving_slip: "Biên nhận xe tải 21:30 đã qua trạm phân loại đúng tuyến Khu Mỏ Cũ.",
  d2_env_present_foreman_bribe: "Phong bì dày cộm của Cai Hùng đã tới tay ông Trọng trước giờ nghỉ phép.",
  d3_doc_road_flood_notice: "Hạt Giao Thông đóng tuyến đường đất 4 km, chỉ giữ lưu thông trên tuyến đồi cao 6 km.",
  c2_d1_dispatch_xom_rung: "Ga Xép Đèo Mây tiếp nhận công văn dự phòng dầu sưởi & gạo cho 30 hộ công nhân và 18 cháu nội trú Xóm Rừng.",
  c2_d2_locker_report_hung: "Biên bản khám tủ đồ Trần Hùng đã chuyển về Ga Xép Đèo Mây để làm căn cứ tạm giữ hành chính.",
  c2_d2_letter_co_thao: "Thư cô giáo Thảo từ Xóm Rừng đã lên túi tuyến ngoại ga đi Thị trấn Đá Trắng giữa đợt rét 6°C.",
  c2_d2_env_hung_private: "Thư riêng kèm đơn thuốc tim của mẹ Trần Hùng đã đi đúng tuyến ga.",
  c2_d3_railway_weather_alert: "Cảnh báo băng giá & nứt trượt Vách Ta-luy Tây đã chuyển về Ga Xép Đèo Mây.",
  c2_d3_station_log_fixed: "Nhật ký trực đêm 20:30 tại Ga Xép Đèo Mây (đá lăn chân ta-luy & ánh đèn pin) đã được lưu chuyển.",
  c2_d3_thankyou_lan_anh_1998: "Công văn Ga Đá Trắng xác nhận Tàu 04 đã dừng khẩn cấp và đội Kỹ sư Lan Anh rút an toàn khỏi Ta-luy Tây.",
  c2_d3_sos_xom_rung_1998: "Thư cầu cứu dầu sưởi khẩn của Cô giáo Thảo đã tới đầu mối Xóm Rừng.",
  c2_d3_red_alert_deomay_1998: "BÁO ĐỘNG ĐỎ: Tàu 04 lao vào sương mù Đèo Mây, điện báo Ga Xép đứt đoạn trước 01:40.",
  c2_d3_inspector_arrest_khai: "Thanh tra Đường sắt Trung ương hoàn tất bắt giữ Hoàng Văn Khải lúc 21:15 ngay tại chòi trực 1989.",
  c2_d3_guard_log_escape: "Nhật ký Trạm Gác Đèo Mây ghi nhận Hoàng Văn Khải ôm lệnh khóa ghi trốn về tỉnh lúc 21:20.",
  c2_d4_env_ending_a: "Báo cáo khẩn xác nhận Vách Ta-luy Tây sạt lở lúc 01:40; Trần Hùng bị tạm giữ, Hoàng Văn Khải thoát tội.",
  c2_d4_env_ending_b_escape: "Tàu 04 an toàn nhưng Khải trốn mang lệnh khóa ghi khiến đoàn tàu tiếp tế số 06 kẹt 48 giờ ngoài chân đèo.",
  c2_d4_env_ending_b_sealed: "Tàu 04 an toàn và Khải bị bắt, nhưng chìa khóa bị niêm phong 48 giờ tại Kho Tỉnh khiến Xóm Rừng đứt nguồn dầu sưởi.",
  c2_d4_env_ending_c: "Sạt lở Ta-luy Tây vẫn xảy ra lúc 01:40, nhưng Hoàng Văn Khải đã bị khởi tố và Trần Hùng – Ông Ba Tín được minh oan.",
  c2_d4_env_ending_d: "Tổng hợp 05:35: Tàu 04 & đội Lan Anh an toàn, Khải bị khởi tố, Ông Ba Tín minh oan, tàu 06 đã vào thẳng Xóm Rừng lúc 05:25.",
  c2_d4_post_epilogue: "Phong bì thấm muối biển mang dấu mỏ neo gãy của Trạm Hải Đăng Mũi Đá Đen (09/1986) đã chuyển vào hồ sơ mở Chương 3."
};

function getShiftReportNews(log) {
  if (log.action === "rerouted" && log.setsFlag && SHIFT_NEWS_BY_FLAG[log.setsFlag]) {
    return SHIFT_NEWS_BY_FLAG[log.setsFlag];
  }
  if (log.action === "misrouted") {
    return `Thư đi lạc sang ${log.targetTownName} thay vì ${log.expectedTownName}, có thể gây trễ tuyến sáng mai.`;
  }
  if (log.action === "personal") {
    return "Đã giữ lại bên mình, không đưa vào bao tải xuất tuyến.";
  }
  if (SHIFT_NEWS_BY_LETTER[log.letterId]) {
    return SHIFT_NEWS_BY_LETTER[log.letterId];
  }
  return `Bưu phẩm đã xếp vào bao tải chuyến sớm đi ${log.targetTownName}.`;
}

function renderShiftReport() {
  const box = document.getElementById("ledger-shift-report");
  if (!box) return;
  const logs = Array.isArray(state.dayStats && state.dayStats.processedLogs)
    ? state.dayStats.processedLogs
    : [];
  if (logs.length === 0) {
    box.innerHTML = `<div class="shift-report-empty muted">Chưa có bưu phẩm nào được phân loại trong ca này.</div>`;
    return;
  }

  const itemsHtml = logs
    .map((log) => {
      let badge = "";
      let toneClass = "is-neutral";
      if (log.action === "rerouted") {
        badge = `🔀 Chuyển hướng tới ${log.rerouteLabel} (-${formatVnd(log.reroutePenalty)})`;
        toneClass = "is-reroute";
      } else if (log.action === "misrouted") {
        badge = `⚠️ Giao nhầm tuyến (${log.targetTownName})`;
        toneClass = "is-misrouted";
      } else if (log.action === "personal") {
        badge = "👜 Cất vào Túi Cá Nhân";
      } else {
        badge = `📬 Giao đúng quy định (${log.targetTownName})`;
      }
      const news = getShiftReportNews(log);
      return `
        <div class="shift-report-item ${toneClass}">
          <div class="shift-report-top">
            <span class="shift-report-recipient">${log.recipientName} <span class="muted">(${log.postmarkYear})</span></span>
            <span class="shift-report-badge">${badge}</span>
          </div>
          <div class="shift-report-news">${news}</div>
        </div>`;
    })
    .join("");

  box.innerHTML = `
    <div class="shift-report-title">Diễn biến ca trực (${logs.length} bưu phẩm)</div>
    <div class="shift-report-list">${itemsHtml}</div>
  `;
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

function isCoalLitSelected() {
  const radioOn = document.getElementById("radio-coal-on");
  if (radioOn) return radioOn.checked;
  const chkCoal = document.getElementById("chk-coal-tonight");
  return chkCoal ? chkCoal.checked : true;
}

function updateLedgerPreview() {
  const eco = state.data.campaign.economy;
  const familyGoal = eco.familyGoal || 40;
  const shiftPay = eco.dailyShiftPay != null ? eco.dailyShiftPay : 35;
  const coalCost = eco.dailyHeatingCost != null ? eco.dailyHeatingCost : 20;
  const econSummaryEl = document.getElementById("ledger-economy-summary");
  if (econSummaryEl) {
    econSummaryEl.textContent = `Lương +${formatVnd(shiftPay)}/đêm · Than sưởi -${formatVnd(coalCost)}/đêm · Chuyển hướng -15.000đ/lần · Mục tiêu Đêm ${getTotalDays()}: ${formatVnd(familyGoal)}`;
  }
  const coalLit = isCoalLitSelected();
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
  if (state.day >= getTotalDays()) {
    const totalColdNights = state.coldNightsCount + (coalLit ? 0 : 1);
    const ending = ChronoEngine.resolveChapterEnding(state.chapterId, state.flags, projectedBalance, {
      coldNights: totalColdNights,
      familyFundSaved: projectedFamily,
      familyGoal,
      nextChapterTeaser: state.data?.campaign?.nextChapterTeaser
    });
    endingBox.className = `ending-box tone-${ending.tone}`;
    endingBox.innerHTML = `
      <strong>${ending.title}</strong>
      <p>${ending.summary}</p>
      ${ending.financeNote ? `<div class="ending-finance">${ending.financeNote}</div>` : ""}
    `;
    endingBox.classList.remove("hidden");
    nextBtn.textContent = state.chapterId === "chapter_2" ? "Chơi lại Chương 2" : "Chơi lại Chương 1";
  } else {
    endingBox.classList.add("hidden");
    endingBox.innerHTML = "";
    nextBtn.textContent = "Xác nhận & Sang Đêm Tiếp Theo";
  }
}

function commitDayLedger() {
  const eco = state.data.campaign.economy;
  const familyGoal = eco.familyGoal || 40;
  const coalLit = isCoalLitSelected();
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
  const radioOn = document.getElementById("radio-coal-on");
  if (radioOn) radioOn.checked = true;
  const chkCoal = document.getElementById("chk-coal-tonight");
  if (chkCoal) chkCoal.checked = true;
  const btnLedgerPin = document.getElementById("btn-ledger-pinboard");
  if (btnLedgerPin && typeof isPinboardUnlocked === "function") {
    btnLedgerPin.classList.toggle("hidden", !isPinboardUnlocked());
  }
  renderShiftReport();
  updateLedgerPreview();
  document.getElementById("ledger-modal").classList.remove("hidden");
  if (state.day >= getTotalDays() && audioSynth) {
    const ending = ChronoEngine.resolveChapterEnding(state.chapterId, state.flags, state.money);
    audioSynth.playStinger(ending.id === "ending_d" || ending.id === "ending_c" ? "ending_good" : "ending_bad");
  }
}
