/*---------------------------------------------------------
 * Copyright 2026 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

import assert from 'assert';
import { describe, it } from 'mocha';
import * as sinon from 'sinon';
import * as vscode from 'vscode';
import { getCurrentGoPath, getCurrentGoRoot } from '../../src/commands';
import { updateGoVarsFromConfig } from '../../src/goInstallTools';
import { MockExtensionContext } from '../mocks/MockContext';

// Tests for the go.gopath and go.goroot commands, in particular the
// `{ silent: true }` option used by other extensions to read the value
// without triggering an information message (golang/vscode-go#2516).
describe('go.gopath and go.goroot commands', function () {
	this.timeout(20000);

	let sandbox: sinon.SinonSandbox;
	let showInformationMessageStub: sinon.SinonStub;

	this.beforeAll(async () => {
		await updateGoVarsFromConfig({});
	});

	this.beforeEach(() => {
		sandbox = sinon.createSandbox();
		showInformationMessageStub = sandbox.stub(vscode.window, 'showInformationMessage');
	});

	this.afterEach(() => {
		sandbox.restore();
	});

	const cases = [
		{ name: 'go.gopath', factory: getCurrentGoPath, label: 'GOPATH' },
		{ name: 'go.goroot', factory: getCurrentGoRoot, label: 'GOROOT' }
	];

	for (const tc of cases) {
		it(`${tc.name} shows an information message by default`, () => {
			const cmd = tc.factory(MockExtensionContext.new(), {});
			const got = cmd();
			assert.strictEqual(typeof got, 'string');
			assert.ok(showInformationMessageStub.calledOnce, 'expected showInformationMessage to be called once');
			assert.ok(
				showInformationMessageStub.calledWith(sinon.match(`is the current ${tc.label}`)),
				`unexpected message: ${showInformationMessageStub.firstCall?.args[0]}`
			);
		});

		it(`${tc.name} with { silent: true } returns the value without a message`, () => {
			const cmd = tc.factory(MockExtensionContext.new(), {});
			const want = cmd();
			showInformationMessageStub.resetHistory();
			const got = cmd({ silent: true });
			assert.strictEqual(got, want);
			assert.ok(showInformationMessageStub.notCalled, 'expected no information message when silent');
		});

		it(`${tc.name} with { silent: false } still shows the message`, () => {
			const cmd = tc.factory(MockExtensionContext.new(), {});
			cmd({ silent: false });
			assert.ok(showInformationMessageStub.calledOnce);
		});
	}
});
