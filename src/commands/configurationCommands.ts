import * as vscode from 'vscode';

/**
 * Reset all Controlayer workspace settings to their default values
 */
async function resetConfiguration() {
    const selection = await vscode.window.showWarningMessage(
        'Are you sure you want to reset all Controlayer workspace settings to their default values?',
        { modal: true },
        'Reset Workspace Settings'
    );

    if (selection === 'Reset Workspace Settings') {
        try {
            const config = vscode.workspace.getConfiguration('ctrl');
            const controlayerPackageJson = vscode.extensions.getExtension('controlayer.controlayer-dsl')?.packageJSON;
            const properties = controlayerPackageJson?.contributes?.configuration?.properties;

            if (!properties) {
                vscode.window.showErrorMessage('Could not read Controlayer configuration properties from package.json.');
                return;
            }

            const promises = Object.keys(properties).map(key => {
                const settingKey = key.replace('ctrl.', '');
                // Setting value to 'undefined' resets it to the default
                return config.update(settingKey, undefined, vscode.ConfigurationTarget.Workspace);
            });

            await Promise.all(promises);
            vscode.window.showInformationMessage('Controlayer workspace settings have been reset to defaults.');
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`Failed to reset Controlayer configuration: ${message}`);
        }
    }
}

/**
 * Export all effective Controlayer settings to a JSON file
 */
async function exportConfiguration() {
    const saveUri = await vscode.window.showSaveDialog({
        defaultUri: vscode.workspace.workspaceFolders?.[0]?.uri,
        filters: {
            'JSON': ['json']
        },
        saveLabel: 'Export Controlayer Configuration'
    });

    if (!saveUri) {
        return; // User cancelled the dialog
    }

    try {
        const config = vscode.workspace.getConfiguration('ctrl');
        const controlayerPackageJson = vscode.extensions.getExtension('controlayer.controlayer-dsl')?.packageJSON;
        const properties = controlayerPackageJson?.contributes?.configuration?.properties;

        if (!properties) {
            vscode.window.showErrorMessage('Could not read Controlayer configuration properties from package.json.');
            return;
        }

        const effectiveConfig: { [key: string]: any } = {};
        for (const key in properties) {
            const settingKey = key.replace('ctrl.', '');
            effectiveConfig[settingKey] = config.get(settingKey);
        }

        const content = JSON.stringify({ 'ctrl': effectiveConfig }, null, 2);
        // Using vscode.workspace.fs for better cross-platform compatibility
        await vscode.workspace.fs.writeFile(saveUri, Buffer.from(content, 'utf8'));

        const selection = await vscode.window.showInformationMessage(
            `Controlayer configuration successfully exported to ${vscode.workspace.asRelativePath(saveUri)}.`,
            'Open File'
        );

        if (selection === 'Open File') {
            vscode.window.showTextDocument(saveUri);
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        vscode.window.showErrorMessage(`Failed to export Controlayer configuration: ${message}`);
    }
}

/**
 * Register all configuration-related commands
 */
export function registerConfigurationCommands(context: vscode.ExtensionContext) {
    context.subscriptions.push(
        vscode.commands.registerCommand('ctrl.resetConfig', resetConfiguration)
    );
    context.subscriptions.push(
        vscode.commands.registerCommand('ctrl.exportConfig', exportConfiguration)
    );
    
    // Also register the working LSP toggle command (doesn't need LSP client)
    context.subscriptions.push(
        vscode.commands.registerCommand('ctrl.toggleLSPFeatures', async () => {
            const config = vscode.workspace.getConfiguration('ctrl.lsp');
            const currentState = config.get<boolean>('enabled', true);
            
            await config.update('enabled', !currentState, vscode.ConfigurationTarget.Workspace);
            
            if (!currentState) {
                vscode.window.showInformationMessage('LSP features enabled. Restart may be required.');
            } else {
                vscode.window.showInformationMessage('LSP features disabled. Restart may be required.');
            }
        })
    );
}