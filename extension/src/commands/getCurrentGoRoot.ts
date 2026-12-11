/*---------------------------------------------------------
 * Copyright 2022 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

import * as vscode from 'vscode';

import { CommandFactory } from '.';
import { GoPathCommandOptions } from './getCurrentGoPath';
import { getCurrentGoRoot as utilGetCurrentGoRoot } from '../utils/pathUtils';

export const getCurrentGoRoot: CommandFactory = () => {
	// When run from the Command Palette, VS Code passes no arguments, so
	// opts is undefined and the information message is shown as before.
	return (opts?: GoPathCommandOptions) => {
		const goroot = utilGetCurrentGoRoot();
		if (!opts?.silent) {
			vscode.window.showInformationMessage(`${goroot} is the current GOROOT.`);
		}
		return goroot;
	};
};
