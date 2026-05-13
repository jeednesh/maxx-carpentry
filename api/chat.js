import { createChatReply } from "../lib/chat-core.js";

function getBody(request) {
  if (!request.body) return {};
  if (typeof request.body === "string") return JSON.parse(request.body);
  return request.body;
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  try {
    const result = await createChatReply(getBody(request));
    return response.status(200).json(result);
  } catch (error) {
    console.error(error);
    return response.status(error.statusCode || 500).json({
      error: error.statusCode ? error.message : "The assistant could not reply right now. Please try again."
    });
  }
}
