/**
 * Route contract check: boots the app in-process and probes every endpoint
 * declared in the OpenAPI spec. Anything answering 404 means the route table
 * drifted from the legacy contract. Run: npm run check:routes
 */
import http from "node:http";
import mongoose from "mongoose";
import { openApiSpec } from "../src/docs/openapi.js";
import app from "../src/app.js";

// no database in this check: make queries fail fast instead of buffering
mongoose.set("bufferCommands", false);

const server = http.createServer(app);
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

function probe(method, path) {
  return new Promise((resolve) => {
    const req = http.request({ host: "127.0.0.1", port, method, path, headers: { "Content-Type": "application/json" } }, (res) => {
      let body = "";
      res.on("data", (c) => (body += c));
      res.on("end", () => resolve({ status: res.statusCode, body }));
    });
    req.on("error", (e) => resolve({ status: 0, body: e.message }));
    req.setTimeout(15000, () => {
      req.destroy();
      resolve({ status: -1, body: "timeout" });
    });
    req.end(method === "GET" ? undefined : "{}");
  });
}

const entries = Object.entries(openApiSpec.paths).flatMap(([p, ops]) =>
  Object.keys(ops).map((m) => [m.toUpperCase(), p])
);
console.info(`checking ${entries.length} documented endpoints...`);
let bad = 0;
for (const [method, path] of entries) {
  const { status, body } = await probe(method, path);
  const okStatus = status !== 404 && status !== 0 && status !== -1;
  const envelopeOk = /"status"\s*:/.test(body) || path.includes("export-") || path.includes("get-file") || path.includes("get-image");
  if (!okStatus || !envelopeOk) {
    bad += 1;
    console.error(`FAIL ${method} ${path} -> ${status} ${body.slice(0, 120)}`);
  }
}

// sanity: root + docs
const root = await probe("GET", "/");
if (root.status !== 200 || !root.body.includes("Nagpur Grievance Prototype API · sample only")) {
  bad += 1;
  console.error(`FAIL GET / -> ${root.status}`);
}
const docs = await probe("GET", "/api-docs.json");
if (docs.status !== 200 || !docs.body.includes('"openapi"')) {
  bad += 1;
  console.error(`FAIL GET /api-docs.json -> ${docs.status}`);
}

server.close();
if (bad) {
  console.error(`\n${bad} endpoint(s) failed`);
  process.exit(1);
}
console.info(`all ${entries.length} endpoints + root + docs OK`);
