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

  function evaluatePinboardCluster(clusters, selectedIds) {
    if (!Array.isArray(selectedIds) || selectedIds.length !== 3) {
      return { matched: false, cluster: null };
    }
    const set = new Set(selectedIds);
    if (set.size !== 3) return { matched: false, cluster: null };

    for (const c of clusters) {
      if (set.has(c.pastClueId) && set.has(c.presentClueId) && set.has(c.futureClueId)) {
        return { matched: true, cluster: c };
      }
    }
    return { matched: false, cluster: null };
  }

  function resolveChapter1Ending(flags, money) {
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

    if (typeof money === "number" && money < 0) {
      ending.financeNote =
        "Trạm bưu điện âm quỹ — bạn phải chịu lạnh cóng để đổi lấy lựa chọn của mình.";
    } else {
      ending.financeNote = "";
    }
    return ending;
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

  return {
    evaluateAppearIf,
    buildDaySack,
    getClueDisplayState,
    evaluatePinboardCluster,
    evaluateMapDeduction,
    resolveChapter1Ending
  };
});
