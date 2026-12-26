// "npm start": installs what is missing, builds the React app and runs the demo.
// Works the same on Windows, macOS and Linux, and needs no database.
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const client = path.join(root, "client");
const server = path.join(root, "server");

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 19)) {
  console.error(`This needs Node.js 20.19 or newer, and you have ${process.versions.node}.`);
  console.error("Install the LTS version from https://nodejs.org and try again.");
  process.exit(1);
}

function npm(command, cwd) {
  // On Windows npm is a .cmd file, which Node can only start through a shell.
  const { status } = spawnSync(`npm ${command}`, {
    cwd,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, BROWSERSLIST_IGNORE_OLD_DATA: "1" },
  });
  if (status !== 0) process.exit(status || 1);
}

const modifiedAt = (file) => (fs.existsSync(file) ? fs.statSync(file).mtimeMs : 0);

function newest(folder) {
  return Math.max(
    ...fs
      .readdirSync(folder, { withFileTypes: true })
      .map((entry) => path.join(folder, entry.name))
      .map((file) => (fs.statSync(file).isDirectory() ? newest(file) : modifiedAt(file)))
  );
}

for (const folder of [server, client]) {
  const installed = path.join(folder, "node_modules/.package-lock.json");
  if (modifiedAt(installed) < modifiedAt(path.join(folder, "package-lock.json"))) {
    console.log(`Installing packages for ${path.basename(folder)}. This can take a few minutes.`);
    npm("ci --no-audit --no-fund --loglevel=error", folder);
  }
}

const built = modifiedAt(path.join(client, "build/index.html"));
if (built < Math.max(newest(path.join(client, "src")), newest(path.join(client, "public")))) {
  console.log("Building the app. This takes about a minute.");
  npm("run build --silent", client);
}

require("../server/demo");
