#!/usr/bin/env node
// Scaffolds a new Decky Loader plugin from https://github.com/moi952/decky-template.
//
//   npm create @moi952/decky-plugin my-plugin
//   pnpm create @moi952/decky-plugin my-plugin
//   npx @moi952/create-decky-plugin my-plugin
//
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

const TEMPLATE_REPO = "https://github.com/moi952/decky-template.git";

const log = (msg) => console.log(`\x1b[35m[create-decky-plugin]\x1b[0m ${msg}`);
const die = (msg) => {
  console.error(`\x1b[31m[create-decky-plugin]\x1b[0m ${msg}`);
  process.exit(1);
};

const rl = readline.createInterface({ input: stdin, output: stdout });
const ask = async (question, fallback) => {
  const answer = (await rl.question(`${question}${fallback ? ` (${fallback})` : ""}: `)).trim();
  return answer || fallback || "";
};
const askYesNo = async (question, fallback = true) => {
  const suffix = fallback ? "Y/n" : "y/N";
  const answer = (await rl.question(`${question} [${suffix}]: `)).trim().toLowerCase();
  if (!answer) return fallback;
  return answer.startsWith("y");
};

const main = async () => {
  const targetArg = process.argv[2];
  const targetDir = targetArg || (await ask("Project directory name", "decky-my-plugin"));
  const targetPath = path.resolve(process.cwd(), targetDir);

  if (fs.existsSync(targetPath) && fs.readdirSync(targetPath).length > 0) {
    die(`"${targetDir}" already exists and isn't empty — aborting.`);
  }

  log(`Cloning template into ./${targetDir} ...`);
  try {
    execFileSync("git", ["clone", "--depth", "1", TEMPLATE_REPO, targetPath], { stdio: "inherit" });
  } catch {
    die("git clone failed — is git installed, and can you reach github.com?");
  }
  fs.rmSync(path.join(targetPath, ".git"), { recursive: true, force: true });

  console.log();
  log("A few questions to fill in project.config.json (edit it later any time):");
  const pluginName = await ask("npm/plugin package name", targetDir);
  const displayName = await ask("Display name shown in the Quick Access menu", targetDir);
  const description = await ask("One-line description", "");
  const githubOwner = await ask("GitHub username/org this will live under");
  const githubRepo = await ask("GitHub repo name", pluginName);
  const author = await ask("Author", githubOwner);

  const configPath = path.join(targetPath, "project.config.json");
  fs.writeFileSync(
    configPath,
    JSON.stringify(
      { githubOwner, githubRepo, pluginName, displayName, description, author, pythonPackage: "backend" },
      null,
      2,
    ) + "\n",
    "utf-8",
  );

  log("Stamping package.json / plugin.json / README.md from project.config.json ...");
  const initResult = spawnSync("node", ["scripts/init-template.js"], { cwd: targetPath, stdio: "inherit" });
  if (initResult.status !== 0) die("scripts/init-template.js failed — the clone is still there, fix and rerun it manually.");

  console.log();
  if (await askYesNo("Install dependencies now (pnpm install)?")) {
    const pnpmResult = spawnSync("pnpm", ["install"], { cwd: targetPath, stdio: "inherit" });
    if (pnpmResult.status !== 0) log("pnpm install failed — run it yourself once you've checked what's wrong.");
  }

  if (await askYesNo("Initialize a git repo here (git init + first commit)?")) {
    spawnSync("git", ["init"], { cwd: targetPath, stdio: "inherit" });
    spawnSync("git", ["add", "-A"], { cwd: targetPath, stdio: "inherit" });
    spawnSync("git", ["commit", "-m", "chore: scaffold from decky-template"], { cwd: targetPath, stdio: "inherit" });
  }

  rl.close();

  console.log();
  log(`Done. Next steps:`);
  console.log(`  cd ${targetDir}`);
  console.log(`  pnpm run build && ./package.sh   # then install the zip via Decky Loader`);
  console.log(`See README.md for what's included and the .vscode/ dev-mode scripts.`);
};

main().catch((err) => die(err instanceof Error ? err.message : String(err)));
