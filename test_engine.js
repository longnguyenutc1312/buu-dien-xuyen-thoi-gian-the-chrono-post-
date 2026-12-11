const assert = require("assert");
const fs = require("fs");
const path = require("path");
const ChronoEngine = require("./engine.js");

const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "vertical_slice_khu_mo.json"), "utf8")
);

// 1. Day 1 & Day 2 sack counts
const d1 = ChronoEngine.buildDaySack(data, 1, { dam_warned: false, foreman_exposed: false, clinic_rescued: false });
const d2 = ChronoEngine.buildDaySack(data, 2, { dam_warned: false, foreman_exposed: false, clinic_rescued: false });
assert.strictEqual(d1.length, 8, "Day 1 should have 8 letters (5 open incl. family letter, 3 sealed)");
assert.strictEqual(d2.length, 9, "Day 2 should have 9 letters (6 open, 3 sealed)");
assert(d1.some((l) => l.id === "d1_family_letter_1"), "Day 1 must include family letter 1");
assert(!d2.some((l) => l.id === "d3_env_future_harbor_tragedy"), "Harbor 2004 tragedy letter must not appear on Day 2");

// 2. Day 3 branching: no intervention
const d3Default = ChronoEngine.buildDaySack(data, 3, { dam_warned: false, foreman_exposed: false, clinic_rescued: false });
const d3DefaultIds = d3Default.map((l) => l.id);
assert(d3DefaultIds.includes("d3_env_dam_collapsed"), "Dam collapses if not warned");
assert(d3DefaultIds.includes("d3_env_foreman_escaped"), "Foreman escapes if not exposed");
assert(d3DefaultIds.includes("d3_doc_road_flood_notice"), "Fixed road flood notice appears on Day 3");
assert(d3DefaultIds.includes("d3_post_batu_storm_rumor"), "Fixed Ba Tu storm rumor appears on Day 3");
assert(d3DefaultIds.includes("d3_doc_coal_warning"), "Fixed coal warning appears on Day 3");
assert(d3DefaultIds.includes("d3_doc_checkpoint_truck_log"), "Checkpoint truck log appears when foreman not exposed");
assert(!d3DefaultIds.includes("d3_env_butterfly_harbor_cut"), "No butterfly harbor cut if dam not warned");
assert(!d3DefaultIds.includes("d3_env_seized_funds_order"), "No secret order unless both flags true");

// 3. Day 3 branching: dam_warned + foreman_exposed -> unlocks hidden branch
const d3Both = ChronoEngine.buildDaySack(data, 3, { dam_warned: true, foreman_exposed: true, clinic_rescued: false });
const d3BothIds = d3Both.map((l) => l.id);
assert(d3BothIds.includes("d3_env_dam_saved"), "Dam saved if warned");
assert(d3BothIds.includes("d3_env_future_harbor_tragedy"), "Harbor 2004 tragedy appears on Day 3 when dam_warned=true");
assert.strictEqual(
  d3BothIds.indexOf("d3_env_future_harbor_tragedy"),
  d3BothIds.indexOf("d3_env_dam_saved") + 1,
  "Harbor 2004 tragedy must appear immediately after d3_env_dam_saved"
);
assert(d3BothIds.includes("d3_env_butterfly_harbor_cut"), "Butterfly guilt triggers in Xom Cang");
assert(d3BothIds.includes("d3_env_foreman_arrested"), "Foreman arrested if exposed");
assert(d3BothIds.includes("d3_env_past_secret_warehouse"), "Secret warehouse doc appears");
assert(d3BothIds.includes("d3_family_letter_2"), "Day 3 must include family letter 2");
assert(d3BothIds.includes("d3_env_seized_funds_order"), "Secret seized funds order appears");
assert(
  d3BothIds.indexOf("d3_family_letter_2") < d3BothIds.indexOf("d3_env_seized_funds_order"),
  "Family letter 2 must appear before the hidden 3rd reroute decision"
);

// 4. Day 4 branching: all 4 endings (4-piece dossier each)
const d4A = ChronoEngine.buildDaySack(data, 4, { dam_warned: false, foreman_exposed: false, clinic_rescued: false }).map((l) => l.id);
assert(d4A.includes("d4_env_ending_a") && d4A.includes("d4_letter_personal_a") && d4A.includes("d4_payroll_summary") && d4A.includes("d4_post_epilogue"));

const d4B = ChronoEngine.buildDaySack(data, 4, { dam_warned: true, foreman_exposed: false, clinic_rescued: false }).map((l) => l.id);
assert(d4B.includes("d4_env_ending_b") && d4B.includes("d4_letter_personal_b") && !d4B.includes("d4_env_ending_d"));

const d4C = ChronoEngine.buildDaySack(data, 4, { dam_warned: false, foreman_exposed: true, clinic_rescued: false }).map((l) => l.id);
assert(d4C.includes("d4_env_ending_c") && d4C.includes("d4_letter_personal_c"));

const d4D = ChronoEngine.buildDaySack(data, 4, { dam_warned: true, foreman_exposed: true, clinic_rescued: true }).map((l) => l.id);
assert(d4D.includes("d4_env_ending_d") && d4D.includes("d4_letter_personal_d") && !d4D.includes("d4_env_ending_b"));

// 5. Pinboard Rule of Three (including Cluster 3)
const wrongRes = ChronoEngine.evaluatePinboardCluster(data.pinboard.clusters, [
  "clue_past_cement_cut",
  "clue_present_harbor_meds",
  "clue_future_dam_collapse"
]);
assert.strictEqual(wrongRes.matched, false, "Mismatched trio must not solve");

const cluster1 = ChronoEngine.evaluatePinboardCluster(data.pinboard.clusters, [
  "clue_past_cement_cut",
  "clue_present_bribe",
  "clue_future_dam_collapse"
]);
assert.strictEqual(cluster1.matched, true);
assert.strictEqual(cluster1.cluster.id, "cluster_dam_conspiracy");

const cluster1Alt = ChronoEngine.evaluatePinboardCluster(data.pinboard.clusters, [
  "clue_past_cement_cut",
  "clue_present_bribe",
  "clue_future_minh_regret"
]);
assert.strictEqual(cluster1Alt.matched, true, "Cluster 1 should also accept Tran Minh 2004 regret letter");
assert.strictEqual(cluster1Alt.cluster.id, "cluster_dam_conspiracy");

const partialCluster1 = ChronoEngine.evaluatePinboardCluster(data.pinboard.clusters, [
  "clue_past_cement_cut",
  "clue_present_bribe",
  "clue_future_harbor_loss"
]);
assert.strictEqual(partialCluster1.matched, false);
assert(partialCluster1.partialMatch && partialCluster1.partialMatch.mismatchedEra === "future", "Partial match must flag mismatchedEra=future");

const cluster3 = ChronoEngine.evaluatePinboardCluster(data.pinboard.clusters, [
  "clue_past_secret_warehouse",
  "clue_present_seized_safe",
  "clue_future_lan_thanks"
]);
assert.strictEqual(cluster3.matched, true);
assert.strictEqual(cluster3.cluster.id, "cluster_seized_funds");

// 6. Timeline Overwrite on Pinboard
const damClue = data.pinboard.clues.find((c) => c.id === "clue_future_dam_collapse");
assert.strictEqual(ChronoEngine.getClueDisplayState(damClue, { dam_warned: false }).isInvalidated, false);
const overwritten = ChronoEngine.getClueDisplayState(damClue, { dam_warned: true });
assert.strictEqual(overwritten.isInvalidated, true);
assert(overwritten.displaySummary.includes("[ĐÃ THAY ĐỔI]"));

// 7. resolveChapter1Ending
assert.strictEqual(ChronoEngine.resolveChapter1Ending({ dam_warned: false, foreman_exposed: false, clinic_rescued: false }, 20).id, "ending_a");
assert.strictEqual(ChronoEngine.resolveChapter1Ending({ dam_warned: true, foreman_exposed: false, clinic_rescued: false }, 10).id, "ending_b");
assert.strictEqual(ChronoEngine.resolveChapter1Ending({ dam_warned: false, foreman_exposed: true, clinic_rescued: false }, 10).id, "ending_c");
const endD = ChronoEngine.resolveChapter1Ending({ dam_warned: true, foreman_exposed: true, clinic_rescued: true }, -10);
assert.strictEqual(endD.id, "ending_d");
assert(endD.financeNote.length > 0, "Negative money should include finance note");

// 8. Map Red-Pencil Deductions (4 Spatial Deception traps)
const mapDeds = data.map.deductions;
assert.strictEqual(ChronoEngine.evaluateMapDeduction(mapDeds, "connect", ["cua_xa_3", "buu_dien"]).deduction.id, "trap_1_shore_lie");
assert.strictEqual(ChronoEngine.evaluateMapDeduction(mapDeds, "connect", ["buu_dien", "cua_xa_3"]).deduction.id, "trap_1_shore_lie");
assert.strictEqual(ChronoEngine.evaluateMapDeduction(mapDeds, "circle", ["kho_bai_4"]).deduction.id, "trap_2_warehouse_1992");
assert.strictEqual(ChronoEngine.evaluateMapDeduction(mapDeds, "circle", ["nga_ba_tinh_ly"]).deduction.id, "trap_3_escape_highway");
assert.strictEqual(ChronoEngine.evaluateMapDeduction(mapDeds, "connect", ["nga_ba_tinh_ly", "xom_cang"]).deduction.id, "trap_4_high_road_meds");
assert.strictEqual(ChronoEngine.evaluateMapDeduction(mapDeds, "connect", ["khu_mo_cu", "xom_cang"]).matched, false);

// 9. Shift Ledger & Family Economy (4 nights * 35k = 140k)
const warmShift = ChronoEngine.calculateShiftLedger({ shiftPay: 35, coalLitTonight: true, coalCost: 20, reroutePenalty: 0 });
assert.strictEqual(warmShift.net, 15);
const coldShift = ChronoEngine.calculateShiftLedger({ shiftPay: 35, coalLitTonight: false, coalCost: 20, reroutePenalty: 15 });
assert.strictEqual(coldShift.net, 20);
assert.strictEqual(coldShift.coalSpent, 0);

// 3 reroutes (-45k) + 2 warm nights (-40k) + 2 cold nights (0k) = 140 - 45 - 40 = 55k -> >= 40k for Be An
const trueEndBalance = 140 - 45 - 40;
assert(trueEndBalance >= 40, "Turning off coal 2 nights allows full 40k family fund even with 3 reroutes");
assert.strictEqual(ChronoEngine.resolveFamilyOutcome(40, 40).metGoal, true);
assert.strictEqual(ChronoEngine.resolveFamilyOutcome(15, 40).metGoal, false);

// 10. Micro-clues on Chapter 1 letters
const getLetter = (id) => data.letters.find((l) => l.id === id);
assert(getLetter("d1_post_foreman_greeting").microClues.some((m) => m.revealedText.includes("08:15")));
assert(getLetter("d2_post_foreman_moving_slip").microClues.some((m) => m.revealedText.includes("Ngã Ba Tỉnh Lỵ")));
assert(getLetter("d2_doc_trong_sick_leave").microClues.some((m) => m.revealedText.includes("14/11/1998")));
assert(getLetter("d1_env_past_cement_1992").microClues.some((m) => m.revealedText.includes("sổ cái")));

// 11. Save Snapshot serialization & validation
assert(ChronoEngine.SAVE_FIELDS.includes("familyFundSaved"), "SAVE_FIELDS must include familyFundSaved");
const mockState = {
  day: 3,
  money: 15,
  flags: { dam_warned: true, foreman_exposed: false, clinic_rescued: false },
  drawer: [{ id: "x" }],
  mapNotes: ["n1"],
  clues: ["a"],
  solvedClusters: [],
  mapDeductions: [],
  mapDrawings: [],
  totalSortedCount: 10,
  totalReroutePenalty: 15,
  revealedMicroClues: {},
  coalLitTonight: false,
  coldTonight: true,
  coalNightsLit: 1,
  coldNightsCount: 1,
  familyFundSaved: 15
};
const snap = ChronoEngine.createSaveSnapshot(mockState);
const parsedSnap = ChronoEngine.parseSaveSnapshot(JSON.stringify(snap));
assert(parsedSnap !== null && parsedSnap.day === 3 && parsedSnap.money === 15, "Valid snapshot must round-trip");
assert.strictEqual(ChronoEngine.parseSaveSnapshot("{bad"), null, "Corrupt JSON must return null");
assert.strictEqual(ChronoEngine.parseSaveSnapshot({ ...snap, version: 99 }), null, "Wrong version must return null");
assert.strictEqual(ChronoEngine.parseSaveSnapshot({ ...snap, day: 9 }), null, "Out-of-range day must return null");
assert.strictEqual(ChronoEngine.parseSaveSnapshot(null), null, "Null must return null");
assert.strictEqual(parsedSnap.chapterId, "chapter_1", "Legacy snapshot without chapterId defaults to chapter_1");

// 12. Chapter 2 (Ga Xep Deo May) Day 1, Day 2 & Day 3 tests
const ch2Data = JSON.parse(fs.readFileSync(path.join(__dirname, "data/chapter2_deo_may.json"), "utf8"));
assert.strictEqual(ch2Data.campaign.totalDays, 4, "Chapter 2 campaign.totalDays must be 4");
const ch2Flags = { train04_warned: false, khai_exposed: false, xom_rung_supplied: false };
const ch2Day1 = ChronoEngine.buildDaySack(ch2Data, 1, ch2Flags);
assert.strictEqual(ch2Day1.length, 11, "Chapter 2 Day 1 must load 11 items (7 open/side + 3 sealed + ticket intro)");

const ch2Day2 = ChronoEngine.buildDaySack(ch2Data, 2, ch2Flags);
assert.strictEqual(ch2Day2.length, 11, "Chapter 2 Day 2 must load 11 items (7 open/side + 3 sealed + family mail)");

const ch2Day3Both = ChronoEngine.buildDaySack(ch2Data, 3, { ...ch2Flags, train04_warned: true, khai_exposed: true });
assert.strictEqual(ch2Day3Both.length, 9, "Chapter 2 Day 3 (both flags true) must load 9 items");
assert(
  ["c2_d3_thankyou_lan_anh_1998", "c2_d3_ripple_xom_rung_2003", "c2_d3_sos_xom_rung_1998", "c2_d3_inspector_arrest_khai", "c2_d3_env_independent_switch_order"].every(
    (id) => ch2Day3Both.some((l) => l.id === id)
  ),
  "Chapter 2 Day 3 (both flags true) must include branch A1, B1, and hidden switch order"
);
assert.strictEqual(
  ch2Day3Both.filter((l) => l.itemType === "envelope").length,
  2,
  "Chapter 2 Day 3 (both flags true) must have exactly 2 envelopes (2 steam limit)"
);
assert(
  !ch2Day3Both.some((l) => l.id === "c2_d3_red_alert_deomay_1998" || l.id === "c2_d3_guard_log_escape"),
  "Chapter 2 Day 3 (both flags true) must exclude red alert and escape log"
);

const ch2Day3None = ChronoEngine.buildDaySack(ch2Data, 3, ch2Flags);
assert.strictEqual(ch2Day3None.length, 6, "Chapter 2 Day 3 (both flags false) must load 6 items");
assert(
  ch2Day3None.some((l) => l.id === "c2_d3_red_alert_deomay_1998") &&
    ch2Day3None.some((l) => l.id === "c2_d3_guard_log_escape") &&
    !ch2Day3None.some((l) => l.id === "c2_d3_env_independent_switch_order"),
  "Chapter 2 Day 3 (both flags false) must include red alert & escape log and exclude hidden switch order"
);

const ch2Day3WarnOnly = ChronoEngine.buildDaySack(ch2Data, 3, { ...ch2Flags, train04_warned: true });
assert.strictEqual(ch2Day3WarnOnly.length, 8, "Chapter 2 Day 3 (train04_warned only) must load 8 items");
assert(!ch2Day3WarnOnly.some((l) => l.id === "c2_d3_env_independent_switch_order"), "Hidden switch order requires khai_exposed");

const ch2Day3KhaiOnly = ChronoEngine.buildDaySack(ch2Data, 3, { ...ch2Flags, khai_exposed: true });
assert.strictEqual(ch2Day3KhaiOnly.length, 6, "Chapter 2 Day 3 (khai_exposed only) must load 6 items");
assert(!ch2Day3KhaiOnly.some((l) => l.id === "c2_d3_env_independent_switch_order"), "Hidden switch order requires train04_warned");

const ch2MapDed = ChronoEngine.evaluateMapDeduction(ch2Data.map.deductions, "connect", ["ga_da_trang", "ga_deo_may"]);
assert(ch2MapDed.matched && ch2MapDed.deduction.id === "c2_ded_clock_12min", "Chapter 2 map deduction 12-min trap must match");

const ch2MapDed2 = ChronoEngine.evaluateMapDeduction(ch2Data.map.deductions, "connect", ["ga_deo_may", "tram_gac_deo_may"]);
assert(ch2MapDed2.matched && ch2MapDed2.deduction.id === "c2_ded_alibi_road", "Chapter 2 Day 2 map deduction alibi road must match");

const ch2MapDed3 = ChronoEngine.evaluateMapDeduction(ch2Data.map.deductions, "circle", ["nhanh_tranh_cu"]);
assert(ch2MapDed3.matched && ch2MapDed3.deduction.id === "c2_ded_taluy_car7", "Chapter 2 Day 2 map deduction Vach Ta-luy Tay must match");

const ch2MapDed4 = ChronoEngine.evaluateMapDeduction(ch2Data.map.deductions, "connect", ["tram_gac_deo_may", "xom_rung"]);
assert(ch2MapDed4.matched && ch2MapDed4.deduction.id === "c2_ded_xom_rung_branch", "Chapter 2 Day 3 map deduction Xom Rung branch must match");

const ch2PartialPin = ChronoEngine.evaluatePinboardCluster(ch2Data.pinboard.clusters, ["c2_clue_car7_1989", "c2_clue_crash_2003"]);
assert.strictEqual(ch2PartialPin.matched, false, "Chapter 2 Pinboard must NOT match with only 2 clues");

const ch2Cluster1 = ChronoEngine.evaluatePinboardCluster(ch2Data.pinboard.clusters, [
  "c2_clue_clock_0128",
  "c2_clue_clock_1998_d2",
  "c2_clue_warning_2003"
]);
assert(ch2Cluster1.matched && ch2Cluster1.cluster.id === "c2_cluster_12min", "Chapter 2 Cluster 1 (12 min) must solve on Day 2");

const ch2Cluster2Alt = ChronoEngine.evaluatePinboardCluster(ch2Data.pinboard.clusters, [
  "c2_clue_car7_1989",
  "c2_clue_drill_12m_1998",
  "c2_clue_crash_2003"
]);
assert(ch2Cluster2Alt.matched && ch2Cluster2Alt.cluster.id === "c2_cluster_car7", "Chapter 2 Cluster 2 (Car 7) must solve via drill_12m_1998 without Envelope C");

// 13. Map deduction hints (getMapDeductionHints)
const ch1HintsDay1 = ChronoEngine.getMapDeductionHints(data.map.deductions, 1);
assert.strictEqual(ch1HintsDay1.length, 4, "Chapter 1 must return 4 map deduction hints");
assert.strictEqual(ch1HintsDay1[0].unlocked, true, "C1 Day 1 Trap 1 must be unlocked");
assert(typeof ch1HintsDay1[0].hint === "string" && ch1HintsDay1[0].hint.length > 0, "C1 Day 1 Trap 1 must have non-empty hint");
assert.strictEqual(ch1HintsDay1[1].unlocked, true, "C1 Day 1 Trap 2 must be unlocked");
assert.strictEqual(ch1HintsDay1[2].unlocked, false, "C1 Day 1 Trap 3 (hintDay 2) must be locked");
assert.strictEqual(ch1HintsDay1[2].hint, null, "Locked hint must be null");
assert.strictEqual(ch1HintsDay1[3].unlocked, false, "C1 Day 1 Trap 4 (hintDay 3) must be locked");
assert.strictEqual(ch1HintsDay1[3].hint, null, "Locked hint must be null");

const ch1HintsDay3 = ChronoEngine.getMapDeductionHints(data.map.deductions, 3);
assert(ch1HintsDay3.every((h) => h.unlocked && typeof h.hint === "string"), "C1 Day 3 must unlock all 4 map hints");

const ch2HintsDay1 = ChronoEngine.getMapDeductionHints(ch2Data.map.deductions, 1);
assert.strictEqual(ch2HintsDay1[0].unlocked, true, "C2 Day 1 Trap 1 must be unlocked");
assert.strictEqual(ch2HintsDay1[1].unlocked, false, "C2 Day 1 Trap 2 must be locked");
assert.strictEqual(ch2HintsDay1[2].unlocked, false, "C2 Day 1 Trap 3 must be locked");

const ch2HintsDay2 = ChronoEngine.getMapDeductionHints(ch2Data.map.deductions, 2);
assert.strictEqual(ch2HintsDay2.length, 4, "C2 must return 4 map deduction hints");
assert(ch2HintsDay2.slice(0, 3).every((h) => h.unlocked && typeof h.hint === "string"), "C2 Day 2 must unlock first 3 map hints");
assert.strictEqual(ch2HintsDay2[3].unlocked, false, "C2 Day 2 Trap 4 (hintDay 3) must be locked");

const ch2HintsDay3 = ChronoEngine.getMapDeductionHints(ch2Data.map.deductions, 3);
assert(ch2HintsDay3.every((h) => h.unlocked && typeof h.hint === "string"), "C2 Day 3 must unlock all 4 map hints");

const noHintTest = ChronoEngine.getMapDeductionHints([{ id: "no_hint", action: "circle" }], 5);
assert.strictEqual(noHintTest[0].unlocked, false, "Deduction without hint must remain locked");
assert.strictEqual(noHintTest[0].hint, null, "Deduction without hint must return null hint");

const ch2Cluster2Seal = ChronoEngine.evaluatePinboardCluster(ch2Data.pinboard.clusters, [
  "c2_clue_car7_1989",
  "c2_clue_seal_1998",
  "c2_clue_crash_2003"
]);
assert(ch2Cluster2Seal.matched && ch2Cluster2Seal.cluster.id === "c2_cluster_car7", "Chapter 2 Cluster 2 (Car 7) must also solve via seal_1998");

const ch2Cluster3 = ChronoEngine.evaluatePinboardCluster(ch2Data.pinboard.clusters, [
  "c2_clue_inspector_1989",
  "c2_clue_xom_rung_supply",
  "c2_clue_xom_rung_2003_d3"
]);
assert(ch2Cluster3.matched && ch2Cluster3.cluster.id === "c2_cluster_xom_rung", "Chapter 2 Cluster 3 (Xom Rung) must solve on Day 3");

const ch2Cluster3Alt = ChronoEngine.evaluatePinboardCluster(ch2Data.pinboard.clusters, [
  "c2_clue_inspector_1989",
  "c2_clue_xom_rung_thao_1998",
  "c2_clue_xom_rung_2003_d3"
]);
assert(ch2Cluster3Alt.matched && ch2Cluster3Alt.cluster.id === "c2_cluster_xom_rung", "Chapter 2 Cluster 3 must also solve via Co Thao letter clue");

const ch2CrashClue = ch2Data.pinboard.clues.find((c) => c.id === "c2_clue_crash_2003");
const ch2XomRungClue = ch2Data.pinboard.clues.find((c) => c.id === "c2_clue_xom_rung_2003_d3");
assert(
  ChronoEngine.getClueDisplayState(ch2CrashClue, { ...ch2Flags, train04_warned: true }).isInvalidated === true,
  "c2_clue_crash_2003 must be invalidated when train04_warned is true"
);
assert(
  ChronoEngine.getClueDisplayState(ch2XomRungClue, { ...ch2Flags, xom_rung_supplied: true }).isInvalidated === true,
  "c2_clue_xom_rung_2003_d3 must be invalidated when xom_rung_supplied is true"
);

const ch2D4A = ChronoEngine.buildDaySack(ch2Data, 4, ch2Flags);
assert.strictEqual(ch2D4A.length, 5, "Chapter 2 Day 4 Ending A must load 5 items");
assert(
  ["c2_d4_env_ending_a", "c2_d4_letter_personal_a", "c2_d4_payroll_summary", "c2_d4_family_epilogue", "c2_d4_post_epilogue"].every(
    (id) => ch2D4A.some((l) => l.id === id)
  ),
  "Chapter 2 Day 4 Ending A must load all expected pieces"
);

const ch2D4BEscape = ChronoEngine.buildDaySack(ch2Data, 4, { ...ch2Flags, train04_warned: true });
assert.strictEqual(ch2D4BEscape.length, 5, "Chapter 2 Day 4 Ending B (escape) must load 5 items");
assert(
  ch2D4BEscape.some((l) => l.id === "c2_d4_env_ending_b_escape") && ch2D4BEscape.some((l) => l.id === "c2_d4_letter_personal_b"),
  "Chapter 2 Day 4 Ending B (escape) must include escape report and Co Thao letter"
);

const ch2D4BSealed = ChronoEngine.buildDaySack(ch2Data, 4, { ...ch2Flags, train04_warned: true, khai_exposed: true });
assert.strictEqual(ch2D4BSealed.length, 5, "Chapter 2 Day 4 Ending B (sealed) must load 5 items");
assert(
  ch2D4BSealed.some((l) => l.id === "c2_d4_env_ending_b_sealed") && ch2D4BSealed.some((l) => l.id === "c2_d4_letter_personal_b"),
  "Chapter 2 Day 4 Ending B (sealed) must include sealed report and Co Thao letter"
);

const ch2D4C = ChronoEngine.buildDaySack(ch2Data, 4, { ...ch2Flags, khai_exposed: true });
assert.strictEqual(ch2D4C.length, 5, "Chapter 2 Day 4 Ending C must load 5 items");
assert(
  ch2D4C.some((l) => l.id === "c2_d4_env_ending_c") && ch2D4C.some((l) => l.id === "c2_d4_letter_personal_c"),
  "Chapter 2 Day 4 Ending C must include arrest report and Ong Ba Tin exoneration"
);

const ch2D4D = ChronoEngine.buildDaySack(ch2Data, 4, { train04_warned: true, khai_exposed: true, xom_rung_supplied: true });
assert.strictEqual(ch2D4D.length, 5, "Chapter 2 Day 4 Ending D must load 5 items");
assert(
  ["c2_d4_env_ending_d", "c2_d4_letter_personal_d", "c2_d4_payroll_summary", "c2_d4_family_epilogue", "c2_d4_post_epilogue"].every(
    (id) => ch2D4D.some((l) => l.id === id)
  ),
  "Chapter 2 Day 4 Ending D must load True Ending dossier"
);
assert(
  ch2Data.letters.filter((l) => l.day === 4 && l.itemType === "envelope").every((l) => l.freeOpen === true),
  "All Chapter 2 Day 4 envelopes must have freeOpen: true"
);

const ch2EndA = ChronoEngine.resolveChapterEnding("chapter_2", ch2Flags, 50, { coldNights: 1, familyFundSaved: 40, familyGoal: 40 });
assert.strictEqual(ch2EndA.id, "ending_a");
assert.strictEqual(ch2EndA.tone, "bad");

const ch2EndBEscape = ChronoEngine.resolveChapterEnding("chapter_2", { ...ch2Flags, train04_warned: true }, 35, { coldNights: 2, familyFundSaved: 35, familyGoal: 40 });
assert.strictEqual(ch2EndBEscape.id, "ending_b");
assert.strictEqual(ch2EndBEscape.tone, "warn");
assert(ch2EndBEscape.summary.includes("bỏ trốn"), "Ending B without khai_exposed must mention Khai escaping");

const ch2EndBSealed = ChronoEngine.resolveChapterEnding("chapter_2", { ...ch2Flags, train04_warned: true, khai_exposed: true }, 25, { coldNights: 2, familyFundSaved: 25, familyGoal: 40 });
assert.strictEqual(ch2EndBSealed.id, "ending_b");
assert.strictEqual(ch2EndBSealed.tone, "warn");
assert(ch2EndBSealed.summary.includes("niêm phong"), "Ending B with khai_exposed must mention 48h Kho Tinh seal");

const ch2EndC = ChronoEngine.resolveChapterEnding("chapter_2", { ...ch2Flags, khai_exposed: true }, 40, { coldNights: 2, familyFundSaved: 40, familyGoal: 40 });
assert.strictEqual(ch2EndC.id, "ending_c");
assert.strictEqual(ch2EndC.tone, "info");

const ch2EndD = ChronoEngine.resolveChapterEnding("chapter_2", { train04_warned: true, khai_exposed: true, xom_rung_supplied: true }, 55, { coldNights: 2, familyFundSaved: 40, familyGoal: 40 });
assert.strictEqual(ch2EndD.id, "ending_d");
assert.strictEqual(ch2EndD.tone, "good");
assert(ch2EndD.financeNote.includes("áo len cho bé An"), "Chapter 2 Ending D financeNote must include family outcome");

const ch2FamMet = ChronoEngine.resolveFamilyOutcome(40, 40, "chapter_2");
assert.strictEqual(ch2FamMet.metGoal, true);
assert(ch2FamMet.note.includes("nguệch ngoạc"), "Chapter 2 family outcome metGoal must mention shaky signature");
const ch2FamMiss = ChronoEngine.resolveFamilyOutcome(25, 40, "chapter_2");
assert.strictEqual(ch2FamMiss.metGoal, false);
assert(ch2FamMiss.note.includes("tháo ra đan lại"), "Chapter 2 family outcome missed goal must mention re-knitting old sweater");

const ch2Snap = ChronoEngine.createSaveSnapshot({ ...mockState, chapterId: "chapter_2", day: 4, day1GuidedStep: 4, openedLetterIds: ["c2_d1_ticket_intro"] });
const ch2Parsed = ChronoEngine.parseSaveSnapshot(JSON.stringify(ch2Snap), 4);
assert(ch2Parsed && ch2Parsed.chapterId === "chapter_2" && ch2Parsed.day === 4, "Chapter 2 Day 4 snapshot must preserve chapterId and day");
assert.strictEqual(ch2Parsed.day1GuidedStep, 4, "Snapshot must preserve day1GuidedStep");
assert.deepStrictEqual(ch2Parsed.openedLetterIds, ["c2_d1_ticket_intro"], "Snapshot must preserve openedLetterIds");
assert(ChronoEngine.SAVE_FIELDS.includes("day1GuidedStep") && ChronoEngine.SAVE_FIELDS.includes("openedLetterIds"), "SAVE_FIELDS must include day1GuidedStep & openedLetterIds");

// 14. Day 1 Guided 4-Mail Order & Map Evidence Refs (UX Redesign 2026-12-11)
assert.deepStrictEqual(
  d1.slice(0, 4).map((l) => l.id),
  ["d1_env_dam_report_2004", "d1_family_letter_1", "d1_post_foreman_greeting", "d1_env_past_cement_1992"],
  "Chapter 1 Day 1 first 4 letters must follow the guided onboarding sequence"
);
assert.deepStrictEqual(
  ch2Day1.slice(0, 4).map((l) => l.id),
  ["c2_d1_ticket_intro", "c2_d1_family_mai", "c2_d1_postcard_passenger_1989", "c2_d1_env_manifest_1989"],
  "Chapter 2 Day 1 first 4 letters must follow the guided onboarding sequence"
);
assert(data.map.deductions.every((d) => Array.isArray(d.evidenceRefs) && d.evidenceRefs.length > 0), "All Chapter 1 map deductions must include evidenceRefs");
assert(ch2Data.map.deductions.every((d) => Array.isArray(d.evidenceRefs) && d.evidenceRefs.length > 0), "All Chapter 2 map deductions must include evidenceRefs");

const targetPartial = ChronoEngine.evaluatePinboardCluster(
  data.pinboard.clusters,
  ["clue_past_cement_cut", "clue_present_bribe", "clue_future_harbor_loss"],
  "cluster_dam_conspiracy"
);
assert(
  targetPartial.partialMatch &&
    targetPartial.partialMatch.cluster.id === "cluster_dam_conspiracy" &&
    targetPartial.partialMatch.mismatchedEra === "future" &&
    Array.isArray(targetPartial.partialMatch.matchedEras) &&
    targetPartial.partialMatch.matchedEras.length === 2,
  "evaluatePinboardCluster with targetClusterId must return partialMatch with matchedEras"
);

console.log("ALL CHAPTER 1 & CHAPTER 2 ENGINE TESTS PASSED!");
