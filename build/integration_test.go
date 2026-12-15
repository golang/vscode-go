// Copyright 2025 The Go Authors. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package integration_test

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
)

func TestIntegration(t *testing.T) {
	dir, err := os.Getwd()
	if err != nil {
		t.Fatalf("failed to read current dir: %v", err)
	}

	dockerCmd := "docker"
	if _, err := exec.LookPath("docker"); err != nil {
		if _, err := exec.LookPath("podman"); err == nil {
			dockerCmd = "podman"
		}
	}

	// Build docker image.
	// TODO(hxjiang): use Go in PATH instead of env GOVERSION. LUCI will prepare
	// the Go in different version so vscode-go test don't need to worry.
	var imageID string
	{
		// The built image ID will be written to this file.
		imageIDFile := filepath.Join(t.TempDir(), "image-id")
		buildArgs := []string{"build"}
		if os.Getenv("GO_BUILDER_NAME") != "" {
			// Caching the layers is slow on the builders and they're ephemeral
			// so the cahing does nothing anyways, so don't cache layers on builders.
			buildArgs = append(buildArgs, "--layers=false")
		}
		buildArgs = append(buildArgs, "--iidfile", imageIDFile, "-f", "./build/Dockerfile", ".")
		dockerBuild := exec.Command(dockerCmd, buildArgs...)
		// The docker build must be executed at the root of the vscode-go repository
		// to ensure the entire repository is copied into the image.
		dockerBuild.Dir = filepath.Dir(dir)
		buildLog, err := dockerBuild.CombinedOutput()
		if err != nil {
			t.Fatalf("failed to build docker image: %v\n%s", err, buildLog)
		}
		iidBytes, err := os.ReadFile(imageIDFile)
		if err != nil {
			t.Fatalf("failed to read built image ID: %v\n%s", err, buildLog)
		}
		imageID = strings.TrimSpace(string(iidBytes))
	}

	// Cleanup the image if built successfully.
	defer func() {
		dockerRmi := exec.Command(dockerCmd, "rmi", "-f", imageID)
		output, err := dockerRmi.CombinedOutput()
		if err != nil {
			t.Errorf("failed to remove image %v", imageID)
		}
		t.Logf("image cleanup log:\n%s\n", output)
	}()

	// Run tests using previous build docker image.
	//
	// Coloring is disabled for integration tests but preserved for manual
	// triggers.
	// Use "npm config set color false" to disable npm color output globally,
	// and because we cannot access the Mocha command directly in this script,
	// we use env "FORCE_COLOR=0" to disable its color output.
	script := `set -e;

npm config set color false;
npm ci;

echo "**** Set up virtual display ****";
/usr/bin/Xvfb :99 -screen 0 1024x768x24 > /dev/null 2>&1 &
trap "kill \"\$(jobs -p)\"" EXIT;
export DISPLAY=:99;
sleep 3;

echo "**** Run settings generator ****";
go run ./tools/generate.go -w=false -gopls=true;

echo "**** Test build ****";
npm run compile;

echo "**** Run Go tests ****";
go test ./...;

echo "**** Run test ****";
FORCE_COLOR=0 npm run unit-test;
FORCE_COLOR=0 npm test --silent;

echo "**** Run lint ****";
npm run lint`
	// For debug tests, we need ptrace.
	cmd := exec.Command(dockerCmd, "run", "--cap-add", "SYS_PTRACE", "--shm-size=8G", "--workdir=/workspace/extension", "--entrypoint", "/bin/bash", imageID, "-c", script)
	output, err := cmd.CombinedOutput()
	t.Logf("integration test log:\n%s\n", output)
	if err != nil {
		t.Errorf("failed to run integration test in docker: %v", err)
	}
}
