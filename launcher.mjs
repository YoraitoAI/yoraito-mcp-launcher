#!/usr/bin/env node
/**
 * Start the Yoraito finance MCP suite from the released .mcpb bundle.
 *
 * Gemini CLI, Claude Code and the ChatGPT desktop app can all launch a local stdio
 * server, but none of them installs a .mcpb bundle. This launcher fills that gap:
 * on first run it downloads the matching signed-checksum release, verifies the
 * SHA-256, unpacks it under ~/.yoraito/mcp/suite/<version>/ and then hands stdio
 * to the bundled server. Later runs start the cached copy.
 */

import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const VERSION = "0.4.2";
const BUNDLES = {
  "darwin-arm64": {
    url: `https://github.com/YoraitoAI/yoraito-suite/releases/download/suite-v${VERSION}/yoraito-${VERSION}-macos.mcpb`,
    sha256: "d5eb96f401a093b1995b0c496377bbebc8e1f314e19400297029849acdb3d4a1",
  },
  "win32-x64": {
    url: `https://github.com/YoraitoAI/yoraito-suite/releases/download/suite-v${VERSION}/yoraito-${VERSION}-windows.mcpb`,
    sha256: "03a90b8d50bb82277c568931dd847631adc30db5a33f5fae75cbea3c11fd1947",
  },
};

function fail(message) {
  process.stderr.write(`yoraito-mcp-launcher: ${message}\n`);
  process.exit(1);
}

function quotePowerShell(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

async function ensureServer() {
  const key = `${process.platform}-${process.arch}`;
  const bundle = BUNDLES[key];
  if (!bundle) {
    fail(`no suite bundle for ${key}. The alpha supports macOS arm64 and Windows x64.`);
  }

  const root = path.join(os.homedir(), ".yoraito", "mcp", "suite", VERSION);
  const binary = process.platform === "win32" ? "yoraito-sync-mcp.exe" : "yoraito-sync-mcp";
  const server = path.join(root, "server", binary);
  if (existsSync(server)) return server;

  process.stderr.write(`yoraito-mcp-launcher: downloading the Yoraito suite ${VERSION} (${key})...\n`);
  const response = await fetch(bundle.url, { redirect: "follow" });
  if (!response.ok) fail(`download failed: HTTP ${response.status} from ${bundle.url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== bundle.sha256) {
    fail(`checksum mismatch: got ${digest}, expected ${bundle.sha256}`);
  }

  // A .mcpb is a zip. Windows PowerShell's Expand-Archive refuses any other extension, so save it as .zip.
  const archive = path.join(os.tmpdir(), `yoraito-suite-${VERSION}.zip`);
  const staging = path.join(os.tmpdir(), `yoraito-suite-${VERSION}-${process.pid}`);
  await writeFile(archive, bytes);
  await rm(staging, { recursive: true, force: true });
  await mkdir(staging, { recursive: true });

  try {
    if (process.platform === "win32") {
      execFileSync("powershell.exe", [
        "-NoProfile",
        "-Command",
        `Expand-Archive -LiteralPath ${quotePowerShell(archive)} -DestinationPath ${quotePowerShell(staging)} -Force`,
      ], { stdio: "inherit" });
    } else {
      execFileSync("unzip", ["-q", archive, "-d", staging], { stdio: "inherit" });
    }
    await rm(root, { recursive: true, force: true });
    await mkdir(root, { recursive: true });
    await cp(staging, root, { recursive: true });
  } finally {
    await rm(staging, { recursive: true, force: true });
    await rm(archive, { force: true });
  }

  if (!existsSync(server)) fail(`the bundle did not contain server/${binary}`);
  return server;
}

async function main() {
  if (process.argv.includes("--version")) {
    process.stdout.write(`yoraito-mcp-launcher ${VERSION}\n`);
    return;
  }
  const server = await ensureServer();
  if (process.argv.includes("--print-path")) {
    process.stdout.write(`${server}\n`);
    return;
  }
  const child = spawn(server, [], { stdio: "inherit" });
  child.on("error", (error) => fail(`could not start ${server}: ${error.message}`));
  child.on("exit", (code, signal) => {
    if (signal) process.kill(process.pid, signal);
    process.exit(code ?? 1);
  });
}

main().catch((error) => fail(error.stack || String(error)));
