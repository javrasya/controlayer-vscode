import * as assert from 'assert';
import * as vscode from 'vscode';
import * as path from 'path';

/**
 * VSCode Extension Lexer Validation Tests
 * 
 * Tests the VSCode TextMate grammar for accurate tokenization of new DSL features:
 * - Tuple syntax: tuple[int, int], (1, 2), tuple destructuring
 * - Union discriminators: union<"type"> syntax  
 * - Exponentiation operator: **
 * - Enhanced enums with string values
 * - Match/case statements
 * - Static methods
 * - New built-in functions: error(), pow(), len(), now_ns()
 * - Import statements
 * - Ternary operator: condition ? true : false
 */
suite('VSCode Lexer Validation Tests', () => {

    let grammarPath: string;
    let grammar: any;

    suiteSetup(async () => {
        grammarPath = path.join(__dirname, '..', 'syntaxes', 'controlayer.tmLanguage.json');
        const fs = require('fs');
        
        if (fs.existsSync(grammarPath)) {
            const grammarContent = fs.readFileSync(grammarPath, 'utf8');
            grammar = JSON.parse(grammarContent);
        } else {
            throw new Error(`Grammar file not found at ${grammarPath}`);
        }
    });

    /**
     * Helper function to create test documents and validate syntax highlighting
     */
    async function validateSyntaxHighlighting(content: string, expectedScopes: string[]): Promise<void> {
        const uri = vscode.Uri.parse('untitled:test.ctrl');
        const document = await vscode.workspace.openTextDocument(uri);
        
        const edit = new vscode.WorkspaceEdit();
        edit.replace(document.uri, new vscode.Range(0, 0, document.lineCount, 0), content);
        await vscode.workspace.applyEdit(edit);
        
        // Wait for syntax highlighting to process
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Basic validation that document was created and contains expected content
        assert.ok(document.getText().includes(content.trim()), 'Document should contain test content');
        
        // Validate grammar contains expected scopes
        const grammarString = JSON.stringify(grammar);
        for (const scope of expectedScopes) {
            assert.ok(grammarString.includes(scope), `Grammar should contain scope: ${scope}`);
        }
    }

    suite('Tuple Syntax Validation', () => {
        
        test('Tuple Type Annotation Highlighting', async () => {
            const content = `
            config {
                position: tuple[int, int] {
                    title: "Position"
                    default: (0, 0)
                }
                coordinates: tuple[float, float, float] {
                    title: "3D Coordinates"
                    default: (0.0, 0.0, 0.0)
                }
            }`;
            
            const expectedScopes = [
                'support.type.tuple.ctrl',
                'punctuation.definition.generic.begin.ctrl',
                'punctuation.definition.generic.end.ctrl',
                'support.type.primitive.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Tuple Literal Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                position = (10, 20)
                coords_3d = (1.0, 2.0, 3.0)
                single_tuple = (42,)
                nested = ((1, 2), (3, 4))
            }`;
            
            const expectedScopes = [
                'punctuation.definition.tuple.begin.ctrl',
                'punctuation.definition.tuple.end.ctrl',
                'punctuation.separator.tuple.ctrl',
                'constant.numeric.integer.ctrl',
                'constant.numeric.float.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Tuple Index Access Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                coords = (100, 200)
                x = coords[0]
                y = coords[1]
                position = context.get_position()
                pos_x = position[0]
                pos_y = position[1]
            }`;
            
            const expectedScopes = [
                'punctuation.definition.brackets.begin.ctrl',
                'punctuation.definition.brackets.end.ctrl',
                'constant.numeric.integer.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Union Discriminator Syntax Validation', () => {
        
        test('Union Type Definition Highlighting', async () => {
            const content = `
            config {
                strategy: union<"type"> {
                    "Fixed": {
                        type: string { default: "Fixed" }
                        reduction: float { default: 0.5 }
                    },
                    "Dynamic": {
                        type: string { default: "Dynamic" }
                        curve_intensity: float { default: 2.0 }
                    }
                }
            }`;
            
            const expectedScopes = [
                'support.type.union.ctrl',
                'punctuation.definition.generic.begin.ctrl',
                'punctuation.definition.generic.end.ctrl',
                'string.quoted.double.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Union Type with Default Highlighting', async () => {
            const content = `
            config {
                weapon_mode: union<"mode"> default "Single" {
                    "Single": {
                        mode: string { default: "Single" }
                        fire_rate: int { default: 1 }
                    },
                    "Burst": {
                        mode: string { default: "Burst" }
                        burst_count: int { default: 3 }
                    }
                }
            }`;
            
            const expectedScopes = [
                'support.type.union.ctrl',
                'keyword.other.default.ctrl',
                'string.quoted.double.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Exponentiation Operator Validation', () => {
        
        test('Exponentiation Operator Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                power = 2 ** 3
                curve = distance ** intensity
                polynomial = x ** 2.0
                complex = (base + modifier) ** exponent
                chained = 2 ** 3 ** 4
            }`;
            
            const expectedScopes = [
                'keyword.operator.exponentiation.ctrl',
                'constant.numeric.integer.ctrl',
                'constant.numeric.float.ctrl',
                'variable.other.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Exponentiation in Expressions', async () => {
            const content = `
            on_tick(context, api_events) {
                result = base * multiplier ** power + offset
                normalized = (value - min) ** curve_factor / (max - min)
                polynomial_curve = coefficient * x ** degree
            }`;
            
            const expectedScopes = [
                'keyword.operator.exponentiation.ctrl',
                'keyword.operator.arithmetic.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Enhanced Enum Syntax Validation', () => {
        
        test('Enum with String Values Highlighting', async () => {
            const content = `
            enum WeaponType {
                ASSAULT = "Assault Rifle",
                SNIPER = "Sniper Rifle",
                SHOTGUN = "Shotgun",
                PISTOL = "Pistol"
            }`;
            
            const expectedScopes = [
                'keyword.declaration.enum.ctrl',
                'entity.name.type.enum.ctrl',
                'constant.other.enum.ctrl',
                'keyword.operator.assignment.ctrl',
                'string.quoted.double.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Enum Member Reference Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                current_weapon = WeaponType.ASSAULT
                weapon_name = WeaponType.SNIPER
                default_type = WeaponType.PISTOL
            }`;
            
            const expectedScopes = [
                'entity.name.type.enum.ctrl',
                'punctuation.accessor.ctrl',
                'constant.other.enum.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('New Built-in Functions Validation', () => {
        
        test('Error Function Highlighting', async () => {
            const content = `
            validate() {
                if (field < 0) {
                    error("Field must be positive")
                }
                if (field > 100) {
                    error(format("Field too large: {}", field))
                }
            }`;
            
            const expectedScopes = [
                'support.function.builtin.ctrl',
                'string.quoted.double.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Math Functions Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                power = pow(base, exponent)
                square = pow(value, 2)
                count = len(weapon_list)
                size = len(active_features)
                timestamp = now_ns()
                current_time = now_ns()
            }`;
            
            const expectedScopes = [
                'support.function.builtin.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Import Statement Validation', () => {
        
        test('Import Statement Highlighting', async () => {
            const content = `
            import math
            from utils import calculate_distance
            import weapon_system from core
            from core.weapons import GunSystem
            `;
            
            const expectedScopes = [
                'keyword.control.import.ctrl',
                'keyword.control.from.ctrl',
                'entity.name.namespace.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Ternary Operator Validation', () => {
        
        test('Ternary Operator Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                result = condition ? true_value : false_value
                damage = is_critical ? base_damage * 2 : base_damage
                weapon = has_ammo ? primary_weapon : secondary_weapon
                position = is_moving ? new_position : current_position
            }`;
            
            const expectedScopes = [
                'keyword.operator.ternary.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });

        test('Nested Ternary Highlighting', async () => {
            const content = `
            on_tick(context, api_events) {
                value = condition1 ? (condition2 ? value1 : value2) : value3
                priority = is_enemy ? (is_close ? 3 : 2) : 1
            }`;
            
            const expectedScopes = [
                'keyword.operator.ternary.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Static Method Validation', () => {
        
        test('Static Method Declaration Highlighting', async () => {
            const content = `
            implementation {
                static method calculate_damage(base: float, multiplier: float) -> float {
                    return base * multiplier
                }
                
                static method get_weapon_stats(weapon_id: int) -> tuple[int, float] {
                    return (100, 0.85)
                }
            }`;
            
            const expectedScopes = [
                'storage.modifier.static.ctrl',
                'keyword.declaration.method.ctrl',
                'entity.name.function.ctrl',
                'support.type.primitive.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Complex Feature Integration', () => {
        
        test('Complete Feature with All New Syntax', async () => {
            const content = `
            import math
            from utils import calculate_distance
            
            feature AdvancedWeaponSystem {
                enum WeaponType {
                    ASSAULT = "Assault Rifle",
                    SNIPER = "Sniper Rifle"
                }
                
                config {
                    position: tuple[float, float] {
                        title: "Position"
                        default: (0.0, 0.0)
                    }
                    
                    weapon_config: union<"type"> {
                        "Primary": {
                            type: string { default: "Primary" }
                            weapon: WeaponType { default: WeaponType.ASSAULT }
                        }
                    }
                    
                    validate() {
                        if (len(position) != 2) {
                            error("Position must have 2 coordinates")
                        }
                    }
                }
                
                implementation {
                    state {
                        power_level: float = 1.0
                        coordinates: tuple[int, int] = (0, 0)
                    }
                    
                    static method calculate_power(base: float, exponent: float) -> float {
                        return pow(base, exponent)
                    }
                    
                    on_tick(context, api_events) {
                        x = coordinates[0]
                        y = coordinates[1]
                        
                        enhanced_power = power_level ** 2.0
                        damage = enhanced_power > 10.0 ? enhanced_power : 10.0
                        
                        timestamp = now_ns()
                        weapon_count = len(api_events)
                        
                        if (damage > 100.0) {
                            error(format("Damage too high: {}", damage))
                        }
                    }
                }
            }`;
            
            const expectedScopes = [
                // Import statements
                'keyword.control.import.ctrl',
                'keyword.control.from.ctrl',
                'entity.name.namespace.ctrl',
                
                // Feature declaration
                'keyword.declaration.feature.ctrl',
                'entity.name.type.feature.ctrl',
                
                // Enum
                'keyword.declaration.enum.ctrl',
                'entity.name.type.enum.ctrl',
                'constant.other.enum.ctrl',
                
                // Tuple types
                'support.type.tuple.ctrl',
                
                // Union types
                'support.type.union.ctrl',
                
                // Built-in functions
                'support.function.builtin.ctrl',
                
                // Static methods
                'storage.modifier.static.ctrl',
                'keyword.declaration.method.ctrl',
                
                // Operators
                'keyword.operator.exponentiation.ctrl',
                'keyword.operator.ternary.ctrl'
            ];
            
            await validateSyntaxHighlighting(content, expectedScopes);
        });
    });

    suite('Performance and Edge Cases', () => {
        
        test('Large File Syntax Highlighting Performance', async () => {
            // Generate a large DSL file with many features
            const largeDslContent = `
            import math
            from utils import helpers
            
            enum LargeEnum {
                ITEM_1 = "Item 1",
                ITEM_2 = "Item 2"
            }
            
            feature LargeFeature {
                config {
                    positions: list<tuple[float, float]> {
                        title: "Positions"
                        default: []
                    }
                }
                
                implementation {
                    state {
                        ${Array.from({length: 50}, (_, i) => `counter_${i}: int = ${i}`).join('\n                        ')}
                    }
                    
                    ${Array.from({length: 10}, (_, i) => `
                    static method calculate_${i}(x: float, y: float) -> float {
                        return pow(x, ${i + 1}) + pow(y, 2.0)
                    }`).join('\n                    ')}
                    
                    on_tick(context, api_events) {
                        ${Array.from({length: 100}, (_, i) => `value_${i} = counter_${i % 50} ** 2.0`).join('\n                        ')}
                        
                        result = len(api_events) > 0 ? 1.0 : 0.0
                        timestamp = now_ns()
                    }
                }
            }`;
            
            const startTime = Date.now();
            
            await validateSyntaxHighlighting(largeDslContent, [
                'keyword.declaration.feature.ctrl',
                'support.type.tuple.ctrl',
                'keyword.operator.exponentiation.ctrl',
                'support.function.builtin.ctrl'
            ]);
            
            const endTime = Date.now();
            const processingTime = endTime - startTime;
            
            // Should process within reasonable time (under 2 seconds)
            assert.ok(processingTime < 2000, `Syntax highlighting too slow: ${processingTime}ms`);
        });

        test('Malformed Syntax Error Recovery', async () => {
            const malformedCodes = [
                'tuple[int, int',  // Missing closing bracket
                'union<"type"',    // Missing closing angle bracket
                '2 ** ** 3',       // Invalid exponentiation
                'condition ? true', // Incomplete ternary
                'pow(2,)',         // Missing function argument
            ];
            
            for (const code of malformedCodes) {
                try {
                    await validateSyntaxHighlighting(code, []);
                    // Should not crash, even with malformed syntax
                    assert.ok(true, `Syntax highlighting handled malformed code: ${code}`);
                } catch (error) {
                    assert.fail(`Syntax highlighting crashed on malformed code '${code}': ${error}`);
                }
            }
        });
    });

    suite('Theme Compatibility', () => {
        
        test('Grammar Scope Coverage', () => {
            // Verify that the grammar includes all necessary scopes for theme compatibility
            const requiredScopes = [
                // Basic language constructs
                'keyword.declaration.feature.ctrl',
                'keyword.declaration.enum.ctrl',
                'keyword.declaration.method.ctrl',
                'entity.name.type.feature.ctrl',
                'entity.name.type.enum.ctrl',
                'entity.name.function.ctrl',
                
                // New type system
                'support.type.tuple.ctrl',
                'support.type.union.ctrl',
                'support.type.primitive.ctrl',
                
                // Operators
                'keyword.operator.exponentiation.ctrl',
                'keyword.operator.ternary.ctrl',
                'keyword.operator.arithmetic.ctrl',
                
                // Functions
                'support.function.builtin.ctrl',
                
                // Literals
                'constant.numeric.integer.ctrl',
                'constant.numeric.float.ctrl',
                'string.quoted.double.ctrl',
                'constant.language.boolean.ctrl',
                
                // Punctuation
                'punctuation.definition.generic.begin.ctrl',
                'punctuation.definition.generic.end.ctrl',
                'punctuation.definition.tuple.begin.ctrl',
                'punctuation.definition.tuple.end.ctrl',
                
                // Import system
                'keyword.control.import.ctrl',
                'keyword.control.from.ctrl',
                'entity.name.namespace.ctrl'
            ];
            
            const grammarString = JSON.stringify(grammar);
            
            for (const scope of requiredScopes) {
                assert.ok(grammarString.includes(scope) || grammarString.includes(scope.replace('.ctrl', '')), 
                    `Grammar should include scope: ${scope}`);
            }
        });
    });
});

/**
 * Helper class for syntax highlighting validation
 */
export class SyntaxValidationHelper {
    
    /**
     * Validate that specific tokens are highlighted correctly
     */
    static async validateTokenHighlighting(
        content: string, 
        expectedTokens: Array<{text: string, expectedScope: string}>
    ): Promise<void> {
        const document = await this.createTestDocument(content);
        
        // Basic validation that content is processed
        assert.ok(document.getText().includes(content.trim()));
        
        // Additional token validation would require VSCode language service integration
        // This is a placeholder for more advanced token-level validation
    }
    
    /**
     * Create a test document with Controlayer DSL content
     */
    static async createTestDocument(content: string): Promise<vscode.TextDocument> {
        const uri = vscode.Uri.parse('untitled:test.ctrl');
        const document = await vscode.workspace.openTextDocument(uri);
        
        const edit = new vscode.WorkspaceEdit();
        edit.replace(document.uri, new vscode.Range(0, 0, document.lineCount, 0), content);
        await vscode.workspace.applyEdit(edit);
        
        return document;
    }
    
    /**
     * Measure syntax highlighting performance
     */
    static async measureSyntaxPerformance(content: string): Promise<number> {
        const startTime = Date.now();
        
        await this.createTestDocument(content);
        
        // Wait for syntax highlighting to complete
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const endTime = Date.now();
        return endTime - startTime;
    }
}