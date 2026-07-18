// Parses free-text WhatsApp messages to extract patient weight (kg)
// Supports English and Arabic numerals, common phrasings in both languages.

const ARABIC_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };

function normalizeDigits(text) {
  return text.replace(/[٠-٩]/g, (d) => ARABIC_DIGITS[d]);
}

/**
 * Extract a weight in kg from a free-text message.
 * Handles: "weight 25kg", "وزن 25", "25 kg", "الوزن25 كيلو", "25", etc.
 * @param {string} text
 * @returns {number|null}
 */
function extractWeight(text) {
  if (!text) return null;
  const normalized = normalizeDigits(text.trim());

  // Look for a number optionally followed by kg/كجم/كيلو/كيلوجرام
  const match = normalized.match(/(\d+(?:.\d+)?)\s*(kg|كجم|كيلو|كيلوجرام)?/i);
  if (match && match[1]) {
    const val = parseFloat(match[1]);
    if (!isNaN(val)) return val;
  }
  return null;
}

/**
 * Detect if the message is asking for help / is a greeting.
 */
function isHelpRequest(text) {
  const t = text.trim().toLowerCase();
  return (
    t === "help" ||
    t === "hi" ||
    t === "hello" ||
    t === "start" ||
    t === "مساعدة" ||
    t === "مرحبا" ||
    t === "السلام عليكم" ||
    t.length === 0
  );
}

module.exports = { extractWeight, isHelpRequest };
