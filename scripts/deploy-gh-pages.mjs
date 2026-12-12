import fs from "node:fs";
import path from "node:path";
import ghpages from "gh-pages";

const outDir = path.join(process.cwd(), "out");

if (!fs.existsSync(outDir)) {
  console.error('Missing "./out" directory. Run "npm run build" first.');
  process.exit(1);
}

// Required for GitHub Pages so _next/ assets are not ignored by Jekyll
fs.writeFileSync(path.join(outDir, ".nojekyll"), "");

const customDomain = (process.env.CUSTOM_DOMAIN || "").trim();
if (customDomain) {
  fs.writeFileSync(path.join(outDir, "CNAME"), `${customDomain}\n`);
}

console.log('Publishing "./out" to "gh-pages" branch on origin...');

ghpages.publish(
  outDir,
  {
    branch: "gh-pages",
    dotfiles: true,
    message: `Deploy static export (${new Date().toISOString()})`,
  },
  (err) => {
    if (err) {
      console.error("Failed to publish to gh-pages:", err);
      process.exit(1);
    }
    console.log('Successfully deployed "./out" to "gh-pages" branch!');
  }
);
