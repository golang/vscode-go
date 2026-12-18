/*---------------------------------------------------------
 * Copyright 2022 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

import * as vscode from 'vscode';

import { CommandFactory } from '.';
import { getGoConfig } from '../config';
import { getCurrentGoPath as utilGetCurrentGoPath, getWorkspaceFolderPath } from '../util';

/**
 * Options accepted by the go.gopath and go.goroot commands when they are
 * invoked programmatically, e.g. by another extension via
 * vscode.commands.executeCommand('go.gopath', { silent: true }).
 */
export interface GoPathCommandOptions {
	/** If true, do not show the information message; only return the value. */
	silent?: boolean;
}

export const getCurrentGoPath: CommandFactory = () => {
	// When run from the Command Palette, VS Code passes no arguments, so
	// opts is undefined and the information message is shown as before.
	return (opts?: GoPathCommandOptions) => {
		const gopath = utilGetCurrentGoPath();
		if (opts?.silent) {
			return gopath;
		}

		let msg = `${gopath} is the current GOPATH.`;
		const wasInfered = getGoConfig()['inferGopath'];
		const root = getWorkspaceFolderPath(
			vscode.window.activeTextEditor && vscode.window.activeTextEditor.document.uri
		);

		// not only if it was configured, but if it was successful.
		if (wasInfered && root && root.indexOf(gopath) === 0) {
			const inferredFrom = vscode.window.activeTextEditor ? 'current folder' : 'workspace root';
			msg += ` It is inferred from ${inferredFrom}`;
		}

		vscode.window.showInformationMessage(msg);
		return gopath;
	};
};
