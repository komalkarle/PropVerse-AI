import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const viteCli = path.join(root, "node_modules", "vite", "bin", "vite.js");
const processes = [
  {
    name: "frontend",
    child: spawn(process.execPath, [viteCli, "dev", ...process.argv.slice(2)], {
      cwd: root,
      stdio: "inherit",
    }),
  },
  {
    name: "backend",
    child: spawn(process.execPath, ["--watch", "server.js"], {
      cwd: path.join(root, "backend"),
      stdio: "inherit",
    }),
  },
];

let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const { child } of processes) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = code;
}

for (const { name, child } of processes) {
  child.on("error", (error) => {
    console.error(`Could not start the ${name}:`, error);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) stop(code ?? 1);
  });
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
