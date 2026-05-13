import "dotenv/config";
import express from "express";
import cors from "cors";
import { createChatReply, getChatMode } from "../lib/chat-core.js";

const app = express();
const port = Number(process.env.PORT || 8787);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    mode: getChatMode()
  });
});

app.post("/api/chat", async (request, response) => {
  try {
    const result = await createChatReply(request.body || {});
    response.json(result);
  } catch (error) {
    console.error(error);
    response.status(error.statusCode || 500).json({
      error: error.statusCode ? error.message : "The assistant could not reply right now. Please try again."
    });
  }
});

app.listen(port, () => {
  console.log(`MAXX Carpentry chatbot API running on http://localhost:${port}`);
});
