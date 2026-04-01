import * as vscode from 'vscode';
import * as path from 'path';
import { spawn } from 'child_process';
import {
    LanguageClient,
    LanguageClientOptions,
    RevealOutputChannelOn,
    ServerOptions,
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;

function resolveServerPath(context: vscode.ExtensionContext): string | undefined {
    const configured = vscode.workspace.getConfiguration('ctrl.lsp').get<string>('serverPath');
    if (configured && configured.trim().length > 0) {
        return configured;
    }
    const root = context.extensionUri.fsPath;
    const candidate = path.join(root, '..', '..', 'target', 'debug', 'lsp-server');
    return candidate;
}

export function activate(context: vscode.ExtensionContext): void {
    const output = vscode.window.createOutputChannel('Controlayer DSL');
    output.appendLine('Controlayer DSL extension activating...');

    const serverPath = resolveServerPath(context);
    const serverOptions: ServerOptions = async () => {
        if (!serverPath) {
            throw new Error('Unable to resolve Controlayer LSP server path.');
        }
        output.appendLine(`Launching LSP server: ${serverPath}`);
        return spawn(serverPath, [], { cwd: path.dirname(serverPath) });
    };

    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ language: 'ctrl' }],
        outputChannel: output,
        revealOutputChannelOn: RevealOutputChannelOn.Never,
    };

    client = new LanguageClient('controlayerLsp', 'Controlayer DSL LSP', serverOptions, clientOptions);
    client.start().catch(err => {
        vscode.window.showErrorMessage(`Failed to start Controlayer LSP: ${err}`);
        output.appendLine(String(err));
    });

    const disposable = vscode.commands.registerCommand('ctrl.showWelcome', () => {
        vscode.window.showInformationMessage('Controlayer DSL LSP is active (syntax + diagnostics).');
    });

    context.subscriptions.push(output, disposable);
}

export function deactivate(): Thenable<void> | undefined {
    if (client) {
        return client.stop();
    }
    return undefined;
}