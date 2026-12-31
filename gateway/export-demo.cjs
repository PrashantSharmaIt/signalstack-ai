const fs = require("node:fs");
const path = require("node:path");

const BASE_URL = "http://127.0.0.1:8787";
const KEY = process.env.SIGNALSTACK_GATEWAY_KEY;

const endpoints = [
  "product-dashboard",
  "dashboard-analytics",
  "feedback-inbox",
];

async function exportDemo() {
  if (!KEY) {
    throw new Error("Gateway key missing");
  }

  const outputDir = path.join(
    __dirname,
    "../frontend/api/demo-data"
  );

  fs.mkdirSync(outputDir, { recursive: true });

  for (const endpoint of endpoints) {
    const response = await fetch(
      `${BASE_URL}/${endpoint}`,
      {
        headers: {
          "X-Gateway-Key": KEY,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `${endpoint}: HTTP ${response.status}`
      );
    }

    const data = await response.json();

    if (data.success !== true) {
      throw new Error(`${endpoint}: Invalid response`);
    }

    fs.writeFileSync(
      path.join(outputDir, `${endpoint}.json`),
      JSON.stringify(data, null, 2)
    );

    console.log(`Exported: ${endpoint}.json`);
  }

  console.log("Demo snapshot created successfully.");
}

exportDemo().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});