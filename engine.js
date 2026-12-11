// Pure State Engine & Pinboard Deduction Logic (Universal: Browser + Node.js)
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ChronoEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  function evaluateAppearIf(letter, flags) {
    const cond = letter.appearIf;
    if (!cond) return true;
    if (Array.isArray(cond.allFlagsTrue)) {
      for (const f of cond.allFlagsTrue) {
        if (!flags[f]) return false;
      }
    }
    if (Array.isArray(cond.allFlagsFalse)) {
      for (const f of cond.allFlagsFalse) {
        if (flags[f]) return false;
      }
    }
    return true;
  }

  function buildDaySack(data, dayNum, flags) {
    return data.letters
      .filter((l) => l.day === dayNum && evaluateAppearIf(l, flags))
      .map((l) => ({
        ...JSON.parse(JSON.stringify(l)),
        _opened: false,
        _rerouted: null
      }));
  }

  function getClueDisplayState(clue, flags) {
    const isInvalidated = Boolean(clue.invalidatedByFlag && flags[clue.invalidatedByFlag]);
    return {
      isInvalidated,
      displaySummary: isInvalidated && clue.overwrittenSummary ? clue.overwrittenSummary : clue.summary
    };
  }

  function evaluatePinboardCluster(clusters, selectedIds, targetClusterId = null) {
    if (!Array.isArray(selectedIds) || selectedIds.length !== 3) {
      return { matched: false, cluster: null, partialMatch: null };
    }
    const set = new Set(selectedIds);
    if (set.size !== 3) return { matched: false, cluster: null, partialMatch: null };

    const orderedClusters = targetClusterId
      ? [
          ...clusters.filter((c) => c.id === targetClusterId),
          ...clusters.filter((c) => c.id !== targetClusterId)
        ]
      : clusters;

    for (const c of orderedClusters) {
      const pastSet = new Set([c.pastClueId, ...(c.altPastClueIds || [])]);
      const presentSet = new Set([c.presentClueId, ...(c.altPresentClueIds || [])]);
      const futureSet = new Set([c.futureClueId, ...(c.altFutureClueIds || [])]);
      const hasPast = selectedIds.some((id) => pastSet.has(id));
      const hasPresent = selectedIds.some((id) => presentSet.has(id));
      const hasFuture = selectedIds.some((id) => futureSet.has(id));
      if (hasPast && hasPresent && hasFuture) {
        return { matched: true, cluster: c, partialMatch: null };
      }
    }

    let partialMatch = null;
    for (const c of orderedClusters) {
      const pastSet = new Set([c.pastClueId, ...(c.altPastClueIds || [])]);
      const presentSet = new Set([c.presentClueId, ...(c.altPresentClueIds || [])]);
      const futureSet = new Set([c.futureClueId, ...(c.altFutureClueIds || [])]);
      const hasPast = selectedIds.some((id) => pastSet.has(id));
      const hasPresent = selectedIds.some((id) => presentSet.has(id));
      const hasFuture = selectedIds.some((id) => futureSet.has(id));
      const count = (hasPast ? 1 : 0) + (hasPresent ? 1 : 0) + (hasFuture ? 1 : 0);
      if (count === 2) {
        const mismatchedEra = !hasPast ? "past" : !hasPresent ? "present" : "future";
        const matchedEras = [hasPast ? "past" : null, hasPresent ? "present" : null, hasFuture ? "future" : null].filter(Boolean);
        partialMatch = { cluster: c, matchedCount: 2, mismatchedEra, matchedEras };
        break;
      }
    }

    return { matched: false, cluster: null, partialMatch };
  }

  function calculateShiftLedger({
    shiftPay = 35,
    coalLitTonight = true,
    coalCost = 20,
    reroutePenalty = 0,
    drawerOverflowCount = 0,
    drawerOverflowPenalty = 30
  }) {
    const coalSpent = coalLitTonight ? coalCost : 0;
    const drawerPenalty = drawerOverflowCount > 0 ? drawerOverflowPenalty : 0;
    const net = shiftPay - coalSpent - reroutePenalty - drawerPenalty;
    return {
      shiftPay,
      coalSpent,
      reroutePenalty,
      drawerPenalty,
      net
    };
  }

  function resolveFamilyOutcome(familyFundSaved, familyGoal = 40, chapterId = "chapter_1") {
    const saved = Math.max(0, Number(familyFundSaved) || 0);
    const metGoal = saved >= familyGoal;
    if (chapterId === "chapter_2") {
      return {
        metGoal,
        saved,
        goal: familyGoal,
        note: metGoal
          ? "Anh à,\nEm vừa ra bưu điện huyện lĩnh đủ bốn mươi nghìn anh gửi rồi. Em đã mang trả tiền thuốc cho bác Hạnh và mua cho bé An cái áo len lót cổ cao màu đỏ. Sáng nay con bé đỡ ho hẳn, cứ đòi mặc áo mới ra sân xem nắng.\nChỉ có một chuyện em nhìn mãi trên tờ bưu phiếu: nét chữ ký tên anh ở góc dưới sao lần này run và nguệch ngoạc thế? Ở trên trạm anh lại tắt lò than chịu rét mấy đêm liền phải không..."
          : "Anh à,\nEm nhận được số tiền anh gửi về rồi, thiếu một chút so với bốn mươi nghìn nhưng anh đừng bận tâm nhé. Em đã sang nói khéo với bác Hạnh khất tiền thuốc sang đầu tháng sau, còn áo len cho bé An em lấy cái áo len cũ của em tháo ra đan lại tạm cho con mặc đi học. Anh nhớ giữ ấm trên trạm, đừng cố sức quá."
      };
    }
    return {
      metGoal,
      saved,
      goal: familyGoal,
      note: metGoal
        ? "Hai bàn tay nứt nẻ vì lạnh, nhưng kịp nhét đủ bốn tờ mười nghìn vào chuyến xe sáng về quê."
        : "Lá thư xin lỗi vợ con viết dở đặt dưới đáy ngăn kéo — có những đứa trẻ ở Xóm Cảng đã sống, còn bé An mùa đông này đành mặc lại chiếc áo cũ."
    };
  }

  function resolveChapter1Ending(flags, money, options = {}) {
    let ending;
    if (flags.dam_warned && flags.foreman_exposed && flags.clinic_rescued) {
      ending = {
        id: "ending_d",
        tone: "good",
        title: "KẾT CỤC D: HY SINH THẦM LẶNG (TRUE ENDING)",
        summary:
          "Cả Khu Mỏ Cũ lẫn Trạm Xá Xóm Cảng đều vượt qua đêm bão 18/11/1998, và Cai Mỏ Hùng đã bị bắt giữ."
      };
    } else if (flags.dam_warned) {
      ending = {
        id: "ending_b",
        tone: "warn",
        title: "KẾT CỤC B: CÁI GIÁ CỦA ĐẬP NƯỚC (BUTTERFLY GUILT)",
        summary:
          "Đập Khu Mỏ Cũ được gia cố kịp thời, nhưng quỹ thuốc bị cắt khiến Xóm Cảng mất 4 bệnh nhi."
      };
    } else if (flags.foreman_exposed) {
      ending = {
        id: "ending_c",
        tone: "info",
        title: "KẾT CỤC C: CÔNG LÝ MUỘN MÀNG",
        summary:
          "02:15 rạng sáng 18/11, Cửa xả số 3 vẫn vỡ do không gia cố kịp. Tuy nhiên Cai Mỏ Hùng đã bị bắt giữ và khởi tố, giúp Kỹ sư Trần Minh được minh oan hoàn toàn."
      };
    } else {
      ending = {
        id: "ending_a",
        tone: "bad",
        title: "KẾT CỤC A: ĐẬP VỠ",
        summary:
          "02:15 rạng sáng 18/11/1998, đập vỡ cuốn trôi hạ lưu Đường Bình Minh. Kỹ sư Trần Minh bị thương nặng và chịu án oan 6 năm, còn Cai Hùng bỏ trốn từ tối hôm trước."
      };
    }

    const notes = [];
    if (typeof money === "number" && money < 0) {
      notes.push("Trạm bưu điện âm quỹ — bạn phải chịu lạnh cóng để đổi lấy lựa chọn của mình.");
    }
    if (typeof options.coldNights === "number" && options.coldNights > 0) {
      notes.push(`Bạn đã tắt lò than chịu rét ${options.coldNights} đêm để dồn tiền.`);
    }
    if (typeof options.familyFundSaved === "number") {
      const fam = resolveFamilyOutcome(options.familyFundSaved, options.familyGoal || 40);
      notes.push(
        fam.metGoal
          ? `Quỹ gửi về quê: Đủ ${fam.goal}.000đ cho bé An mua áo bông & thuốc ho.`
          : `Quỹ gửi về quê: Chỉ gửi được ${fam.saved}.000đ/${fam.goal}.000đ cho bé An.`
      );
    }
    ending.financeNote = notes.join(" ");
    return ending;
  }

  function resolveChapter2Ending(flags, money, options = {}) {
    let ending;
    if (flags.train04_warned && flags.khai_exposed && flags.xom_rung_supplied) {
      ending = {
        id: "ending_d",
        tone: "good",
        title: "KẾT CỤC D: NGÃ RẼ TRONG SƯƠNG MUỐI (TRUE ENDING)",
        summary:
          "Chuyến tàu đêm số 04 dừng an toàn, đội khảo sát Kỹ sư Nguyễn Lan Anh bình an, Hoàng Văn Khải bị khởi tố và cựu gác ghi Ông Ba Tín được minh oan. Lúc 05:25 rạng sáng 22/11, Trạm Gác Đèo Mây (⊕) đã mở ghi tách luồng đưa đoàn tàu tiếp tế số 06 vào thẳng Xóm Rừng cứu sống 18 cháu nhỏ nội trú."
      };
    } else if (flags.train04_warned) {
      ending = {
        id: "ending_b",
        tone: "warn",
        title: "KẾT CỤC B: CÁI GIÁ CỦA ĐƯỜNG RAY ĐƠN (BUTTERFLY GUILT)",
        summary: flags.khai_exposed
          ? "Chuyến tàu đêm số 04 và đội Kỹ sư Lan Anh an toàn, Hoàng Văn Khải đã bị bắt; nhưng chìa khóa mở ghi bị niêm phong chờ thẩm định 48 giờ tại Kho Tỉnh khiến đoàn tàu tiếp tế số 06 kẹt ngoài chân đèo — bé Mít và 3 cháu nhỏ Xóm Rừng không qua khỏi cơn rét 4°C."
          : "Chuyến tàu đêm số 04 và đội Kỹ sư Lan Anh an toàn, nhưng Hoàng Văn Khải bỏ trốn mang theo lệnh khóa ghi liên động khiến đoàn tàu tiếp tế số 06 kẹt 48 giờ ngoài chân đèo — bé Mít và 3 cháu nhỏ Xóm Rừng không qua khỏi cơn rét 4°C."
      };
    } else if (flags.khai_exposed) {
      ending = {
        id: "ending_c",
        tone: "info",
        title: "KẾT CỤC C: CÔNG LÝ DƯỚI LỚP ĐẤT SẠT",
        summary:
          "01:40 rạng sáng 22/11/1998, Chuyến tàu đêm số 04 vẫn lao vào Nhánh Tránh Cũ [H] gây sạt lở Vách Ta-luy Tây. Tuy nhiên Hoàng Văn Khải đã bị bắt quả tang từ 21:15 cùng chìa khóa lục giác và sổ gốc Toa 07, giúp Trần Hùng và cựu gác ghi Ông Ba Tín được minh oan hoàn toàn."
      };
    } else {
      ending = {
        id: "ending_a",
        tone: "bad",
        title: "KẾT CỤC A: VÙI LẤP DƯỚI CHÂN TA-LUY",
        summary:
          "01:40 rạng sáng 22/11/1998, Chuyến tàu đêm số 04 trượt vào Nhánh Tránh Cũ [H] kéo sập Vách Ta-luy Tây, vùi lấp đội khảo sát của Kỹ sư Lan Anh và xác Toa số 7. Lái tàu Trần Hùng chịu án oan 12 năm tù, còn Hoàng Văn Khải thoát tội."
      };
    }

    const notes = [];
    if (typeof money === "number" && money < 0) {
      notes.push("Trạm bưu điện âm quỹ — bạn phải chịu lạnh cóng để đổi lấy lựa chọn của mình.");
    }
    if (typeof options.coldNights === "number" && options.coldNights > 0) {
      notes.push(`Bạn đã tắt lò than chịu rét ${options.coldNights} đêm để dồn tiền.`);
    }
    if (typeof options.familyFundSaved === "number") {
      const fam = resolveFamilyOutcome(options.familyFundSaved, options.familyGoal || 40, "chapter_2");
      notes.push(
        fam.metGoal
          ? `Quỹ gửi về quê: Đủ ${fam.goal}.000đ cho chị Mai trả tiền thuốc & mua áo len cho bé An.`
          : `Quỹ gửi về quê: Chỉ gửi được ${fam.saved}.000đ/${fam.goal}.000đ cho chị Mai & bé An.`
      );
    }
    ending.financeNote = notes.join(" ");
    return ending;
  }

  function resolveChapterEnding(chapterId, flags, money, options = {}) {
    if (chapterId === "chapter_2") {
      return resolveChapter2Ending(flags, money, options);
    }
    return resolveChapter1Ending(flags, money, options);
  }

  function evaluateMapDeduction(deductions, action, points) {
    if (!Array.isArray(deductions) || !Array.isArray(points)) {
      return { matched: false, deduction: null };
    }
    if (action === "circle" && points.length === 1) {
      const target = points[0];
      const hit = deductions.find(
        (d) => d.action === "circle" && d.target === target
      );
      return hit ? { matched: true, deduction: hit } : { matched: false, deduction: null };
    }
    if (action === "connect" && points.length === 2 && points[0] !== points[1]) {
      const set = new Set(points);
      const hit = deductions.find(
        (d) =>
          d.action === "connect" &&
          Array.isArray(d.points) &&
          d.points.length === 2 &&
          set.has(d.points[0]) &&
          set.has(d.points[1])
      );
      return hit ? { matched: true, deduction: hit } : { matched: false, deduction: null };
    }
    return { matched: false, deduction: null };
  }

  function getMapDeductionHints(deductions, day) {
    if (!Array.isArray(deductions)) {
      return [];
    }
    const currentDay = Number.isFinite(Number(day)) ? Number(day) : 1;
    return deductions.map((d) => {
      const hintDay = d.hintDay ?? 1;
      const hasHint = typeof d.hint === "string" && d.hint.length > 0;
      const unlocked = hasHint && currentDay >= hintDay;
      return {
        id: d.id,
        action: d.action,
        unlocked,
        hint: unlocked ? d.hint : null,
        hintDay
      };
    });
  }

  const SAVE_VERSION = 1;
  const SAVE_FIELDS = [
    "chapterId",
    "day",
    "money",
    "flags",
    "drawer",
    "mapNotes",
    "clues",
    "solvedClusters",
    "mapDeductions",
    "mapDrawings",
    "totalSortedCount",
    "totalReroutePenalty",
    "revealedMicroClues",
    "coalLitTonight",
    "coldTonight",
    "coalNightsLit",
    "coldNightsCount",
    "familyFundSaved",
    "day1GuidedStep",
    "openedLetterIds"
  ];

  function createSaveSnapshot(state) {
    const snap = { version: SAVE_VERSION, savedAt: new Date().toISOString() };
    for (const f of SAVE_FIELDS) {
      snap[f] = state[f] === undefined ? null : JSON.parse(JSON.stringify(state[f]));
    }
    return snap;
  }

  function parseSaveSnapshot(raw, maxDay = 4) {
    try {
      const s = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (!s || s.version !== SAVE_VERSION) return null;
      if (!s.chapterId) s.chapterId = "chapter_1";
      if (!Number.isInteger(s.day) || s.day < 1 || s.day > maxDay) return null;
      if (typeof s.money !== "number" || !s.flags || typeof s.flags !== "object") return null;
      if (!Array.isArray(s.drawer) || !Array.isArray(s.clues)) return null;
      return s;
    } catch {
      return null;
    }
  }

  return {
    evaluateAppearIf,
    buildDaySack,
    getClueDisplayState,
    evaluatePinboardCluster,
    evaluateMapDeduction,
    getMapDeductionHints,
    calculateShiftLedger,
    resolveFamilyOutcome,
    resolveChapter1Ending,
    resolveChapter2Ending,
    resolveChapterEnding,
    SAVE_VERSION,
    SAVE_FIELDS,
    createSaveSnapshot,
    parseSaveSnapshot
  };
});
