const http = require("node:http");
const crypto = require("node:crypto");

const PORT = 8787;
const N8N_BASE_URL = "http://127.0.0.1:5678/webhook";

const N8N_API_KEY = process.env.SIGNALSTACK_API_KEY;
const GATEWAY_KEY = process.env.SIGNALSTACK_GATEWAY_KEY;

if (!N8N_API_KEY || !GATEWAY_KEY) {
  console.error("Missing required environment variables.");
  process.exit(1);
}

const allowedEndpoints = new Set([
  "/product-dashboard",
  "/feedback-inbox",
  "/dashboard-analytics",
]);

function isAuthorized(value) {
  const provided = Buffer.from(value || "");
  const expected = Buffer.from(GATEWAY_KEY);

  return (
    provided.length === expected.length &&
    crypto.timingSafeEqual(provided, expected)
  );
}

function respond(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });

  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (!isAuthorized(req.headers["x-gateway-key"])) {
    return respond(res, 401, {
      success: false,
      error: "Unauthorized",
    });
  }

  if (req.method !== "GET") {
    return respond(res, 405, {
      success: false,
      error: "Method not allowed",
    });
  }

  if (req.url === "/health") {
    return respond(res, 200, {
      success: true,
      status: "healthy",
    });
  }

  if (!allowedEndpoints.has(req.url)) {
    return respond(res, 403, {
      success: false,
      error: "Endpoint not allowed",
    });
  }

  try {
    const response = await fetch(
      `${N8N_BASE_URL}${req.url}`,
      {
        method: "GET",
        headers: {
          "X-SignalStack-Key": N8N_API_KEY,
          Accept: "application/json",
        },
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      return respond(res, 502, {
        success: false,
        error: "Backend request failed",
      });
    }

    const data = await response.json();
    return respond(res, 200, data);
  } catch {
    return respond(res, 502, {
      success: false,
      error: "Backend temporarily unavailable",
    });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(
    `SignalStack Gateway running on http://127.0.0.1:${PORT}`
  );
});
