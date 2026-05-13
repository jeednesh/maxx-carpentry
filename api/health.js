import { getChatMode } from "../lib/chat-core.js";

export default function handler(_request, response) {
  response.status(200).json({
    ok: true,
    mode: getChatMode()
  });
}
