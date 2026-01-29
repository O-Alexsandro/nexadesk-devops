// Minimal build: copy static assets into dist and stamp SHA
const fs = require("fs");
const path = require("path");

const sha = process.env.BUILD_SHA || "dev";
const dist = path.join(__dirname, "dist");
fs.mkdirSync(dist, { recursive: true });

let html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
html = html.replace("</body>", `<script>window.__BUILD_SHA__="${sha}"</script></body>`);
fs.writeFileSync(path.join(dist, "index.html"), html, "utf8");

console.log("Built dist with sha:", sha);
