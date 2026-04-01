import * as assert from 'assert';
import * as vscode from 'vscode';
import { EventEmitter } from 'events';

/**
 * Mock Python Bridge for isolated testing
 * Simulates the behavior of the real Python bridge without requiring Python processes
 */
class MockPythonBridge extends EventEmitter {
    private isReady = false;
    private mockDelay = 100; // Simulate network/process delay
    
    constructor(private outputChannel: vscode.OutputChannel) {
        super();
    }

    async initialize(): Promise<void> {
        // Simulate initialization delay
        await new Promise(resolve => setTimeout(resolve, this.mockDelay));
        this.isReady = true;
        this.outputChannel.appendLine('Mock Python parser service ready');
    }

    async getCompletions(sourceCode: string, line: number, column: number, triggerCharacter?: string) {
        if (!this.isReady) {
            await this.initialize();
        }

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, this.mockDelay / 2));

        const completions = this._generateMockCompletions(sourceCode, line, column, triggerCharacter);
        
        return {
            success: true,
            completions: completions,
            error: null
        };
    }

    async getHover(sourceCode: string, line: number, column: number) {
        if (!this.isReady) {
            await this.initialize();
        }

        await new Promise(resolve => setTimeout(resolve, this.mockDelay / 2));

        const hover = this._generateMockHover(sourceCode, line, column);
        
        return hover ? {
            success: true,
            content: hover.content,
            range: hover.range,
            error: null
        } : {
            success: false,
            content: null,
            range: null,
            error: null
        };
    }

    async getDiagnostics(sourceCode: string) {
        if (!this.isReady) {
            await this.initialize();
        }

        await new Promise(resolve => setTimeout(resolve, this.mockDelay));

        const diagnostics = this._generateMockDiagnostics(sourceCode);
        
        return {
            success: true,
            diagnostics: diagnostics,
            error: null
        };
    }

    async getDefinitions(sourceCode: string, line: number, column: number) {
        if (!this.isReady) {
            await this.initialize();
        }

        await new Promise(resolve => setTimeout(resolve, this.mockDelay / 2));

        const definitions = this._generateMockDefinitions(sourceCode, line, column);
        
        return {
            success: true,
            definitions: definitions,
            error: null
        };
    }

    async getDocumentSymbols(sourceCode: string) {
        if (!this.isReady) {
            await this.initialize();
        }

        await new Promise(resolve => setTimeout(resolve, this.mockDelay));

        const symbols = this._generateMockSymbols(sourceCode);
        
        return {
            success: true,
            symbols: symbols,
            error: null
        };
    }

    async findReferences(sourceCode: string, line: number, column: number) {
        if (!this.isReady) {
            await this.initialize();
        }

        await new Promise(resolve => setTimeout(resolve, this.mockDelay / 2));

        const references = this._generateMockReferences(sourceCode, line, column);
        
        return {
            success: true,
            references: references,
            error: null
        };
    }

    async validate(sourceCode: string) {
        if (!this.isReady) {
            await this.initialize();
        }

        await new Promise(resolve => setTimeout(resolve, this.mockDelay));

        const validation = this._generateMockValidation(sourceCode);
        
        return validation;
    }

    dispose(): void {
        this.isReady = false;
        this.outputChannel.appendLine('Mock Python bridge disposed');
    }

    // Mock generation methods
    private _generateMockCompletions(sourceCode: string, line: number, column: number, triggerCharacter?: string) {
        const completions = [];
        const lines = sourceCode.split('\n');
        const currentLine = lines[line] || '';
        const prefix = currentLine.substring(0, column);

        // Context-aware completion
        if (prefix.endsWith('context.') || triggerCharacter === '.' && prefix.includes('context')) {
            // Context method completions
            completions.push(
                {
                    label: 'is_firing',
                    kind: 'method',
                    detail: 'is_firing() -> bool',
                    documentation: 'Returns true if the user is currently firing',
                    insert_text: 'is_firing()',
                    signature: 'is_firing()'
                },
                {
                    label: 'is_adsing',
                    kind: 'method',
                    detail: 'is_adsing() -> bool', 
                    documentation: 'Returns true if the user is aiming down sights',
                    insert_text: 'is_adsing()',
                    signature: 'is_adsing()'
                },
                {
                    label: 'is_button_pressed',
                    kind: 'method',
                    detail: 'is_button_pressed(button: XButton) -> bool',
                    documentation: 'Returns true if the specified button was pressed',
                    insert_text: 'is_button_pressed(${1:XButton.A})',
                    signature: 'is_button_pressed(button: XButton)'
                },
                {
                    label: 'left_stick_position',
                    kind: 'method',
                    detail: 'left_stick_position() -> Tuple[float, float]',
                    documentation: 'Returns the position of the left stick',
                    insert_text: 'left_stick_position()',
                    signature: 'left_stick_position()'
                },
                {
                    label: 'vibrate',
                    kind: 'method',
                    detail: 'vibrate(left_speed: float, right_speed: float, duration: int)',
                    documentation: 'Vibrates the controller',
                    insert_text: 'vibrate(${1:0.5}, ${2:0.5}, ${3:1000})',
                    signature: 'vibrate(left_speed, right_speed, duration)'
                }
            );
        } else if (prefix.endsWith('config.') || prefix.includes('self.config.')) {
            // Config field completions
            const configFields = this._extractConfigFields(sourceCode);
            completions.push(...configFields.map(field => ({
                label: field.name,
                kind: 'property',
                detail: `${field.type}: ${field.name}`,
                documentation: field.title || `Configuration field ${field.name}`,
                signature: `${field.name}: ${field.type}`
            })));
        } else if (prefix.endsWith('state.') || prefix.includes('self.state.')) {
            // State variable completions
            const stateVars = this._extractStateVariables(sourceCode);
            completions.push(...stateVars.map(variable => ({
                label: variable.name,
                kind: 'variable',
                detail: `${variable.type}: ${variable.name}`,
                documentation: `State variable of type ${variable.type}`,
                signature: `${variable.name}: ${variable.type}`
            })));
        } else if (prefix.endsWith('XButton.')) {
            // XButton enum completions
            const xButtonMembers = [
                'A', 'B', 'X', 'Y', 'LEFT_BUMPER', 'RIGHT_BUMPER', 
                'DPAD_UP', 'DPAD_DOWN', 'DPAD_LEFT', 'DPAD_RIGHT',
                'LEFT_STICK', 'RIGHT_STICK', 'START', 'BACK'
            ];
            completions.push(...xButtonMembers.map(member => ({
                label: member,
                kind: 'enum_member',
                detail: `XButton.${member}`,
                documentation: `Xbox controller ${member} button`,
                insert_text: member
            })));
        } else {
            // General completions
            completions.push(
                // Built-in functions
                {
                    label: 'button_click',
                    kind: 'function',
                    detail: 'button_click(button: XButton) -> ButtonAction',
                    documentation: 'Generates a button click action',
                    insert_text: 'button_click(${1:XButton.A})',
                    signature: 'button_click(button: XButton)'
                },
                {
                    label: 'button_press',
                    kind: 'function',
                    detail: 'button_press(button: XButton) -> ButtonAction',
                    documentation: 'Starts pressing a button',
                    insert_text: 'button_press(${1:XButton.A})',
                    signature: 'button_press(button: XButton)'
                },
                {
                    label: 'len',
                    kind: 'function',
                    detail: 'len(collection) -> int',
                    documentation: 'Returns the length of a collection',
                    insert_text: 'len(${1:collection})',
                    signature: 'len(collection)'
                },
                {
                    label: 'pow',
                    kind: 'function',
                    detail: 'pow(base: float, exponent: float) -> float',
                    documentation: 'Calculates base raised to exponent',
                    insert_text: 'pow(${1:base}, ${2:exponent})',
                    signature: 'pow(base, exponent)'
                },
                // Keywords
                {
                    label: 'if',
                    kind: 'keyword',
                    detail: 'if statement',
                    documentation: 'Conditional execution',
                    insert_text: 'if (${1:condition}) {\n\t$0\n}'
                },
                {
                    label: 'for',
                    kind: 'keyword',
                    detail: 'for loop',
                    documentation: 'Iterate over collections',
                    insert_text: 'for ${1:item} in ${2:collection} {\n\t$0\n}'
                },
                {
                    label: 'yield',
                    kind: 'keyword',
                    detail: 'yield statement',
                    documentation: 'Yields an action or value',
                    insert_text: 'yield $0'
                },
                // Types
                {
                    label: 'int',
                    kind: 'type',
                    detail: 'int',
                    documentation: 'Signed integer values'
                },
                {
                    label: 'float',
                    kind: 'type',
                    detail: 'float',
                    documentation: 'Floating-point values'
                },
                {
                    label: 'bool',
                    kind: 'type',
                    detail: 'bool',
                    documentation: 'Boolean true/false values'
                },
                {
                    label: 'string',
                    kind: 'type',
                    detail: 'string',
                    documentation: 'Text string values'
                }
            );
        }

        return completions;
    }

    private _generateMockHover(sourceCode: string, line: number, column: number) {
        const lines = sourceCode.split('\n');
        const currentLine = lines[line] || '';
        
        // Simple word extraction
        let startCol = column;
        let endCol = column;
        
        while (startCol > 0 && /\w/.test(currentLine[startCol - 1])) {
            startCol--;
        }
        while (endCol < currentLine.length && /\w/.test(currentLine[endCol])) {
            endCol++;
        }
        
        if (startCol === endCol) return null;
        
        const word = currentLine.substring(startCol, endCol);
        
        // Generate hover content based on word
        const hoverContent = this._getHoverContent(word);
        
        if (hoverContent) {
            return {
                content: hoverContent,
                range: {
                    start_line: line,
                    start_column: startCol,
                    end_line: line,
                    end_column: endCol
                }
            };
        }
        
        return null;
    }

    private _generateMockDiagnostics(sourceCode: string): Array<{message: string, severity: string, line: number, column: number, code: string}> {
        const diagnostics: Array<{message: string, severity: string, line: number, column: number, code: string}> = [];
        const lines = sourceCode.split('\n');
        
        lines.forEach((line, index) => {
            // Check for common issues
            if (line.includes('button_click(') && !line.includes('yield')) {
                diagnostics.push({
                    message: 'Actions should be yielded. Use "yield button_click(...)"',
                    severity: 'warning',
                    line: index,
                    column: line.indexOf('button_click'),
                    code: 'missing-yield'
                });
            }
            
            if (line.includes(';;')) {
                diagnostics.push({
                    message: 'Double semicolon is not valid in Controlayer DSL',
                    severity: 'error',
                    line: index,
                    column: line.indexOf(';;'),
                    code: 'invalid-syntax'
                });
            }
        });
        
        return diagnostics;
    }

    private _generateMockDefinitions(_sourceCode: string, _line: number, _column: number): Array<{file_path: string, line: number, column: number, end_line: number, end_column: number}> {
        // Simple mock - return a definition at the beginning of the document
        return [{
            file_path: 'current',
            line: 0,
            column: 0,
            end_line: 0,
            end_column: 10
        }];
    }

    private _generateMockSymbols(sourceCode: string): Array<{name: string, kind: string, detail: string, line: number, column: number, end_line: number, end_column: number, children: any[]}> {
        const symbols: Array<{name: string, kind: string, detail: string, line: number, column: number, end_line: number, end_column: number, children: any[]}> = [];
        const lines = sourceCode.split('\n');
        
        lines.forEach((line, index) => {
            // Look for feature definitions
            const featureMatch = line.match(/feature\s+(\w+)\s*\{/);
            if (featureMatch && featureMatch[1]) {
                symbols.push({
                    name: featureMatch[1],
                    kind: 'class',
                    detail: 'Feature',
                    line: index,
                    column: line.indexOf(featureMatch[1]),
                    end_line: index,
                    end_column: line.indexOf(featureMatch[1]) + featureMatch[1].length,
                    children: []
                });
            }
            
            // Look for method definitions
            const methodMatch = line.match(/method\s+(\w+)\s*\(/);
            if (methodMatch && methodMatch[1]) {
                symbols.push({
                    name: methodMatch[1],
                    kind: 'method',
                    detail: 'Method',
                    line: index,
                    column: line.indexOf(methodMatch[1]),
                    end_line: index,
                    end_column: line.indexOf(methodMatch[1]) + methodMatch[1].length,
                    children: []
                });
            }
        });
        
        return symbols;
    }

    private _generateMockReferences(sourceCode: string, line: number, column: number) {
        // Simple mock - return a few reference locations
        return [
            {
                file_path: 'current',
                line: 5,
                column: 10,
                end_line: 5,
                end_column: 20,
                context: 'reference context'
            },
            {
                file_path: 'current', 
                line: 15,
                column: 5,
                end_line: 15,
                end_column: 15,
                context: 'another reference'
            }
        ];
    }

    private _generateMockValidation(sourceCode: string) {
        const errors = [];
        const warnings = [];
        
        // Simple validation checks
        if (!sourceCode.includes('feature')) {
            errors.push({
                message: 'No feature definition found',
                line: 0,
                column: 0
            });
        }
        
        if (sourceCode.includes('button_click(') && !sourceCode.includes('yield')) {
            warnings.push({
                message: 'Consider using yield with actions',
                line: 0,
                column: 0,
                severity: 'warning'
            });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors,
            warnings: warnings
        };
    }

    private _extractConfigFields(sourceCode: string) {
        const fields = [];
        const lines = sourceCode.split('\n');
        let inConfig = false;
        
        lines.forEach(line => {
            if (line.includes('config {')) {
                inConfig = true;
                return;
            }
            if (inConfig && line.includes('}')) {
                inConfig = false;
                return;
            }
            
            if (inConfig) {
                const fieldMatch = line.match(/(\w+):\s*(\w+(?:<[^>]*>)?)/);
                if (fieldMatch) {
                    const titleMatch = sourceCode.match(new RegExp(`${fieldMatch[1]}:.*?title:\\s*"([^"]*)"`, 's'));
                    fields.push({
                        name: fieldMatch[1],
                        type: fieldMatch[2],
                        title: titleMatch ? titleMatch[1] : null
                    });
                }
            }
        });
        
        return fields;
    }

    private _extractStateVariables(sourceCode: string) {
        const variables = [];
        const lines = sourceCode.split('\n');
        let inState = false;
        
        lines.forEach(line => {
            if (line.includes('state {')) {
                inState = true;
                return;
            }
            if (inState && line.includes('}')) {
                inState = false;
                return;
            }
            
            if (inState) {
                const varMatch = line.match(/(\w+):\s*(\w+(?:<[^>]*>)?)\s*=/);
                if (varMatch) {
                    variables.push({
                        name: varMatch[1],
                        type: varMatch[2]
                    });
                }
            }
        });
        
        return variables;
    }

    private _getHoverContent(word: string): string | null {
        const hoverMap: { [key: string]: string } = {
            'is_firing': '**is_firing() -> bool**\n\nReturns true if the user is currently firing (right trigger pressed)',
            'is_adsing': '**is_adsing() -> bool**\n\nReturns true if the user is aiming down sights (left trigger pressed)',
            'button_click': '**button_click(button: XButton) -> ButtonAction**\n\nGenerates a button click action',
            'len': '**len(collection) -> int**\n\nReturns the length of a collection or string',
            'pow': '**pow(base: float, exponent: float) -> float**\n\nCalculates base raised to exponent',
            'feature': '**Feature Definition**\n\nDefines a Controlayer DSL feature block',
            'config': '**Configuration Block**\n\nDefines user-configurable parameters',
            'implementation': '**Implementation Block**\n\nContains the feature runtime logic',
            'state': '**State Block**\n\nDefines typed state variables',
            'on_tick': '**Main Execution Method**\n\nCalled every game tick to process input',
            'method': '**Method Definition**\n\nDefines a reusable method',
            'if': '**Conditional Statement**\n\nExecutes code based on a boolean condition',
            'for': '**For Loop**\n\nIterates over collections',
            'yield': '**Yield Statement**\n\nYields an action or value'
        };
        
        return hoverMap[word] || null;
    }

    // Utility methods for testing
    setMockDelay(delay: number) {
        this.mockDelay = delay;
    }

    simulateError(shouldError: boolean) {
        // For testing error scenarios
        if (shouldError) {
            throw new Error('Mock Python bridge error');
        }
    }
}

/**
 * Tests for the Mock Python Bridge
 * Ensures the mock behaves correctly for isolated testing
 */
suite('Mock Python Bridge Tests', () => {
    let mockBridge: MockPythonBridge;
    let outputChannel: vscode.OutputChannel;
    
    setup(() => {
        outputChannel = vscode.window.createOutputChannel('Mock Bridge Test');
        mockBridge = new MockPythonBridge(outputChannel);
    });
    
    teardown(() => {
        mockBridge.dispose();
        outputChannel.dispose();
    });

    test('Mock bridge initialization', async () => {
        await mockBridge.initialize();
        assert.ok(true, 'Should initialize without errors');
    });

    test('Mock context completions', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        on_tick(context, api_events) {
            context.
        }
    }
}`;
        
        const result = await mockBridge.getCompletions(sourceCode, 4, 20, '.');
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(Array.isArray(result.completions), 'Should return array of completions');
        assert.ok(result.completions.length > 0, 'Should have completion items');
        
        const labels = result.completions.map(c => c.label);
        assert.ok(labels.includes('is_firing'), 'Should include is_firing method');
        assert.ok(labels.includes('is_adsing'), 'Should include is_adsing method');
    });

    test('Mock config completions', async () => {
        const sourceCode = `
feature TestFeature {
    config {
        sensitivity: float {
            title: "Mouse Sensitivity"
            default: 1.0
        }
        enabled: bool {
            title: "Enable Feature"
            default: true
        }
    }
    implementation {
        on_tick(context, api_events) {
            config.
        }
    }
}`;
        
        const result = await mockBridge.getCompletions(sourceCode, 15, 19, '.');
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(result.completions.length > 0, 'Should have completion items');
        
        const labels = result.completions.map(c => c.label);
        assert.ok(labels.includes('sensitivity'), 'Should include sensitivity field');
        assert.ok(labels.includes('enabled'), 'Should include enabled field');
        
        const sensitivity = result.completions.find(c => c.label === 'sensitivity');
        assert.ok(sensitivity, 'Should find sensitivity completion');
        assert.strictEqual(sensitivity.kind, 'property', 'Should be property kind');
        assert.ok(sensitivity.documentation?.includes('Mouse Sensitivity'), 'Should include title in documentation');
    });

    test('Mock state completions', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        state {
            counter: int = 0
            is_active: bool = false
            items: list<string> = []
        }
        
        on_tick(context, api_events) {
            state.
        }
    }
}`;
        
        const result = await mockBridge.getCompletions(sourceCode, 11, 18, '.');
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(result.completions.length > 0, 'Should have completion items');
        
        const labels = result.completions.map(c => c.label);
        assert.ok(labels.includes('counter'), 'Should include counter variable');
        assert.ok(labels.includes('is_active'), 'Should include is_active variable');
        assert.ok(labels.includes('items'), 'Should include items variable');
    });

    test('Mock enum completions', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        on_tick(context, api_events) {
            if (context.is_button_pressed(XButton.)) {
            }
        }
    }
}`;
        
        const result = await mockBridge.getCompletions(sourceCode, 4, 47, '.');
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(result.completions.length > 0, 'Should have completion items');
        
        const labels = result.completions.map(c => c.label);
        assert.ok(labels.includes('A'), 'Should include A button');
        assert.ok(labels.includes('B'), 'Should include B button');
        assert.ok(labels.includes('LEFT_BUMPER'), 'Should include LEFT_BUMPER');
    });

    test('Mock general completions', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        on_tick(context, api_events) {
            
        }
    }
}`;
        
        const result = await mockBridge.getCompletions(sourceCode, 4, 12);
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(result.completions.length > 0, 'Should have completion items');
        
        const labels = result.completions.map(c => c.label);
        assert.ok(labels.includes('button_click'), 'Should include button_click function');
        assert.ok(labels.includes('if'), 'Should include if keyword');
        assert.ok(labels.includes('for'), 'Should include for keyword');
        assert.ok(labels.includes('int'), 'Should include int type');
    });

    test('Mock hover information', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        on_tick(context, api_events) {
            context.is_firing()
        }
    }
}`;
        
        const result = await mockBridge.getHover(sourceCode, 4, 21); // On 'is_firing'
        
        if (result.success && result.content) {
            assert.ok(result.content.includes('is_firing'), 'Should include method name in hover');
            assert.ok(result.content.includes('bool'), 'Should include return type');
            assert.ok(result.range, 'Should include range information');
        }
    });

    test('Mock diagnostics', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        on_tick(context, api_events) {
            button_click(XButton.A)  // Missing yield
            let invalid = ;;         // Invalid syntax
        }
    }
}`;
        
        const result = await mockBridge.getDiagnostics(sourceCode);
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(Array.isArray(result.diagnostics), 'Should return array of diagnostics');
        assert.ok(result.diagnostics.length > 0, 'Should have diagnostic items');
        
        const messages = result.diagnostics.map(d => d.message);
        assert.ok(messages.some(m => m.includes('yield')), 'Should detect missing yield');
        assert.ok(messages.some(m => m.includes('semicolon')), 'Should detect invalid syntax');
    });

    test('Mock performance with delay simulation', async function() {
        this.timeout(5000);
        
        // Set a longer delay to test performance
        mockBridge.setMockDelay(500);
        
        const sourceCode = `feature Test { implementation { on_tick(context, api_events) {} } }`;
        
        const startTime = Date.now();
        const result = await mockBridge.getCompletions(sourceCode, 0, 50);
        const endTime = Date.now();
        
        const duration = endTime - startTime;
        
        assert.ok(result.success, 'Should complete successfully');
        assert.ok(duration >= 450, 'Should respect mock delay'); // Account for some timing variance
        assert.ok(duration < 1000, 'Should not exceed reasonable timeout');
    });

    test('Mock error handling', async () => {
        // Test that mock handles invalid input gracefully
        const result = await mockBridge.getCompletions('invalid syntax!!!', 0, 5);
        
        // Mock should still return a result (even if empty)
        assert.ok(result.success, 'Should handle invalid input gracefully');
        assert.ok(Array.isArray(result.completions), 'Should return array even for invalid input');
    });

    test('Mock validation', async () => {
        // Test valid DSL
        const validDsl = `
feature ValidFeature {
    implementation {
        on_tick(context, api_events) {
            yield button_click(XButton.A)
        }
    }
}`;
        
        const validResult = await mockBridge.validate(validDsl);
        assert.ok(validResult.valid, 'Should validate valid DSL as valid');
        assert.strictEqual(validResult.errors.length, 0, 'Should have no errors for valid DSL');
        
        // Test invalid DSL
        const invalidDsl = `invalid syntax without feature`;
        
        const invalidResult = await mockBridge.validate(invalidDsl);
        assert.ok(!invalidResult.valid, 'Should validate invalid DSL as invalid');
        assert.ok(invalidResult.errors.length > 0, 'Should have errors for invalid DSL');
    });

    test('Mock document symbols', async () => {
        const sourceCode = `
feature TestFeature {
    implementation {
        method testMethod() {
            return 42
        }
        
        method anotherMethod(param: int) {
            return param * 2
        }
    }
}`;
        
        const result = await mockBridge.getDocumentSymbols(sourceCode);
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(Array.isArray(result.symbols), 'Should return array of symbols');
        assert.ok(result.symbols.length > 0, 'Should have symbol items');
        
        const symbolNames = result.symbols.map(s => s.name);
        assert.ok(symbolNames.includes('TestFeature'), 'Should include feature symbol');
        assert.ok(symbolNames.includes('testMethod'), 'Should include method symbols');
    });

    test('Mock find references', async () => {
        const sourceCode = `
feature TestFeature {
    config {
        sensitivity: float { default: 1.0 }
    }
    implementation {
        on_tick(context, api_events) {
            let value = config.sensitivity * 2.0
        }
    }
}`;
        
        const result = await mockBridge.findReferences(sourceCode, 3, 8); // On 'sensitivity'
        
        assert.ok(result.success, 'Should return successful result');
        assert.ok(Array.isArray(result.references), 'Should return array of references');
        assert.ok(result.references.length > 0, 'Should have reference items');
        
        result.references.forEach(ref => {
            assert.ok(typeof ref.line === 'number', 'Should have line number');
            assert.ok(typeof ref.column === 'number', 'Should have column number');
            assert.ok(typeof ref.context === 'string', 'Should have context string');
        });
    });
});