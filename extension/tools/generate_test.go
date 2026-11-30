// Copyright 2026 The Go Authors. All rights reserved.
// Licensed under the MIT License.
// See LICENSE in the project root for license information.

package main

import (
	"bytes"
	"encoding/json"
	"strings"
	"testing"
)

func TestStripCommandLinks(t *testing.T) {
	tests := []struct {
		name string
		in   string
		want string
	}{
		{
			name: "plain text",
			in:   "No links here.",
			want: "No links here.",
		},
		{
			name: "https link unchanged",
			in:   "See the [FAQ](https://github.com/golang/vscode-go/wiki/faq#section).",
			want: "See the [FAQ](https://github.com/golang/vscode-go/wiki/faq#section).",
		},
		{
			name: "command link with encoded query",
			in:   "Open [Go on-save settings](command:workbench.action.openSettings?%5B%22%40lang%3Ago%20onSave%22%5D) or see the [FAQ](https://example.com/faq).",
			want: "Open Go on-save settings or see the [FAQ](https://example.com/faq).",
		},
		{
			name: "command link with title and inline code label",
			in:   "Run [`@lang:go`](command:workbench.action.openSettings?%5B%22%40lang%3Ago%22%5D \"Open Settings\") or [Reload](command:workbench.action.reloadWindow 'Reload').",
			want: "Run `@lang:go` or Reload.",
		},
		{
			name: "empty command ID left unchanged",
			in:   "Broken [b](command:).",
			want: "Broken [b](command:).",
		},
		{
			name: "bracketed text before command link",
			in:   "Use [go] then click [Settings](command:workbench.action.openSettings).",
			want: "Use [go] then click Settings.",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := stripCommandLinks(tt.in); got != tt.want {
				t.Errorf("stripCommandLinks(%q) = %q, want %q", tt.in, got, tt.want)
			}
		})
	}
}

func TestWritePropertyStripsCommandLinks(t *testing.T) {
	t.Run("markdown fields stripped", func(t *testing.T) {
		var b bytes.Buffer
		writeProperty(&b, "###", &Property{
			name:                       "go.example",
			Type:                       "object",
			MarkdownDescription:        "Open [Go on-save settings](command:workbench.action.openSettings?%5B%22%40lang%3Ago%20onSave%22%5D) or [FAQ](https://example.com/faq).",
			MarkdownDeprecationMessage: "Use [New Setting](command:workbench.action.openSettings?%5B%22new%22%5D).",
			Enum:                       []any{"a"},
			MarkdownEnumDescriptions:   []string{"Pick [Option A](command:my.cmd)."},
			Properties: map[string]*Property{
				"sub": {
					Type:                       "boolean",
					MarkdownDescription:        "Sub [Link](command:my.sub).",
					MarkdownDeprecationMessage: "Old [Sub](command:my.old).",
				},
			},
		})

		got := b.String()
		if strings.Contains(got, "command:") {
			t.Fatalf("writeProperty left command: URI in output:\n%s", got)
		}
		for _, want := range []string{
			"Open Go on-save settings or [FAQ](https://example.com/faq).",
			"Use New Setting.",
			"* `a`: Pick Option A.",
			"Old Sub.",
			"Sub Link.",
		} {
			if !strings.Contains(got, want) {
				t.Errorf("writeProperty output missing %q:\n%s", want, got)
			}
		}
	})

	t.Run("plain non-markdown fields untouched", func(t *testing.T) {
		var b bytes.Buffer
		writeProperty(&b, "###", &Property{
			name:               "go.plain",
			Type:               "string",
			Description:        "Literal [A](command:my.cmd).",
			DeprecationMessage: "Literal [B](command:my.cmd).",
			Enum:               []any{"x"},
			EnumDescriptions:   []string{"Literal [C](command:my.cmd)."},
		})

		got := b.String()
		for _, want := range []string{
			"Literal [A](command:my.cmd).",
			"Literal [B](command:my.cmd).",
			"* `x`: Literal [C](command:my.cmd).",
		} {
			if !strings.Contains(got, want) {
				t.Errorf("plain field unexpectedly modified; missing %q in:\n%s", want, got)
			}
		}
	})
}

func TestWriteGoplsAndDebugStripCommandLinks(t *testing.T) {
	var goplsBuf bytes.Buffer
	writeGoplsSettingsSection(&goplsBuf, &Property{
		MarkdownDescription: "See [Settings](command:workbench.action.openSettings?%5B%22gopls%22%5D).",
		Properties: map[string]*Property{
			"opt": {
				Type:                "boolean",
				MarkdownDescription: "Toggle [Opt](command:my.opt).",
			},
		},
	})
	if got := goplsBuf.String(); strings.Contains(got, "command:") || !strings.Contains(got, "See Settings.") || !strings.Contains(got, "Toggle Opt.") {
		t.Errorf("unexpected writeGoplsSettingsSection output:\n%s", got)
	}

	gotDebug := describeDebugProperty(&Property{
		Type:                       "string",
		MarkdownDescription:        "Configure [Debug](command:my.debug).",
		MarkdownDeprecationMessage: "Replaced by [New](command:my.new).",
	})
	if strings.Contains(gotDebug, "command:") || !strings.Contains(gotDebug, "Configure Debug.") || !strings.Contains(gotDebug, "Replaced by New.") {
		t.Errorf("unexpected describeDebugProperty output:\n%s", gotDebug)
	}
}

func TestWriteConfigurationDefaultsSection(t *testing.T) {
	var b bytes.Buffer
	writeConfigurationDefaultsSection(&b, map[string]any{
		"[go]": map[string]any{
			"editor.formatOnSave": true,
			"editor.codeActionsOnSave": map[string]any{
				"source.organizeImports": "explicit",
			},
		},
		"example.htmlChars": "a < b & c > d",
	})

	want := "## Default language-specific editor settings\n\n" +
		"This extension configures the following [language-specific editor settings](https://code.visualstudio.com/docs/configure/settings#_language-specific-editor-settings) by default. Language-specific defaults take precedence over global User and Workspace editor settings (for example, disabling `editor.formatOnSave` globally does not disable it for Go files).\n\n" +
		"```json\n" +
		"{\n" +
		"  \"[go]\": {\n" +
		"    \"editor.codeActionsOnSave\": {\n" +
		"      \"source.organizeImports\": \"explicit\"\n" +
		"    },\n" +
		"    \"editor.formatOnSave\": true\n" +
		"  },\n" +
		"  \"example.htmlChars\": \"a < b & c > d\"\n" +
		"}\n" +
		"```\n\n" +
		"To view or override these in the Settings UI, filter by `@lang:go` (for example, `@lang:go onSave`), or add a `\"[go]\"` block in `settings.json`. See the [FAQ](faq.md#how-can-i-stop-the-extension-from-formatting-files-or-modifying-imports-on-save) for details.\n"

	if got := b.String(); got != want {
		t.Errorf("writeConfigurationDefaultsSection mismatch:\ngot:\n%s\nwant:\n%s", got, want)
	}
}

func TestPackageJSONUnmarshalMixedConfigurationDefaults(t *testing.T) {
	const sample = `{
		"contributes": {
			"configurationDefaults": {
				"[go]": {
					"editor.formatOnSave": true
				},
				"files.autoSave": "off"
			}
		}
	}`
	var pkg PackageJSON
	if err := json.Unmarshal([]byte(sample), &pkg); err != nil {
		t.Fatalf("json.Unmarshal failed on mixed configurationDefaults: %v", err)
	}
	if pkg.Contributes.ConfigurationDefaults["files.autoSave"] != "off" {
		t.Errorf("files.autoSave = %v, want %q", pkg.Contributes.ConfigurationDefaults["files.autoSave"], "off")
	}
	goDefaults, ok := pkg.Contributes.ConfigurationDefaults["[go]"].(map[string]any)
	if !ok || goDefaults["editor.formatOnSave"] != true {
		t.Errorf("[go] defaults = %#v, want editor.formatOnSave=true", pkg.Contributes.ConfigurationDefaults["[go]"])
	}
}
