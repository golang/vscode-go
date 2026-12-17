module github.com/golang/vscode-go/extension

go 1.26.0

require (
	github.com/golang/vscode-go v0.61.0
	github.com/google/go-cmp v0.7.0
)

require github.com/google/pprof v0.0.0-20261213200306-ca7c90aa472b // indirect

require (
	golang.org/x/mod v0.44.0
	golang.org/x/sys v0.51.0 // indirect
	golang.org/x/telemetry v0.0.0-20261217152927-47859753eba0 // indirect
)

// For development, use the vscgo in the same repo.
// This go.mod file is excluded when packaging .vsix.
replace github.com/golang/vscode-go => ../
