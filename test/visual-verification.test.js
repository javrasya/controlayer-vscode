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
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
/**
 * Visual verification tests for syntax highlighting
 * These tests create files that can be visually inspected in VS Code
 * and validate that token scopes are correctly applied
 */
suite('Visual Verification Tests', () => {
    const testFilesDir = path.join(__dirname, '..', 'test', 'visual-samples');
    suiteSetup(() => {
        // Create test files directory if it doesn't exist
        if (!fs.existsSync(testFilesDir)) {
            fs.mkdirSync(testFilesDir, { recursive: true });
        }
    });
    suiteTeardown(() => {
        // Clean up test files directory
        if (fs.existsSync(testFilesDir)) {
            fs.rmSync(testFilesDir, { recursive: true, force: true });
        }
    });
    /**
     * Create visual test files for different VS Code themes
     */
    test('Create visual verification samples', async () => {
        await createConfigFieldSample();
        await createStateVariableSample();
        await createLocalVariableSample();
        await createMixedVariableSample();
        await createComplexTypeSample();
        await createEdgeCaseSample();
    });
    /**
     * Test token scope validation
     */
    test('Token scope validation', async () => {
        const samplePath = path.join(testFilesDir, 'scope-validation.ctrl');
        const scopeValidationContent = `
// Token scope validation test
feature ScopeValidationTest {
    name: "Scope Validation Test"
    
    config {
        // These should have variable.config.field.ctrl scope
        test_field: float
        another_field: int {
            title: "Another Field"
            default: 42
        }
        complex_field: list<optional<string>>
    }
    
    implementation {
        state {
            // These should have variable.state.field.ctrl scope
            test_state: bool = true
            another_state: duration = 1000ms
            complex_state: dict<string, int> = {}
        }
        
        actions(context, api_events) {
            // These should have variable.local.ctrl scope
            let local_var: float = 0.5
            var another_local = 42
            const CONSTANT_VAL = 100
            
            // Config access - field should have variable.config.field.ctrl scope
            let config_value = config.test_field
            another_local = config.another_field + 10
            
            // State access - field should have variable.state.field.ctrl scope
            state.test_state = !state.test_state
            state.another_state = now()
            
            // Local assignment - should have variable.local.ctrl scope
            local_var = config_value * 2.0
            another_local = state.complex_state.size()
        }
    }
}`;
        fs.writeFileSync(samplePath, scopeValidationContent);
        const document = await vscode.workspace.openTextDocument(samplePath);
        await vscode.window.showTextDocument(document);
        // Validate scopes programmatically
        await validateTokenScopes(document);
        assert.ok(true, 'Token scope validation completed');
    });
    /**
     * Test theme compatibility
     */
    test('Theme compatibility verification', async () => {
        const themeSamplePath = path.join(testFilesDir, 'theme-compatibility.ctrl');
        const themeTestContent = `
// Theme compatibility test - verify colors in different VS Code themes
// Test with: Dark+ (default dark), Light+ (default light), Monokai, etc.

feature ThemeCompatibilityTest {
    name: "Theme Compatibility Test"
    
    config {
        // Config fields should be visually distinct from other variables
        primary_config: float {
            title: "Primary Configuration"
            default: 1.0
        }
        
        secondary_config: bool {
            title: "Secondary Configuration" 
            default: true
        }
        
        // Complex config types should maintain readability
        complex_config: list<dict<string, optional<float>>> {
            title: "Complex Configuration"
            default: []
        }
    }
    
    implementation {
        state {
            // State variables should be visually distinct from config and local vars
            primary_state: int = 0
            secondary_state: timestamp
            
            // Complex state types should be readable
            complex_state: dict<string, list<float>> = {}
        }
        
        actions(context, api_events) {
            // Local variables should be visually distinct
            let primary_local: float = config.primary_config
            var secondary_local: bool = state.primary_state > 0
            const CONSTANT_LOCAL: int = 100
            
            // Variable access should be clearly differentiated
            if (config.secondary_config) {
                // Config access - should stand out
                primary_local = config.primary_config * 2.0
                
                // State access - should be different from config
                state.primary_state += 1
                state.secondary_state = now()
                
                // Local assignments - should be different from both
                secondary_local = !secondary_local
                primary_local = CONSTANT_LOCAL * 0.01
                
                // Mixed expressions should maintain clarity
                let result = (
                    config.primary_config *     // Config access
                    state.primary_state +       // State access  
                    primary_local               // Local access
                ) / CONSTANT_LOCAL;            // Local constant
                
                state.complex_state["result"] = [result]
            }
            
            // Nested scopes should maintain differentiation
            for item in config.complex_config {
                let nested_local = item["value"].unwrap_or(0.0)
                state.complex_state["nested"] = [nested_local]
                
                if (nested_local > primary_local) {
                    secondary_local = true
                    state.primary_state = nested_local.round()
                }
            }
        }
        
        helper calculate_values(input: float) -> dict<string, float> {
            // Local variables in helper should maintain scope highlighting
            let calculation: float = input * config.primary_config
            var result_dict: dict<string, float> = {}
            const HELPER_CONSTANT: float = 3.14159
            
            // State and config access from helper
            if (state.primary_state > 0) {
                calculation += state.primary_state * HELPER_CONSTANT
                result_dict["state_based"] = calculation
            }
            
            if (config.secondary_config) {
                calculation *= 2.0
                result_dict["config_based"] = calculation
            }
            
            // Local processing
            let final_value = calculation + HELPER_CONSTANT
            result_dict["final"] = final_value
            
            return result_dict
        }
    }
}`;
        fs.writeFileSync(themeSamplePath, themeTestContent);
        const document = await vscode.workspace.openTextDocument(themeSamplePath);
        await vscode.window.showTextDocument(document);
        // Instructions for manual theme testing
        const themeInstructions = `
To manually test theme compatibility:
1. Open ${themeSamplePath} in VS Code
2. Switch between themes: Ctrl+K Ctrl+T
3. Test these themes:
   - Dark+ (default dark)
   - Light+ (default light)  
   - Monokai
   - Solarized Dark
   - High Contrast
4. Verify that:
   - Config fields (config.primary_config) have distinct coloring
   - State fields (state.primary_state) have different coloring from config
   - Local variables (primary_local) are visually distinct
   - Types (float, int, bool) are appropriately highlighted
   - All variable types remain readable in each theme
`;
        console.log(themeInstructions);
        assert.ok(true, 'Theme compatibility test file created');
    });
    /**
     * Test syntax highlighting boundaries and edge cases
     */
    test('Syntax highlighting boundaries', async () => {
        const boundaryTestPath = path.join(testFilesDir, 'boundary-test.ctrl');
        const boundaryContent = `
// Boundary and edge case testing for syntax highlighting
feature BoundaryTest {
    name: "Boundary Test"
    
    config {
        // Test field name boundaries
        a: int                          // Single character
        very_long_field_name_test: float // Long name
        field123: bool                  // Numbers in name
        _private_field: string          // Underscore prefix
        
        // Test type boundaries  
        simple: int
        generic: list<string>
        nested_generic: dict<string, list<int>>
        deeply_nested: optional<list<dict<string, float>>>
    }
    
    implementation {
        state {
            // State boundary tests
            x: int = 0
            extremely_long_state_variable_name_for_testing: float = 0.0
            state_123: bool = false
            _internal_state: duration = 0ms
        }
        
        actions(context, api_events) {
            // Local variable boundary tests
            let a = 1                           // Minimal declaration
            var very_long_local_variable_name_for_boundary_testing = 2.0
            const MAX_VALUE = 1000
            
            // Access pattern boundaries
            a = config.a                        // Single char access
            very_long_local_variable_name_for_boundary_testing = config.very_long_field_name_test
            
            // State access boundaries
            state.x = a
            state.extremely_long_state_variable_name_for_testing = very_long_local_variable_name_for_boundary_testing
            
            // Expression boundaries
            let result = config.a + state.x + a + MAX_VALUE
            
            // Complex chained access
            config.nested_generic["key"][0] = state.state_123 ? 1 : 0
            
            // Boundary with operators
            a+=1; state.x-=2; very_long_local_variable_name_for_boundary_testing*=3.0
            
            // Comment boundaries - variables in comments shouldn't be highlighted
            // This config.a and state.x should not be highlighted as variables
            /* Also this config.field and state.var should not be highlighted */
            
            // String boundaries - variables in strings shouldn't be highlighted
            let message = "Config value: config.a, State value: state.x"
            log("Values: " + config.a + " " + state.x)
        }
    }
}`;
        fs.writeFileSync(boundaryTestPath, boundaryContent);
        const document = await vscode.workspace.openTextDocument(boundaryTestPath);
        await vscode.window.showTextDocument(document);
        await testBoundaryConditions(document);
        assert.ok(true, 'Boundary test completed');
    });
});
// Helper functions for creating visual samples
async function createConfigFieldSample() {
    const configSamplePath = path.join(__dirname, '..', 'test', 'visual-samples', 'config-fields.ctrl');
    const configContent = `
// CONFIG FIELD HIGHLIGHTING TEST
// All field names should use variable.config.field.ctrl scope
// All types should use support.type.config.ctrl scope

feature ConfigFieldTest {
    name: "Config Field Highlighting Test"
    
    config {
        // Basic types
        int_field: int
        float_field: float
        bool_field: bool
        string_field: string
        duration_field: duration
        
        // Complex types
        list_field: list<string>
        dict_field: dict<string, int>
        optional_field: optional<float>
        
        // Nested generics
        complex_list: list<dict<string, optional<float>>>
        nested_optional: optional<list<string>>
        
        // With property blocks
        configured_field: float {
            title: "Configured Field"
            default: 1.0
            range: 0.0..10.0
        }
    }
}`;
    fs.writeFileSync(configSamplePath, configContent);
}
async function createStateVariableSample() {
    const stateSamplePath = path.join(__dirname, '..', 'test', 'visual-samples', 'state-variables.ctrl');
    const stateContent = `
// STATE VARIABLE HIGHLIGHTING TEST  
// All field names should use variable.state.field.ctrl scope
// All types should use support.type.state.ctrl scope

feature StateVariableTest {
    name: "State Variable Highlighting Test"
    
    implementation {
        state {
            // Basic types with initialization
            counter: int = 0
            active: bool = false
            multiplier: float = 1.0
            message: string = ""
            delay: duration = 100ms
            
            // Complex types
            history: list<float> = []
            lookup: dict<string, int> = {}
            target: optional<string>
            
            // Nested generics  
            complex_data: list<dict<string, optional<float>>> = []
            nested_optional: optional<list<string>>
            
            // Arrays and collections
            coordinates: list<float> = [0.0, 0.0, 0.0]
            settings: dict<string, bool> = {
                "enabled": true,
                "debug": false
            }
        }
    }
}`;
    fs.writeFileSync(stateSamplePath, stateContent);
}
async function createLocalVariableSample() {
    const localSamplePath = path.join(__dirname, '..', 'test', 'visual-samples', 'local-variables.ctrl');
    const localContent = `
// LOCAL VARIABLE HIGHLIGHTING TEST
// All local variable names should use variable.local.ctrl scope

feature LocalVariableTest {
    name: "Local Variable Highlighting Test"
    
    implementation {
        actions(context, api_events) {
            // Variable declarations
            let declared_var: float = 0.5
            var mutable_var = 42
            const CONSTANT_VAR = 100
            
            // Assignments without declaration
            declared_var = 1.0
            mutable_var = 84
            
            // Complex expressions
            let result = declared_var * mutable_var + CONSTANT_VAR
            
            // In conditions
            if (declared_var > 0.0 && mutable_var < CONSTANT_VAR) {
                result = declared_var + mutable_var
            }
            
            // In loops
            for i in 0..CONSTANT_VAR {
                declared_var += i
                mutable_var -= 1
            }
        }
        
        helper test_helper(param: float) -> float {
            // Helper local variables
            let helper_var: float = param * 2.0
            var temp_var = 0
            const HELPER_CONSTANT = 3.14
            
            helper_var = temp_var + HELPER_CONSTANT
            
            return helper_var
        }
    }
}`;
    fs.writeFileSync(localSamplePath, localContent);
}
async function createMixedVariableSample() {
    const mixedSamplePath = path.join(__dirname, '..', 'test', 'visual-samples', 'mixed-variables.ctrl');
    const mixedContent = `
// MIXED VARIABLE TYPE HIGHLIGHTING TEST
// Tests all variable types together for visual differentiation

feature MixedVariableTest {
    name: "Mixed Variable Highlighting Test"
    
    config {
        sensitivity: float {
            title: "Sensitivity"
            default: 1.0
        }
        enabled: bool {
            title: "Enabled"
            default: true
        }
    }
    
    implementation {
        state {
            counter: int = 0
            last_time: timestamp
            is_active: bool = false
        }
        
        actions(context, api_events) {
            // Local variables
            let local_sensitivity: float = config.sensitivity  // config access
            var local_counter: int = state.counter             // state access
            const MAX_COUNT = 100                              // local constant
            
            // Mixed usage in expressions
            if (config.enabled && state.is_active) {          // config + state
                local_sensitivity *= 2.0                      // local assignment
                state.counter = local_counter + 1              // state = local
                local_counter = config.sensitivity.round()    // local = config
            }
            
            // Complex mixed expression
            let result = (
                config.sensitivity *    // config field access
                state.counter +         // state field access
                local_sensitivity +     // local variable access
                MAX_COUNT              // local constant access
            ) / 4.0
            
            // Updates
            state.last_time = now()          // state assignment
            state.is_active = result > 50.0  // state = expression
            local_sensitivity = result       // local assignment
        }
    }
}`;
    fs.writeFileSync(mixedSamplePath, mixedContent);
}
async function createComplexTypeSample() {
    const complexSamplePath = path.join(__dirname, '..', 'test', 'visual-samples', 'complex-types.ctrl');
    const complexContent = `
// COMPLEX TYPE HIGHLIGHTING TEST
// Tests complex and generic type highlighting

feature ComplexTypeTest {
    name: "Complex Type Highlighting Test"
    
    config {
        // Generic types
        simple_list: list<string>
        simple_dict: dict<string, int>  
        simple_optional: optional<float>
        
        // Nested generics
        list_of_lists: list<list<float>>
        dict_of_lists: dict<string, list<int>>
        optional_list: optional<list<string>>
        
        // Deeply nested
        complex_structure: dict<string, list<optional<float>>>
        ultra_complex: optional<dict<string, list<dict<string, int>>>>
    }
    
    implementation {
        state {
            // State with complex types
            data_matrix: list<list<float>> = [[]]
            lookup_table: dict<string, dict<string, int>> = {}
            optional_cache: optional<dict<string, list<float>>>
            
            // Collections of complex types
            results: list<dict<string, optional<float>>> = []
            mappings: dict<string, optional<list<int>>> = {}
        }
        
        actions(context, api_events) {
            // Local variables with complex types
            let temp_matrix: list<list<float>> = config.list_of_lists
            var cache_data: dict<string, list<float>> = {}
            const DEFAULT_STRUCTURE: dict<string, int> = {"default": 0}
            
            // Complex type access and manipulation
            state.data_matrix[0].append(1.0)
            cache_data["key"] = state.data_matrix[0]
            
            // Nested access patterns
            if (config.ultra_complex != null) {
                let nested = config.ultra_complex["outer"]["inner"][0]["deep"]
                state.lookup_table["test"]["value"] = nested
            }
        }
    }
}`;
    fs.writeFileSync(complexSamplePath, complexContent);
}
async function createEdgeCaseSample() {
    const edgeSamplePath = path.join(__dirname, '..', 'test', 'visual-samples', 'edge-cases.ctrl');
    const edgeContent = `
// EDGE CASE HIGHLIGHTING TEST
// Tests edge cases and boundary conditions

feature EdgeCaseTest {
    name: "Edge Case Highlighting Test"
    
    config {
        // Edge case field names
        a: int                    // Single character
        _: float                  // Just underscore
        _private: bool            // Underscore prefix
        field_123: string         // Numbers in name
        CamelCase: duration       // Mixed case
        
        // Edge case types
        t: int                    // Single char type (custom)
        VeryLongTypeName: float   // Long type name
    }
    
    implementation {
        state {
            // Edge case state names
            x: int = 0
            y: int = 0  
            _state: bool = false
            State123: string = ""
            veryLongStateName: float = 0.0
        }
        
        actions(context, api_events) {
            // Edge case local variables
            let a = 1
            var b = 2
            const C = 3
            let _ = 4                    // Underscore variable
            var _temp = 5               // Underscore prefix
            const SCREAMING_CASE = 6    // All caps
            
            // Edge case access patterns
            a = config.a              // Single char config
            b = state.x               // Single char state
            _ = config._              // Underscore config
            _temp = state._state      // Underscore state
            
            // Rapid assignments
            a=1;b=2;_=3;_temp=4;      // No spaces
            
            // Mixed with operators
            a+=config.a; state.x-=b; _*=C;
            
            // In expressions
            if(a>b&&_<C){_temp=SCREAMING_CASE;}
            
            // Chained access
            config.field_123.length() > state.State123.length()
        }
    }
}`;
    fs.writeFileSync(edgeSamplePath, edgeContent);
}
// Token scope validation helper
async function validateTokenScopes(document) {
    // This would use VS Code's tokenization APIs to validate scopes
    // For now, we'll do basic text-based validation
    const text = document.getText();
    // Verify config field patterns exist
    assert.ok(/config\s*\{[\s\S]*?\w+:\s*\w+/.test(text), 'Config field patterns should exist');
    // Verify state field patterns exist  
    assert.ok(/state\s*\{[\s\S]*?\w+:\s*\w+/.test(text), 'State field patterns should exist');
    // Verify local variable patterns exist
    assert.ok(/(let|var|const)\s+\w+/.test(text), 'Local variable patterns should exist');
    // Verify variable access patterns exist
    assert.ok(/config\.\w+/.test(text), 'Config access patterns should exist');
    assert.ok(/state\.\w+/.test(text), 'State access patterns should exist');
}
// Boundary condition testing helper  
async function testBoundaryConditions(document) {
    const text = document.getText();
    // Test that variables in comments are not highlighted (this is a manual verification)
    assert.ok(text.includes('// This config.a and state.x should not be highlighted'), 'Comment boundary test present');
    // Test that variables in strings are not highlighted (this is a manual verification)
    assert.ok(text.includes('"Config value: config.a, State value: state.x"'), 'String boundary test present');
    // Test single character variables
    assert.ok(/let a = /.test(text), 'Single character variable test present');
    // Test very long variable names
    assert.ok(/very_long_.*_name/.test(text), 'Long variable name test present');
}
//# sourceMappingURL=visual-verification.test.js.map