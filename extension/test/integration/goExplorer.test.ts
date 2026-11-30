/*---------------------------------------------------------
 * Copyright 2022 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import * as sinon from 'sinon';
import { commands, TreeItem, Uri, window, workspace } from 'vscode';
import { getGoConfig } from '../../src/config';

import { GoExplorerProvider } from '../../src/goExplorer';
import { getRequiredTools } from '../../src/goTools';
import { resolveHomeDir } from '../../src/utils/pathUtils';
import { MockExtensionContext } from '../mocks/MockContext';
import { poll } from './testutils';

suite('GoExplorerProvider', () => {
	const fixtureDir = path.join(__dirname, '../../../test/testdata/baseTest');
	const ctx = MockExtensionContext.new();
	let explorer: GoExplorerProvider;

	suiteSetup(async () => {
		explorer = GoExplorerProvider.setup(ctx);
		const uri = Uri.file(path.join(fixtureDir, 'test.go'));
		await workspace.openTextDocument(uri);
		await window.showTextDocument(uri);
	});

	suiteTeardown(() => {
		ctx.teardown();
	});

	// The GoExplorerProvider extends vscode.TreeDataProvider,
	// and presents tree view consisting of:
	//   + env (env variable tree)
	//      + GOENV
	//      + GOMOD
	//      + ....
	//   + tools (tools info tree)
	//      + various tools
	//      + ....
	// The ordering of children is deterministric. Env tree comes
	// before Tools tree in the current implementation.
	//
	// Env tree changes depending on the open file.
	// Tools tree is the list of tools used for the window and remains static.
	test('env tree', async () => {
		const [env] = await explorer.getChildren()!; // the first level has two children [env, tool]
		assert.strictEqual(env.label, 'env');
		assert.strictEqual(env.contextValue, 'go:explorer:envtree');
	});

	test('env tree items', async () => {
		const [env] = await explorer.getChildren()!;
		const items = (await explorer.getChildren(env)) as { key: string; value: string }[];
		for (const key of ['GOENV', 'GOTOOLCHAIN', 'GOMOD']) {
			const item = items.find((item) => item.key === key);
			assert(item, `missing ${key}: ${JSON.stringify(items)}`);
			if (key === 'GOMOD') {
				assert.strictEqual(resolveHomeDir(item.value), path.join(fixtureDir, 'go.mod'));
			}
		}
	});

	test('tools tree', async () => {
		const [, tools] = await explorer.getChildren()!;
		assert(tools.label === 'tools');
		assert.strictEqual(tools.contextValue, 'go:explorer:tools');
	});

	test('tools tree items', async () => {
		const allTools = getRequiredTools(getGoConfig());
		const expectTools = allTools.map((t) => t.name);
		const [, tools] = await explorer.getChildren()!;
		const items = (await explorer.getChildren(tools)) as TreeItem[];
		for (const idx in items) {
			assert(
				items[idx].label?.toString().startsWith(expectTools[idx]),
				`Unexpected tool tree item with label "${items[idx].label}"`
			);
		}
	});
});

suite('GoExplorerProvider visibility', () => {
	const fixtureDir = path.join(__dirname, '../../../test/testdata/baseTest');
	let ctx: ReturnType<typeof MockExtensionContext.new>;
	let sandbox: sinon.SinonSandbox;
	let executeCommandSpy: sinon.SinonSpy;
	let tmpDir: string;

	function lastShowExplorerValue(): boolean | undefined {
		const calls = executeCommandSpy
			.getCalls()
			.filter((c) => c.args[0] === 'setContext' && c.args[1] === 'go.showExplorer');
		return calls.length > 0 ? (calls[calls.length - 1].args[2] as boolean) : undefined;
	}

	setup(async () => {
		ctx = MockExtensionContext.new();
		sandbox = sinon.createSandbox();
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vscode-go-explorer-'));
		await commands.executeCommand('workbench.action.closeAllEditors');
		executeCommandSpy = sandbox.spy(commands, 'executeCommand');
	});

	teardown(async () => {
		ctx.teardown();
		sandbox.restore();
		await commands.executeCommand('workbench.action.closeAllEditors');
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	test('shows explorer only when a Go file is visible', async () => {
		GoExplorerProvider.setup(ctx);
		assert.strictEqual(lastShowExplorerValue(), false);

		const goDoc = await workspace.openTextDocument(Uri.file(path.join(fixtureDir, 'test.go')));
		await window.showTextDocument(goDoc);
		await poll(() => assert.strictEqual(lastShowExplorerValue(), true));

		const readme = path.join(tmpDir, 'README.md');
		fs.writeFileSync(readme, '# non-go\n');
		const readmeDoc = await workspace.openTextDocument(Uri.file(readme));
		await window.showTextDocument(readmeDoc);
		await poll(() => assert.strictEqual(lastShowExplorerValue(), false));

		await window.showTextDocument(goDoc);
		await poll(() => assert.strictEqual(lastShowExplorerValue(), true));

		await commands.executeCommand('workbench.action.closeAllEditors');
		await poll(() => assert.strictEqual(lastShowExplorerValue(), false));
	});
});
