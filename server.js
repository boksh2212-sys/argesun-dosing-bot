const express = require("express");
const axios = require("axios");
const { calculateDose } = require("./dosing");
const { extractWeight, isHelpRequest } = require("./parser");
const {
  formatDoseReply,
  helpMessage,
  invalidWeightMessage,
  outOfRangeMessage,
} = require("./messages");

const app = express();
app.use(express.json());

// ── Config (set these as environment variables on your host) ──
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN; // string you invent, used in Meta webhook setup
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN; // System User access token from Meta
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID; // from Meta App Dashboard
const GRAPH_API_VERSION = "v21.0";

// ── 1. Webhook verification (Meta calls this once when you set up the webhook) ──
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verified.");
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// ── 2. Incoming message handler ──
app.post("/webhook", async (req, res) => {
  // Always ack immediately so Meta doesn't retry
  res.sendStatus(200);

  try {
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;
    const message = value?.messages?.[0];

    if (!message) return; // e.g. a status update, not a new message

    const from = message.from; // sender's WhatsApp number
    const text = message.text?.body || "";

    console.log(`Incoming from ${from}: ${text}`);

    const reply = buildReply(text);
    await sendWhatsAppMessage(from, reply);
  } catch (err) {
    console.error("Error handling webhook:", err.message);
  }
});

// ── Business logic: text in, reply out ──
function buildReply(text) {
  if (isHelpRequest(text)) {
    return helpMessage();
  }

  const weight = extractWeight(text);
  if (weight === null) {
    return invalidWeightMessage();
  }

  try {
    const result = calculateDose(weight);
    return formatDoseReply(result);
  } catch (err) {
    if (err.message === "WEIGHT_OUT_OF_RANGE") return outOfRangeMessage();
    return invalidWeightMessage();
  }
}

// ── Send a message back via WhatsApp Cloud API ──
async function sendWhatsAppMessage(to, body) {
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;

  await axios.post(
    url,
    {
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    },
    {
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );
}

// Health check for Render
app.get("/", (req, res) => res.send("Argesun dosing bot is running."));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
