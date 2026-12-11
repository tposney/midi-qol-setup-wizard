// npm run release: package/module.json and package/<id>-v<version>.zip, committed and attached by the GitHub workflow
// (.github/workflows/release.yml) to the v<version> release and the line's latest-<line> release (the manifest URL).
// The version is package.json's; the line is package.json's releaseLine (the branch: master, midi-next).
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const mod = JSON.parse(fs.readFileSync("module.json", "utf8"));
const line = pkg.releaseLine;
if (!line) throw new Error("package.json has no releaseLine");
const repo = `https://github.com/tposney/${mod.id}`;
const zip = `${mod.id}-v${pkg.version}.zip`;
Object.assign(mod, {
  version: pkg.version,
  url: repo,
  bugs: `${repo}/issues`,
  manifest: `${repo}/releases/download/latest-${line}/module.json`,
  download: `${repo}/releases/download/v${pkg.version}/${zip}`,
  changelog: `${repo}/blob/${line}/Changelog.md`
});
const text = JSON.stringify(mod, null, 2) + "\n";
fs.writeFileSync("module.json", text);
fs.rmSync("package", { recursive: true, force: true });
fs.mkdirSync(`package/${mod.id}`, { recursive: true });
fs.writeFileSync("package/module.json", text);
for (const part of ["module.json", "scripts", "styles", "templates", "lang", "tours", "LICENSE", "README.md", "Changelog.md"])
  if (fs.existsSync(part)) fs.cpSync(part, `package/${mod.id}/${part}`, { recursive: true });
execFileSync("zip", ["-qr", `../${zip}`, "."], { cwd: `package/${mod.id}` });
fs.rmSync(`package/${mod.id}`, { recursive: true });
console.log(`package/module.json and package/${zip}: ${mod.id} ${pkg.version}, line ${line}`);
