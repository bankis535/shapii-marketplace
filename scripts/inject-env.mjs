import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");

fs.mkdirSync(distDir, { recursive: true });

const apiUrl = (
  process.env.BACKEND_API_URL ||
  process.env.VITE_BACKEND_API_URL ||
  ""
).trim();

const htmlSrc = path.join(rootDir, "index.html");
if (fs.existsSync(htmlSrc)) {
  let html = fs.readFileSync(htmlSrc, "utf8");
  html = html.replace(/__BACKEND_API_URL__/g, apiUrl);
  fs.writeFileSync(path.join(distDir, "index.html"), html, "utf8");
}

for (const fileName of ["manifest.json", "vercel.json", "logo.png"]) {
  const srcFile = path.join(rootDir, fileName);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, path.join(distDir, fileName));
  }
}

console.log(`Build selesai. BACKEND_API_URL terpasang: ${apiUrl ? "YA" : "KOSONG (mode lokal)"}`);
