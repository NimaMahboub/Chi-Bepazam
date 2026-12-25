import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync as read, writeFileSync, readdirSync } from "node:fs";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
await build({
  absWorkingDir: process.cwd(),
  entryPoints: ["script/App.jsx"],
  bundle: true,
  minify: true,
  outfile: "script/app.js",
});
const files = [
  "index.html",
  "index/home.html",
  "style/font.woff2",
  "style/main.css",
  "script/data.js",
  "script/app.js",
  ...readdirSync("images", { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile())
    .map((x) => (x.parentPath + "/" + x.name).replaceAll("\\", "/")),
].sort();
const hash = createHash("sha256");
let bytes = 0;
for (const p of files) {
  const b = read(p);
  hash.update(p).update(b);
  bytes += b.length;
}
if (bytes > 20000000) throw Error("20 MB offline budget exceeded");
writeFileSync(
  "script/manifest.js",
  'const VERSION="' +
    hash.digest("hex").slice(0, 16) +
    '",FILES=' +
    JSON.stringify(files),
);
console.log(bytes, "bytes maximum app cache");
