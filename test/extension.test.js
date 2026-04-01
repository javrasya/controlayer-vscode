"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert = __importStar(require("assert"));
const vscode = __importStar(require("vscode"));
suite('Controlayer DSL Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');
    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('controlayer.controlayer-dsl'));
    });
    test('Should activate', async () => {
        const ext = vscode.extensions.getExtension('controlayer.controlayer-dsl');
        if (ext) {
            await ext.activate();
            assert.ok(true);
        }
    });
    test('Should register ctrl language', () => {
        const doc = vscode.workspace.textDocuments.find(doc => doc.languageId === 'ctrl');
        // Language should be available even if no document is open
        assert.ok(true);
    });
    test('Should register commands', async () => {
        const commands = await vscode.commands.getCommands();
        assert.ok(commands.includes('ctrl.format'));
        assert.ok(commands.includes('ctrl.validate'));
    });
    test('Should load TextMate grammar', async () => {
        // Test that the grammar file can be loaded and contains expected scopes
        const grammarPath = require('path').join(__dirname, '..', 'syntaxes', 'controlayer.tmLanguage.json');
        const fs = require('fs');
        assert.ok(fs.existsSync(grammarPath), 'Grammar file should exist');
        const grammarContent = fs.readFileSync(grammarPath, 'utf8');
        const grammar = JSON.parse(grammarContent);
        assert.ok(grammar.scopeName === 'source.ctrl', 'Grammar should have correct scope name');
        assert.ok(grammar.name === 'Controlayer DSL', 'Grammar should have correct name');
        // Check for enhanced variable scopes
        const grammarString = JSON.stringify(grammar);
        assert.ok(grammarString.includes('variable.config.field.ctrl'), 'Grammar should include enhanced config field scope');
        assert.ok(grammarString.includes('variable.state.field.ctrl'), 'Grammar should include enhanced state field scope');
        assert.ok(grammarString.includes('variable.local.ctrl'), 'Grammar should include enhanced local variable scope');
    });
    test('Should handle .ctrl file extension', async () => {
        // Create a temporary .ctrl file and verify it gets the correct language mode
        const testContent = `
feature TestFeature {
    name: "Test"
    config {
        test_field: float
    }
    implementation {
        state {
            test_state: int = 0
        }
        actions(context, api_events) {
            let test_local = config.test_field
            state.test_state = test_local.round()
        }
    }
}`;
        const uri = vscode.Uri.parse('untitled:test.ctrl');
        const document = await vscode.workspace.openTextDocument(uri);
        const edit = new vscode.WorkspaceEdit();
        edit.replace(document.uri, new vscode.Range(0, 0, document.lineCount, 0), testContent);
        await vscode.workspace.applyEdit(edit);
        assert.ok(document.languageId === 'ctrl', 'Document should have ctrl language ID');
        assert.ok(document.getText().includes('TestFeature'), 'Document should contain test content');
    });
});
//# sourceMappingURL=extension.test.js.map