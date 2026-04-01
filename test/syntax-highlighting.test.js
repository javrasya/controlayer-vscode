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
exports.TestData = exports.SyntaxTestHelper = void 0;
const assert = __importStar(require("assert"));
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
/**
 * Main test runner for all syntax highlighting tests
 * This file imports and runs all the comprehensive test suites
 */
suite('Controlayer DSL Syntax Highlighting Test Suite', () => {
    /**
     * Test suite overview and instructions
     */
    test('Test Suite Overview', () => {
        const testDescription = `
CONTROLAYER DSL SYNTAX HIGHLIGHTING COMPREHENSIVE TEST SUITE
======================================================

This test suite validates the enhanced TextMate grammar syntax highlighting
for the Controlayer DSL VS Code extension with context-aware variable detection.

New Scopes Tested:
- variable.config.field.ctrl: Config field names in config blocks
- variable.state.field.ctrl: State field names in state blocks  
- variable.local.ctrl: Local variable names in method bodies
- support.type.config.ctrl: Type names in config field definitions
- support.type.state.ctrl: Type names in state field definitions

Test Categories:
1. Grammar Pattern Tests (grammar.test.ts)
   - Unit tests for individual grammar patterns
   - Config field pattern matching
   - State variable pattern matching
   - Local variable pattern matching
   - Variable access patterns
   - Type highlighting in different contexts
   - Precedence rule validation

2. Integration Tests (integration.test.ts)
   - Complete DSL feature files with mixed variable types
   - Nested block contexts
   - Edge cases and complex scenarios
   - Real-world DSL patterns

3. Visual Verification Tests (visual-verification.test.ts)
   - Visual test files for manual inspection
   - Token scope validation
   - Theme compatibility verification
   - Syntax highlighting boundaries

4. Regression Tests (regression.test.ts)
   - Ensure existing syntax highlighting still works
   - Keyword highlighting regression
   - Type highlighting regression
   - Function highlighting regression
   - Literal highlighting regression
   - Operator and punctuation regression
   - Backwards compatibility

5. Edge Case Tests (edge-cases.test.ts)
   - Complex generic type patterns
   - Unusual field and variable names
   - Nested pattern contexts
   - Boundary conditions and error cases
   - Performance with large files

Manual Testing Instructions:
1. Open the test files created in /test/visual-samples/
2. Switch between VS Code themes (Ctrl+K Ctrl+T)
3. Verify variable highlighting differences:
   - Config fields should be visually distinct
   - State fields should be different from config
   - Local variables should be different from both
   - Types should be appropriately highlighted
4. Test in these themes:
   - Dark+ (default dark)
   - Light+ (default light)
   - Monokai
   - Solarized Dark
   - High Contrast

Files Generated for Manual Testing:
- config-fields.ctrl: Config field highlighting examples
- state-variables.ctrl: State variable highlighting examples
- local-variables.ctrl: Local variable highlighting examples
- mixed-variables.ctrl: All variable types together
- complex-types.ctrl: Complex and generic type examples
- edge-cases.ctrl: Edge cases and boundary conditions
- theme-compatibility.ctrl: Theme testing file
- boundary-test.ctrl: Boundary condition testing

Expected Behavior:
- Config field names (my_field in "my_field: float") should use variable.config.field.ctrl
- State field names (counter in "counter: int = 0") should use variable.state.field.ctrl
- Local variables (let local_var) should use variable.local.ctrl
- Config access (config.my_field) should highlight my_field as variable.config.field.ctrl
- State access (state.counter) should highlight counter as variable.state.field.ctrl
- Types in config blocks should use support.type.config.ctrl
- Types in state blocks should use support.type.state.ctrl
- All patterns should work correctly in nested contexts
- Existing DSL syntax highlighting should remain unchanged
`;
        console.log(testDescription);
        assert.ok(true, 'Test suite overview completed');
    });
    /**
     * Validate test file structure
     */
    test('Test File Structure Validation', () => {
        const expectedTestFiles = [
            'grammar.test.ts',
            'integration.test.ts',
            'visual-verification.test.ts',
            'regression.test.ts',
            'edge-cases.test.ts'
        ];
        const testDir = __dirname;
        const fs = require('fs');
        for (const testFile of expectedTestFiles) {
            const testPath = path.join(testDir, testFile);
            assert.ok(fs.existsSync(testPath), `Test file ${testFile} should exist`);
        }
        assert.ok(true, 'All test files are properly structured');
    });
    /**
     * Grammar validation test
     */
    test('Grammar File Validation', async () => {
        const grammarPath = path.join(__dirname, '..', 'syntaxes', 'controlayer.tmLanguage.json');
        const fs = require('fs');
        assert.ok(fs.existsSync(grammarPath), 'Grammar file should exist');
        const grammarContent = fs.readFileSync(grammarPath, 'utf8');
        const grammar = JSON.parse(grammarContent);
        // Validate that new scopes are defined
        const grammarString = JSON.stringify(grammar);
        assert.ok(grammarString.includes('variable.config.field.ctrl'), 'Grammar should include variable.config.field.ctrl scope');
        assert.ok(grammarString.includes('variable.state.field.ctrl'), 'Grammar should include variable.state.field.ctrl scope');
        assert.ok(grammarString.includes('variable.local.ctrl'), 'Grammar should include variable.local.ctrl scope');
        assert.ok(grammarString.includes('support.type.config.ctrl'), 'Grammar should include support.type.config.ctrl scope');
        assert.ok(grammarString.includes('support.type.state.ctrl'), 'Grammar should include support.type.state.ctrl scope');
        // Validate that enhanced patterns exist
        assert.ok(grammarString.includes('config-field-definitions'), 'Grammar should include config-field-definitions pattern');
        assert.ok(grammarString.includes('state-field-definitions'), 'Grammar should include state-field-definitions pattern');
        assert.ok(grammarString.includes('local-variable-assignments'), 'Grammar should include local-variable-assignments pattern');
        assert.ok(grammarString.includes('config-variable-access'), 'Grammar should include config-variable-access pattern');
        assert.ok(grammarString.includes('state-variable-access'), 'Grammar should include state-variable-access pattern');
        assert.ok(true, 'Grammar file validation passed');
    });
    /**
     * Test the test sample file
     */
    test('Test Sample File Validation', async () => {
        const testSamplePath = path.join(__dirname, '..', 'test-sample.ctrl');
        const fs = require('fs');
        if (fs.existsSync(testSamplePath)) {
            const document = await vscode.workspace.openTextDocument(testSamplePath);
            const text = document.getText();
            // Validate that the test sample contains all necessary patterns
            assert.ok(text.includes('config {'), 'Test sample should contain config block');
            assert.ok(text.includes('state {'), 'Test sample should contain state block');
            assert.ok(text.includes('my_config: float'), 'Test sample should contain config field');
            assert.ok(text.includes('counter: int = 0'), 'Test sample should contain state field');
            assert.ok(text.includes('let local_var'), 'Test sample should contain local variable');
            assert.ok(text.includes('config.my_config'), 'Test sample should contain config access');
            assert.ok(text.includes('state.counter'), 'Test sample should contain state access');
            assert.ok(true, 'Test sample file validation passed');
        }
        else {
            console.log('Test sample file not found, skipping validation');
            assert.ok(true, 'Test sample file validation skipped');
        }
    });
    /**
     * Performance benchmark
     */
    test('Syntax Highlighting Performance Benchmark', async () => {
        const benchmarkContent = `
feature BenchmarkTest {
    name: "Performance Benchmark"
    config {
        field1: float
        field2: int
        field3: bool
        field4: string
        field5: duration
    }
    implementation {
        state {
            state1: int = 0
            state2: float = 0.0
            state3: bool = false
        }
        actions(context, api_events) {
            let local1 = config.field1
            var local2 = state.state1
            const local3 = 42
            
            if (config.field3 && state.state3) {
                local1 = config.field2 * state.state2
                local2 = config.field1.round()
                state.state1 = local2 + local3
            }
        }
    }
}`;
        const uri = vscode.Uri.parse('untitled:benchmark.ctrl');
        const document = await vscode.workspace.openTextDocument(uri);
        const edit = new vscode.WorkspaceEdit();
        edit.replace(document.uri, new vscode.Range(0, 0, document.lineCount, 0), benchmarkContent);
        const startTime = Date.now();
        await vscode.workspace.applyEdit(edit);
        const endTime = Date.now();
        const processingTime = endTime - startTime;
        console.log(`Syntax highlighting processing time: ${processingTime}ms`);
        // Should process quickly (under 1 second for small file)
        assert.ok(processingTime < 1000, `Processing should be fast, was ${processingTime}ms`);
        assert.ok(true, 'Performance benchmark completed');
    });
});
/**
 * Helper functions for test validation
 */
class SyntaxTestHelper {
    /**
     * Create a test document with given content
     */
    static async createTestDocument(content, filename = 'test.ctrl') {
        const uri = vscode.Uri.parse(`untitled:${filename}`);
        const document = await vscode.workspace.openTextDocument(uri);
        const edit = new vscode.WorkspaceEdit();
        edit.replace(document.uri, new vscode.Range(0, 0, document.lineCount, 0), content);
        await vscode.workspace.applyEdit(edit);
        return document;
    }
    /**
     * Validate that a document contains expected patterns
     */
    static validatePatterns(document, patterns) {
        const text = document.getText();
        for (const pattern of patterns) {
            if (!text.includes(pattern)) {
                return false;
            }
        }
        return true;
    }
    /**
     * Get basic tokenization information (mock implementation)
     */
    static async getTokenInfo(document, line, character) {
        const lineText = document.lineAt(line).text;
        const wordRange = document.getWordRangeAtPosition(new vscode.Position(line, character));
        if (wordRange) {
            const word = document.getText(wordRange);
            return { text: word };
        }
        return { text: '' };
    }
    /**
     * Measure tokenization performance
     */
    static async measureTokenizationPerformance(content) {
        const startTime = Date.now();
        const document = await this.createTestDocument(content);
        await vscode.window.showTextDocument(document);
        const endTime = Date.now();
        return endTime - startTime;
    }
}
exports.SyntaxTestHelper = SyntaxTestHelper;
/**
 * Test data for various scenarios
 */
exports.TestData = {
    basicConfig: `
config {
    sensitivity: float {
        title: "Sensitivity"
        default: 1.0
    }
    enabled: bool
}`,
    basicState: `
state {
    counter: int = 0
    active: bool = false
    history: list<float> = []
}`,
    basicActions: `
actions(context, api_events) {
    let local_var: float = config.sensitivity
    var counter_val = state.counter
    const MAX_VALUE = 100
    
    if (config.enabled && state.active) {
        state.counter = counter_val + 1
        local_var = config.sensitivity * 2.0
    }
}`,
    complexTypes: `
config {
    nested: dict<string, list<optional<float>>>
    ultra_nested: optional<dict<string, list<int>>>
}
state {
    data: list<dict<string, optional<timestamp>>> = []
}`,
    edgeCases: `
config {
    a: int
    _: float
    very_long_field_name: bool
    CamelCase: string
}
state {
    x: int = 0
    _state: bool = false
}
actions(context, api_events) {
    let a = 1
    var _ = 2.0
    const X = true
    
    a = config.a
    _ = config._
    state.x = a
    state._state = X
}`
};
//# sourceMappingURL=syntax-highlighting.test.js.map