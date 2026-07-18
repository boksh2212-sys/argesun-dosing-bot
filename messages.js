function formatDoseReply(result) {
  const { weightKg, mgPerKg, rawDoseMg, deliveredDoseMg, vialPlan, note } = result;

  const vialLines = vialPlan
    .map((v) => `  • ${v.qty} × ${v.vial} vial${v.qty > 1 ? "s" : ""}")
    .join("\n");
  const vialLinesAr = vialPlan
    .map((v) => `  • ${v.qty} × فيال ${v.vial.replace("mg", " مجم")}`)
    .join("\n");

  let msg = `*Argesun Dose Calculation*
━━━━━━━━━━━━━━━
Weight: ${weightKg} kg
Dose rate: ${mgPerKg} mg/kg (WHO protocol)
Calculated dose: ${rawDoseMg} mg
Recommended vials:
${vialLines}
Total delivered: ${deliveredDoseMg} mg

*حساب جرعة أرجيسون*
━━━━━━━━━━━━━━━
الوزن: ${weightKg} كجم
معدل الجرعة: ${mgPerKg} مجم/كجم (بروتوكول منظمة الصحة العالمية)
الجرعة المحسوبة: ${rawDoseMg} مجم
الفيالات الموصى بها:
${vialLinesAr}
إجمالي الجرعة الموصلة: ${deliveredDoseMg} مجم`;

  if (note === "MULTI_DOSE_CHECK") {
    msg += `\n\n⚠️ High total dose — please double-check weight and consider reconstitution/dilution per protocol.\n⚠️ جرعة إجمالية مرتفعة — يرجى التأكد من الوزن ومراجعة بروتوكول التخفيف.`;
  }

  msg += `\n\n_Verify against current WHO/national malaria treatment protocol before administration._ _يرجى التأكد من البروتوكول الوطني/منظمة الصحة العالمية قبل الإعطاء._`;

  return msg;
}

function helpMessage() {
  return `👋 *Argesun Dosing Assistant*

Send me a patient's weight and I'll calculate the IV artesunate dose.

Examples:
• "25kg"
• "weight 47"
• "وزن 18"

*مساعد جرعات أرجيسون*
أرسل وزن المريض وسأحسب لك جرعة الأرتيسونات الوريدية.

أمثلة:
• "25 كيلو"
• "الوزن 47"`;
}

function invalidWeightMessage() {
  return `⚠️ I couldn't find a valid weight in your message. Please send something like "25kg" or "وزن 25".

⚠️ لم أتمكن من إيجاد وزن صحيح. حاول مثلاً "25 كيلو" أو "وزن 25".`;
}

function outOfRangeMessage() {
  return `⚠️ That weight seems out of range — please double-check and resend.

⚠️ هذا الوزن يبدو غير منطقي — يرجى التأكد وإعادة الإرسال.`;
}

module.exports = { formatDoseReply, helpMessage, invalidWeightMessage, outOfRangeMessage };
