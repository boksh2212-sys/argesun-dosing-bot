const { calculateDose } = require("./dosing");
const { extractWeight, isHelpRequest } = require("./parser");
const { formatDoseReply } = require("./messages");

const weights = [5, 10, 15, 18, 20, 25, 30, 47, 50, 65, 80, 100, 120];

console.log("=== DOSE CALCULATION TESTS ===");
weights.forEach((w) => {
  const r = calculateDose(w);
  const combo = r.vialPlan.map((v) => `${v.qty}x${v.vial}`).join(" + ");
  console.log(
    `${w}kg -> ${r.mgPerKg}mg/kg = ${r.rawDoseMg}mg needed | vials: ${combo} = ${r.deliveredDoseMg}mg delivered${ r.note ? "  [FLAG: " + r.note + "]" : "" }`
  );
});

console.log("\n=== PARSER TESTS ===");
const texts = ["25kg", "weight 47", "وزن 18", "30 كيلو", "الوزن25 كيلو", "hi", "hello", "just some text", ""];
texts.forEach((t) => {
  console.log(`"${t}" -> weight=${extractWeight(t)}, isHelp=${isHelpRequest(t)}`);
});

console.log("\n=== SAMPLE FULL REPLY (25kg) ===");
console.log(formatDoseReply(calculateDose(25)));

console.log("\n=== SAMPLE FULL REPLY (18kg, pediatric <=20kg rule) ===");
console.log(formatDoseReply(calculateDose(18)));
