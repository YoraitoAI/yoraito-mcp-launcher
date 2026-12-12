# Yoraito finance tools

The `yoraito` MCP server exposes the Yoraito finance tools installed on this computer. It starts
the released Claude Desktop suite, which carries Model Diff, Sync, Reporting, Tax, Recon, Cap Table
and Expenses.

- Every number comes from a tool result. Do not calculate a figure in the reply and present it as
  the tool's output.
- The tools read local data. Sync needs the Yoraito Sync app running. Expenses needs the Expenses
  daemon. Reporting, Tax, Recon and Cap Table keep their own local data.
- Proposals are not approvals. Expenses can only propose an expense; a person approves it in the
  Expenses app. Do not say an expense exists until the app shows it approved.
- Do not ask for or print passwords, API keys or client data. Use the tool result the user needs.
- The build is an alpha. Check every output before relying on it.
