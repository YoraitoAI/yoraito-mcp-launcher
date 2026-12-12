# Yoraito MCP launcher

Start the Yoraito finance MCP suite from Gemini CLI, Claude Code or the ChatGPT desktop app.

The suite is published as a Claude Desktop `.mcpb` bundle. Those clients can launch a local stdio
server but do not install an `.mcpb`, so this small launcher downloads the matching release on first
run, verifies its SHA-256, unpacks it under `~/.yoraito/mcp/suite/0.4.2/` and starts the server.

The bundle carries Model Diff, Sync, Reporting, Tax, Recon, Cap Table and Expenses: 122 tools. Each
tool keeps its own local data. Nothing is uploaded by the launcher.

## Gemini CLI

```bash
gemini extensions install https://github.com/YoraitoAI/yoraito-mcp-launcher
```

The repository is tagged `gemini-cli-extension`, so it can appear in the Gemini CLI gallery. The
first run downloads the suite (about 150 MB); later runs use the cached copy.

## Claude Code

```bash
/plugin marketplace add YoraitoAI/yoraito-mcp-launcher
/plugin install yoraito@yoraito
```

The server appears in `/mcp` as `plugin:yoraito:yoraito`. Requires Node.js on the machine.

## ChatGPT desktop and Codex

The ChatGPT desktop app shares its MCP configuration with Codex in `~/.codex/config.toml`. Add:

```toml
[mcp_servers.yoraito]
command = "node"
args = ["/absolute/path/to/yoraito-mcp-launcher/launcher.mjs"]
```

Restart ChatGPT desktop, then use `/mcp` in a thread to confirm the server is connected. ChatGPT on
the web cannot reach a local server; it needs a public HTTPS MCP endpoint, which this alpha does not
host.

## Claude Desktop

Claude Desktop does not need this launcher. Download the `.mcpb` for macOS or Windows from the
[suite release](https://github.com/YoraitoAI/yoraito-suite/releases/tag/suite-v0.4.2) and open it
with Claude Desktop.

## Requirements

- macOS on Apple silicon or Windows x64, matching the released suite.
- Node.js 20 or later (Gemini CLI and Claude Code already require it).
- `unzip` on macOS; PowerShell on Windows. Both ship with the OS.

## Update

The launcher pins `0.4.2`. A new suite release updates the version and checksum in `launcher.mjs`.
`node launcher.mjs --print-path` prints the cached server path; `--version` prints the launcher
version.

## Security

- The download is verified against the SHA-256 in `launcher.mjs` before it is unpacked.
- The server runs as your user and reads only the data folders of the installed Yoraito tools.
- No Yoraito account, telemetry or remote API is involved.
