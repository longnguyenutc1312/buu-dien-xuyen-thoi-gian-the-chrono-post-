// Zero-dependency JSON Schema & Cross-Reference Validator for The Chrono Post
const fs = require("fs");
const path = require("path");

function checkType(value, expectedType) {
  if (expectedType === "array") return Array.isArray(value);
  if (expectedType === "object") return value !== null && typeof value === "object" && !Array.isArray(value);
  if (expectedType === "integer") return typeof value === "number" && Number.isInteger(value);
  if (expectedType === "number") return typeof value === "number" && Number.isFinite(value);
  return typeof value === expectedType;
}

function validateAgainstSchema(value, schema, currentPath = "$", errors = []) {
  if (!schema || typeof schema !== "object") return errors;

  if (schema.type && !checkType(value, schema.type)) {
    errors.push(`${currentPath}: expected type '${schema.type}', got '${Array.isArray(value) ? "array" : value === null ? "null" : typeof value}'`);
    return errors;
  }

  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${currentPath}: value '${value}' not in enum [${schema.enum.join(", ")}]`);
  }

  if (typeof value === "string" && schema.pattern) {
    const re = new RegExp(schema.pattern);
    if (!re.test(value)) {
      errors.push(`${currentPath}: string '${value}' does not match pattern '${schema.pattern}'`);
    }
  }

  if (typeof value === "number" && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(`${currentPath}: number ${value} is less than minimum ${schema.minimum}`);
  }

  if (Array.isArray(value) && schema.items) {
    for (let i = 0; i < value.length; i++) {
      validateAgainstSchema(value[i], schema.items, `${currentPath}[${i}]`, errors);
    }
  }

  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(value, reqKey)) {
          errors.push(`${currentPath}: missing required property '${reqKey}'`);
        }
      }
    }

    const props = schema.properties || {};
    for (const [k, v] of Object.entries(value)) {
      if (Object.prototype.hasOwnProperty.call(props, k)) {
        validateAgainstSchema(v, props[k], `${currentPath}.${k}`, errors);
      } else if (schema.additionalProperties === false) {
        errors.push(`${currentPath}: unexpected additional property '${k}'`);
      } else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
        validateAgainstSchema(v, schema.additionalProperties, `${currentPath}.${k}`, errors);
      }
    }
  }

  return errors;
}

function loadJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, relPath), "utf8"));
}

function run() {
  const errors = [];
  const data = loadJson("data/vertical_slice_khu_mo.json");
  const townStateSchema = loadJson("schemas/town-state.schema.json");
  const letterSchema = loadJson("schemas/letter.schema.json");
  const pinboardSchema = loadJson("schemas/pinboard.schema.json");
  const mapSchema = loadJson("schemas/map.schema.json");

  // 1. Schema validation
  validateAgainstSchema(data.campaign, townStateSchema, "$.campaign", errors);
  if (!Array.isArray(data.letters)) {
    errors.push("$.letters: must be an array");
  } else {
    data.letters.forEach((letter, idx) => {
      validateAgainstSchema(letter, letterSchema, `$.letters[${idx}](${letter.id || "?"})`, errors);
    });
  }
  validateAgainstSchema(data.pinboard, pinboardSchema, "$.pinboard", errors);
  validateAgainstSchema(data.map, mapSchema, "$.map", errors);

  // 2. Cross-reference & uniqueness checks
  const townIds = new Set((data.campaign?.towns || []).map((t) => t.id));
  const flagIds = new Set(Object.keys(data.campaign?.flags || {}));

  const letterIds = new Set();
  for (const l of data.letters || []) {
    if (letterIds.has(l.id)) errors.push(`Duplicate letter id: ${l.id}`);
    letterIds.add(l.id);

    if (!townIds.has(l.townId)) {
      errors.push(`Letter '${l.id}' references unknown townId '${l.townId}'`);
    }
    if (l.appearIf) {
      for (const f of l.appearIf.allFlagsTrue || []) {
        if (!flagIds.has(f)) errors.push(`Letter '${l.id}' appearIf.allFlagsTrue references unknown flag '${f}'`);
      }
      for (const f of l.appearIf.allFlagsFalse || []) {
        if (!flagIds.has(f)) errors.push(`Letter '${l.id}' appearIf.allFlagsFalse references unknown flag '${f}'`);
      }
    }
    for (const r of l.rerouteOptions || []) {
      if (!flagIds.has(r.setsFlag)) {
        errors.push(`Letter '${l.id}' reroute '${r.targetCharacterId}' references unknown flag '${r.setsFlag}'`);
      }
    }
  }

  for (const [fKey, fVal] of Object.entries(data.campaign?.flags || {})) {
    if (!townIds.has(fVal.townId)) {
      errors.push(`Flag '${fKey}' references unknown townId '${fVal.townId}'`);
    }
  }

  const clueIds = new Set();
  for (const c of data.pinboard?.clues || []) {
    if (clueIds.has(c.id)) errors.push(`Duplicate clue id: ${c.id}`);
    clueIds.add(c.id);

    if (!letterIds.has(c.sourceLetterId)) {
      errors.push(`Clue '${c.id}' references unknown sourceLetterId '${c.sourceLetterId}'`);
    }
    if (c.invalidatedByFlag && !flagIds.has(c.invalidatedByFlag)) {
      errors.push(`Clue '${c.id}' references unknown invalidatedByFlag '${c.invalidatedByFlag}'`);
    }
  }

  for (const l of data.letters || []) {
    const hc = l.body?.hiddenClueId;
    if (hc && !clueIds.has(hc)) {
      errors.push(`Letter '${l.id}' body.hiddenClueId '${hc}' not found in pinboard.clues`);
    }
  }

  const clusterIds = new Set();
  for (const cl of data.pinboard?.clusters || []) {
    if (clusterIds.has(cl.id)) errors.push(`Duplicate cluster id: ${cl.id}`);
    clusterIds.add(cl.id);

    if (!townIds.has(cl.townId)) {
      errors.push(`Cluster '${cl.id}' references unknown townId '${cl.townId}'`);
    }
    for (const field of ["pastClueId", "presentClueId", "futureClueId"]) {
      if (!clueIds.has(cl[field])) {
        errors.push(`Cluster '${cl.id}' ${field} '${cl[field]}' not found in pinboard.clues`);
      }
    }
  }

  const hotspotIds = new Set();
  for (const h of data.map?.hotspots || []) {
    if (hotspotIds.has(h.id)) errors.push(`Duplicate map hotspot id: ${h.id}`);
    hotspotIds.add(h.id);
  }

  const deductionIds = new Set();
  for (const d of data.map?.deductions || []) {
    if (deductionIds.has(d.id)) errors.push(`Duplicate map deduction id: ${d.id}`);
    deductionIds.add(d.id);

    for (const pt of d.points || []) {
      if (!hotspotIds.has(pt)) {
        errors.push(`Map deduction '${d.id}' points references unknown hotspot '${pt}'`);
      }
    }
    if (d.target && !hotspotIds.has(d.target)) {
      errors.push(`Map deduction '${d.id}' target references unknown hotspot '${d.target}'`);
    }
  }

  if (errors.length > 0) {
    console.error(`VALIDATION FAILED (${errors.length} errors):`);
    for (const e of errors) console.error(" -", e);
    process.exit(1);
  }

  console.log("ALL SCHEMA & INTEGRITY CHECKS PASSED!");
}

run();
