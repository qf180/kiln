import { copyFile, mkdir, rm } from "node:fs/promises";

const files = [
  "index.html",
  "styles.css",
  "app.js",
  "journal.js",
  "samples.js",
  "favicon.svg",
  "og.jpg",
];

await rm("public", { recursive: true, force: true });
await mkdir("public", { recursive: true });
for (const file of files) {
  await copyFile(file, `public/${file}`);
}
console.log("build: wrote public/");
