---
name: Bug report
about: Create a report to help us improve
title: ''
labels: ''
assignees: ''

---
<!--
Before filing an issue, please review our troubleshooting guides:
* [Troubleshooting problems with debugging](https://github.com/golang/vscode-go/wiki/debugging#troubleshooting)
* [Troubleshooting other problems](https://github.com/golang/vscode-go/wiki/troubleshooting)

For asking questions, see:
- [Stack Overflow](https://stackoverflow.com/questions/tagged/go+visual-studio-code)
- [GitHub Discussions (Help)](https://github.com/golang/vscode-go/discussions/categories/help)
- [`#vscode` channel in Gophers Slack](https://gophers.slack.com/archives/C2B4L99RS) (invite: https://invite.slack.golangbridge.org)

Please answer these questions before submitting your issue. Thanks!
-->

### What version of Go, VS Code & VS Code Go extension are you using?
<details><summary>Version Information</summary><br>

* Run `go version` to get version of Go from _the VS Code integrated terminal_.
	- <Paste go version here>
* Run `gopls -v version` to get version of Gopls from _the VS Code integrated terminal_.
	- <Paste gopls version here>
* Run `code -v` or `code-insiders -v` to get version of VS Code or VS Code Insiders.
	- <Paste VS Code version here>
* Check your installed extensions to get the version of the VS Code Go extension
	- <Paste Go extension version here>
* Run Ctrl+Shift+P (Cmd+Shift+P on Mac OS) > `Go: Locate Configured Go Tools` command.
	- <Paste the output here>
</details>

### Share the Go related settings you have added/edited

Run `Preferences: Open Settings (JSON)` command to open your settings.json file.
Share all the settings with the `go.`, `"[go]"`, or `gopls` prefixes.

### Describe the bug
A clear and concise description of what the bug is, and what you expected to happen.

### Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. See error

### Logs or stack trace (if applicable)

If `gopls` crashed or failed to start, please attach the stack trace or error messages from the `gopls (server)` output channel (see [how to collect extension and `gopls` logs](https://github.com/golang/vscode-go/wiki/troubleshooting#collect-gopls-information)).

> **Note:** Logs may contain sensitive information about your codebase (such as file paths or source code). Please review and redact them before sharing.

<details><summary>Logs / stack trace</summary>

```
<Paste logs or stack trace here>
```
</details>

### Screenshots or recordings
If applicable, add screenshots or recordings to help explain your problem.
