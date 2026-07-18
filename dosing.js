// Argesun (Injectable Artesunate) — WHO Dosing Logic
// 2.4 mg/kg for patients > 20 kg, 3 mg/kg for patients <= 20 kg
// Vial strengths: 30mg, 60mg, 120mg

const VIALS = [
  { strength: 120, label: "120mg" },
  { strength: 60, label: "60mg" },
  { strength: 30, label: "30mg" },
];

/**
 * Calculate the Argesun dose and optimal vial combination for a given weight.
 * @param {number} weightKg
 * @returns {object} result with dose, mgPerKg, and vial breakdown
 */
function calculateDose(weightKg) {
  if (typeof weightKg !== "number" || isNaN(weightKg) || weightKg <= 0) {
    throw new Error("INVALID_WEIGHT");
  }
  if (weightKg > 300) {
    throw new Error("WEIGHT_OUT_OF_RANGE");
  }

  const mgPerKg = weightKg <= 20 ? 3 : 2.4;
  const rawDoseMg = weightKg * mgPerKg;

  const vialPlan = optimizeVials(rawDoseMg);

  return {
    weightKg,
    mgPerKg,
    rawDoseMg: round1(rawDoseMg),
    deliveredDoseMg: vialPlan.totalMg,
    vialPlan: vialPlan.combo,
    note: rawDoseMg > 2 * 120 ? "MULTI_DOSE_CHECK" : null,
  };
}

/**
 * Given a target mg dose, find a practical vial combination.
 * Strategy: round UP to nearest achievable combination (never underdose),
 * preferring the fewest vials / least waste among close options.
 */
function optimizeVials(targetMg) {
  let best = null;

  // Try combinations up to 3 vials total (practical ceiling for a single IV dose)
  for (let a = 0; a <= 3; a++) {
    for (let b = 0; b <= 3; b++) {
      for (let c = 0; c <= 3; c++) {
        const count = a + b + c;
        if (count === 0 || count > 3) continue;
        const totalMg = a * 120 + b * 60 + c * 30;
        if (totalMg < targetMg) continue; // must not underdose

        const overshoot = totalMg - targetMg;
        const candidate = { a, b, c, totalMg, count, overshoot };

        if (
          !best ||
          candidate.overshoot < best.overshoot ||
          (candidate.overshoot === best.overshoot && candidate.count < best.count)
        ) {
          best = candidate;
        }
      }
    }
  }

  const combo = [];
  if (best.a > 0) combo.push({ vial: "120mg", qty: best.a });
  if (best.b > 0) combo.push({ vial: "60mg", qty: best.b });
  if (best.c > 0) combo.push({ vial: "30mg", qty: best.c });

  return { combo, totalMg: best.totalMg };
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

module.exports = { calculateDose, VIALS };
