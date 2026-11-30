# Frequently Asked Questions

**NOTE: [Debugging](debugging.md#faqs) has its own FAQ documentation.**

## Syntax highlighting doesn't seem to work.

The default syntax highlighting for Go files is provided by a
[TextMate rule](https://github.com/worlpaker/go-syntax) embedded in VS Code,
not by this extension.

For accurate syntax highlighting (including generics support), we recommend enabling
[semantic highlighting](https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide)
by turning on [Gopls' `ui.semanticTokens` setting](settings.md#uisemantictokens).

```json
"gopls": { "ui.semanticTokens": true }
```

If you are experiencing issues with syntax highlighting, first check if you
are using semantic highlighting. In case you did not enable semantic highlighting,
report the issues to the [go-syntax](https://github.com/worlpaker/go-syntax)
project directly.

## Code formatting by this extension doesn't seem to work.

When you have multiple formatter extensions, be sure to set this
extension as the default formatter for go language.
```json5
"[go]": {
  "editor.defaultFormatter": "golang.go"
}
```

<a id="how-can-i-stop-the-extension-from-formatting-files-on-save"></a>
## How can I stop the extension from formatting files or modifying imports on save?

By default, this extension enables two separate on-save actions for Go files:

* **Formatting (`editor.formatOnSave`)** formats your Go code on save.
* **Organizing imports (`editor.codeActionsOnSave` → `source.organizeImports`)** sorts imports, adds missing imports, and **removes unused imports** on save. (In Go, unused imports are compile errors. If you import a package solely for its side effects, use a blank identifier such as `import _ "github.com/lib/pq"` so it is not removed.)

These defaults are configured via [language-specific editor settings](https://code.visualstudio.com/docs/configure/settings#_language-specific-editor-settings) (`[go]`), which **take precedence over global User and Workspace editor settings**. Disabling `editor.formatOnSave` globally will not disable it for Go files.

To disable or customize them for Go files, use either of the following:

* **Settings UI:** Open Settings (`Ctrl+,` or `Cmd+,`) and search `@lang:go onSave` (or run `Preferences: Configure Language Specific Settings...` and select `Go`).
* **Settings JSON:** Run `Preferences: Open User Settings (JSON)` and add:

```json5
"[go]": {
        "editor.formatOnSave": false,
        "editor.codeActionsOnSave": {
            "source.organizeImports": "never"
        }
}
```

You can also disable only one of the two (for example, keep formatting on save while setting `"source.organizeImports": "never"`).

This default was chosen to help users follow Go conventions and catch unused-import compile errors early. However, because `[go]` language-specific defaults override global settings, they can still surprise users new to Go. See the following issues for ongoing discussion:

  * [`editor.formatOnSave` and `editor.codeActionsOnSave`](https://github.com/golang/vscode-go/issues/1815)
  * [`editor.suggest.snippetsPreventQuickSuggestions`](https://github.com/golang/vscode-go/issues/1805)

**Tips:**

* **Save once without edits:** To keep on-save formatting/import organization enabled normally, but save a file as-is without running formatters or `codeActionsOnSave`, run **`File: Save without Formatting`** (`Cmd+K S` on macOS, `Ctrl+K S` on Windows/Linux).
* **Stale missing-package errors:** If `gopls` does not yet recognize a newly installed package, you do not need to save and restart VS Code — run **`Go: Restart Language Server`** from the Command Palette instead (see [Troubleshooting](troubleshooting.md#restart-gopls)).

<!-- Topics
  * Help! The extension does not find 'go'.
  * Intellisense is not working!
  * Should I configure GOROOT/GOPATH?
  * How can I work with multiple modules?
  * How can I use my own formatter?
  * How can I work with build tags?
  * What is gopls?
  * Does the extension work on WSL? How?
  * Does the extension work on browser-based editors?
  * Can I contribute to share my snippets?
  * What is the extension's Go version support policy?
  ...
-->