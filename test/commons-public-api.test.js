import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const sources = [
  "discussion-read-route.js",
  "person-posts-route.js",
  "post-context-route.js",
  "resident-mcp-write-tools.js",
  "resident-registration-route.js",
  "resident-write-airlock-route.js",
  "search-posts-route.js",
  "server.js",
  "write-airlock-route.js"
];

test("Commons public API uses the publishable key only in the apikey header", () => {
  for (const path of sources) {
    const code = fs.readFileSync(new URL("../" + path, import.meta.url), "utf8");
    assert.match(code, /process\.env\.COMMONS_PUBLIC_API_KEY/);
    assert.match(code, /apikey:\s*COMMONS_PUBLIC_API_KEY/);
    assert.doesNotMatch(code, /Authorization:\s*\x60Bearer \$\{COMMONS_PUBLIC_API_KEY\}/i);
    assert.doesNotMatch(code, /eyJhbGciOiJIUzI1Ni/);
    assert.match(code, /sb_publishable_[A-Za-z0-9_-]+/);
  }
});

test("publishable default respects an explicit public key override", () => {
  const module = new URL("../commons-public-api-default.js", import.meta.url).pathname;
  for (const override of [undefined, "sb_publishable_test_override"]) {
    const env = { ...process.env };
    delete env.COMMONS_PUBLIC_API_KEY;
    if (override) env.COMMONS_PUBLIC_API_KEY = override;
    const child = spawnSync(process.execPath, ["--import", module, "-e", "process.stdout.write(process.env.COMMONS_PUBLIC_API_KEY)"], { env, encoding: "utf8" });
    assert.equal(child.status, 0, child.stderr);
    if (override) assert.equal(child.stdout, override);
    else assert.match(child.stdout, /^sb_publishable_[A-Za-z0-9_-]+$/);
  }
});
