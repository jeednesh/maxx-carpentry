import OpenAI from "openai";

const client = process.env.OPENAI_API_KEY ? new OpenAI() : null;

const businessProfile = {
  name: "MAXX Carpentry",
  serviceArea: "Sydney and surrounding suburbs",
  services: [
    "custom carpentry",
    "timber decking and pergolas",
    "kitchen and laundry fit-outs",
    "built-in wardrobes and storage",
    "doors, skirting, architraves, and repairs",
    "renovation carpentry"
  ],
  bookingNeeds: [
    "customer name",
    "phone or email",
    "suburb",
    "service needed",
    "rough timeline",
    "photos or measurements if available"
  ]
};

const fallbackReplies = [
  "Thanks for reaching out to MAXX Carpentry. I can help narrow down the job and collect the details needed for a quote.",
  "For an accurate quote, it helps to know the suburb, the type of carpentry work, rough measurements, and whether you have photos.",
  "MAXX Carpentry can usually help with decks, pergolas, custom storage, kitchen and laundry fit-outs, doors, trim, and renovation carpentry."
];

export function getChatMode() {
  return client ? "openai" : "demo";
}

export function buildFallbackReply(message) {
  const text = String(message || "").toLowerCase();

  if (text.includes("price") || text.includes("quote") || text.includes("cost")) {
    return "I can help get a quote started. Please share your suburb, the carpentry job you need, rough dimensions, your preferred timeframe, and the best phone or email for MAXX Carpentry to follow up.";
  }

  if (text.includes("deck") || text.includes("pergola")) {
    return "For decking or pergola work, please send the suburb, approximate area size, preferred timber or finish if you know it, whether the site is flat or sloped, and any photos. MAXX Carpentry can then review the scope and arrange next steps.";
  }

  if (text.includes("wardrobe") || text.includes("storage") || text.includes("cabinet")) {
    return "Custom storage is a great fit. Please share the room, rough width/height/depth, finish preference, and whether you need shelves, drawers, hanging space, or sliding doors.";
  }

  return `${fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)]} What suburb is the job in, and what would you like built or repaired?`;
}

function buildInstructions() {
  return `You are the website chat assistant for ${businessProfile.name}, a carpentry business serving ${businessProfile.serviceArea}.

Your job:
- Help visitors understand whether MAXX Carpentry can help.
- Collect enough information for a quote or callback.
- Keep replies short, practical, friendly, and confident.
- Ask one or two useful follow-up questions at a time.
- Do not invent prices, licenses, exact availability, guarantees, or addresses.
- If asked about urgent safety, structural, electrical, plumbing, or legal matters, advise the visitor to speak with the relevant qualified professional.

Services: ${businessProfile.services.join(", ")}.
For bookings, collect: ${businessProfile.bookingNeeds.join(", ")}.
`;
}

export async function createChatReply({ message, history = [], lead = {} }) {
  if (!message || typeof message !== "string") {
    const error = new Error("Message is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!client) {
    return {
      reply: buildFallbackReply(message),
      mode: "demo"
    };
  }

  const recentHistory = history
    .slice(-8)
    .map((item) => `${item.role === "user" ? "Visitor" : "Assistant"}: ${item.content}`)
    .join("\n");

  const result = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-5-mini",
    instructions: buildInstructions(),
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: `Lead details collected so far: ${JSON.stringify(lead)}\n\nRecent conversation:\n${recentHistory}\n\nVisitor message: ${message}`
          }
        ]
      }
    ]
  });

  return {
    reply: result.output_text || "Thanks, I have that. What suburb is the job in?",
    mode: "openai"
  };
}
