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
assert.strictEqual(d1.length, 7, "Day 1 should have 7 letters (4 open, 3 sealed)");
assert.strictEqual(d2.length, 9, "Day 2 should have 9 letters (6 open, 3 sealed)");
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
assert(d3BothIds.includes("d3_env_seized_funds_order"), "Secret seized funds order appears");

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

console.log("ALL CHAPTER 1 ENGINE TESTS PASSED!");
