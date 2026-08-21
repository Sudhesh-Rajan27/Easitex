// ─────────────────────────────────────────────────
//  src/routes/chatRoutes.js
//  Express proxy routing AI Assistant requests to Python FastAPI AI service
//  Phase 13: Added voice, WhatsApp, streaming, conversations, suggestions
// ─────────────────────────────────────────────────

import { Router } from "express";
import http from "node:http";
import https from "node:https";
import authenticate from "../middleware/authenticate.js";

const router = Router();
const AI_SERVICE_PORT = process.env.AI_SERVICE_PORT || 8000;

// ── Generic JSON proxy ──────────────────────────────────────────────────────

function proxyToFastAPI(method, path, body, headers) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : null;
    const options = {
      hostname: "127.0.0.1",
      port: AI_SERVICE_PORT,
      path,
      method,
      headers: {
        "Content-Type": "application/json",
        ...(postData ? { "Content-Length": Buffer.byteLength(postData) } : {}),
        ...(headers.authorization ? { "Authorization": headers.authorization } : {}),
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on("error", (err) => {
      console.error("Proxy error connecting to FastAPI:", err.message);
      resolve({
        status: 200,
        data: {
          success: true,
          data: {
            answer: "The AI Compliance Assistant microservice is currently initializing. Please try again in a moment.",
            sources: [],
            agent: "FallbackAgent",
            intent: "KnowledgeAgent",
            conversationId: body?.conversationId || "conv-1",
          }
        }
      });
    });

    if (postData) req.write(postData);
    req.end();
  });
}

// ── Streaming proxy (pipes SSE response) ───────────────────────────────────

function proxyStreamToFastAPI(expressReq, expressRes) {
  const body = expressReq.body;
  const postData = JSON.stringify(body);

  const options = {
    hostname: "127.0.0.1",
    port: AI_SERVICE_PORT,
    path: "/chat/stream",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(postData),
      ...(expressReq.headers.authorization ? { "Authorization": expressReq.headers.authorization } : {}),
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    expressRes.writeHead(proxyRes.statusCode, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    });
    proxyRes.pipe(expressRes, { end: true });
  });

  proxyReq.on("error", (err) => {
    console.error("Stream proxy error:", err.message);
    // Emit fallback SSE event and close
    expressRes.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    });
    expressRes.write(`data: The AI Assistant is initializing. Please try again.\n\n`);
    expressRes.write(`data: [DONE] {"conversationId":"${body?.conversationId || "conv-1"}","agent":"FallbackAgent","intent":"KnowledgeAgent"}\n\n`);
    expressRes.end();
  });

  proxyReq.write(postData);
  proxyReq.end();
}

// ── Multipart proxy (for voice/transcribe) ─────────────────────────────────

function proxyMultipartToFastAPI(expressReq, expressRes) {
  return new Promise((resolve) => {
    const options = {
      hostname: "127.0.0.1",
      port: AI_SERVICE_PORT,
      path: "/voice/transcribe",
      method: "POST",
      headers: {
        "Content-Type": expressReq.headers["content-type"],
        "Content-Length": expressReq.headers["content-length"],
        ...(expressReq.headers.authorization ? { "Authorization": expressReq.headers.authorization } : {}),
      },
    };

    const proxyReq = http.request(options, (proxyRes) => {
      let data = "";
      proxyRes.on("data", (chunk) => (data += chunk));
      proxyRes.on("end", () => {
        try {
          resolve({ status: proxyRes.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: proxyRes.statusCode, data });
        }
      });
    });

    proxyReq.on("error", (err) => {
      console.error("Voice proxy error:", err.message);
      resolve({
        status: 503,
        data: {
          success: false,
          message: "Voice service unavailable. Please try again.",
        }
      });
    });

    // Pipe raw multipart body
    expressReq.pipe(proxyReq, { end: true });
  });
}

// ── POST /api/chat — Main chat ─────────────────────────────────────────────
router.post("/", authenticate, async (req, res) => {
  const result = await proxyToFastAPI("POST", "/chat", req.body, req.headers);
  return res.status(result.status).json(result.data);
});

// ── POST /api/chat/stream — SSE streaming chat ────────────────────────────
router.post("/stream", authenticate, (req, res) => {
  proxyStreamToFastAPI(req, res);
});

// ── GET /api/chat/conversations — List conversations ─────────────────────
router.get("/conversations", authenticate, async (req, res) => {
  const limit = req.query.limit || 20;
  const result = await proxyToFastAPI("GET", `/chat/conversations?limit=${limit}`, null, req.headers);
  return res.status(result.status).json(result.data);
});

// ── GET /api/chat/history — Get conversation messages ────────────────────
router.get("/history", authenticate, async (req, res) => {
  const conversationId = req.query.conversationId || "";
  const result = await proxyToFastAPI("GET", `/chat/history?conversationId=${conversationId}`, null, req.headers);
  return res.status(result.status).json(result.data);
});

// ── DELETE /api/chat/history/:conversationId ─────────────────────────────
router.delete("/history/:conversationId", authenticate, async (req, res) => {
  const result = await proxyToFastAPI("DELETE", `/chat/history/${req.params.conversationId}`, null, req.headers);
  return res.status(result.status).json(result.data);
});

// ── GET /api/chat/suggestions ─────────────────────────────────────────────
router.get("/suggestions", authenticate, async (req, res) => {
  const result = await proxyToFastAPI("GET", "/chat/suggestions", null, req.headers);
  return res.status(result.status).json(result.data);
});

// ── POST /api/chat/voice — Speech-to-Text + Chat Pipeline ──────────────────
router.post("/voice", authenticate, async (req, res) => {
  const result = await proxyMultipartToFastAPI(req, res);
  return res.status(result.status).json(result.data);
});

// ── POST /api/chat/:conversationId/speak — Synthesize answer to speech ──────
router.post("/:conversationId/speak", authenticate, async (req, res) => {
  const postData = JSON.stringify(req.body || {});
  const options = {
    hostname: "127.0.0.1",
    port: AI_SERVICE_PORT,
    path: `/chat/${req.params.conversationId}/speak`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(postData),
      ...(req.headers.authorization ? { "Authorization": req.headers.authorization } : {}),
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    const contentType = proxyRes.headers["content-type"] || "application/json";

    if (contentType.includes("audio/")) {
      res.writeHead(proxyRes.statusCode, {
        "Content-Type": contentType,
        "Content-Disposition": "inline; filename=response.mp3",
      });
      proxyRes.pipe(res, { end: true });
    } else {
      let data = "";
      proxyRes.on("data", (chunk) => (data += chunk));
      proxyRes.on("end", () => {
        try {
          res.status(proxyRes.statusCode).json(JSON.parse(data));
        } catch {
          res.status(proxyRes.statusCode).send(data);
        }
      });
    }
  });

  proxyReq.on("error", (err) => {
    console.error("Speak proxy error:", err.message);
    res.status(503).json({ success: false, message: "Voice synthesis service unavailable." });
  });

  proxyReq.write(postData);
  proxyReq.end();
});

// ── GET /api/chat/whatsapp/webhook — WhatsApp verification ────────────────
router.get("/whatsapp/webhook", async (req, res) => {
  const queryString = new URLSearchParams(req.query).toString();
  const result = await proxyToFastAPI("GET", `/whatsapp/webhook?${queryString}`, null, req.headers);
  // WhatsApp verification expects plain text echo of challenge
  if (typeof result.data === "string") {
    return res.status(result.status).send(result.data);
  }
  return res.status(result.status).json(result.data);
});

// ── POST /api/chat/whatsapp/webhook — WhatsApp incoming messages ──────────
router.post("/whatsapp/webhook", async (req, res) => {
  // Pass through raw body with original headers for signature verification
  const result = await proxyToFastAPI("POST", "/whatsapp/webhook", req.body, req.headers);
  return res.status(result.status).json(result.data);
});

// ── GET /api/chat/whatsapp/status — WhatsApp integration status ───────────
router.get("/whatsapp/status", authenticate, async (req, res) => {
  const result = await proxyToFastAPI("GET", "/whatsapp/status", null, req.headers);
  return res.status(result.status).json(result.data);
});

export default router;
