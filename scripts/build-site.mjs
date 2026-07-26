import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";

const root = process.cwd();
const output = join(root, "dist");
const staticOutput = join(output, "static");
const serverOutput = join(output, "server");
const assetExtensions = new Set([".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".ico"]);

await rm(output, { recursive: true, force: true });
await mkdir(staticOutput, { recursive: true });
await mkdir(serverOutput, { recursive: true });

const entries = await readdir(root, { withFileTypes: true });
const assets = entries.filter((entry) => entry.isFile() && assetExtensions.has(extname(entry.name).toLowerCase()));
await Promise.all(assets.map((entry) => cp(join(root, entry.name), join(staticOutput, entry.name))));

const worker = `
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") url.pathname = "/index.html";
    if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(new Request(url, request));
    }
    return new Response("Static asset service unavailable.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }
};
`.trimStart();

await writeFile(join(serverOutput, "index.js"), worker, "utf8");
console.log(`Built ${assets.length} static assets for deployment.`);
