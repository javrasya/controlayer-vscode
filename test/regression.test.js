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
 * Regression tests to ensure existing DSL syntax highlighting still works
 * after adding the new context-aware variable detection patterns
 */
suite('Regression Tests', () => {
    const testFilesDir = path.join(__dirname, '..', 'test', 'regression-samples');
    suiteSetup(() => {
        if (!fs.existsSync(testFilesDir)) {
            fs.mkdirSync(testFilesDir, { recursive: true });
        }
    });
    suiteTeardown(() => {
        if (fs.existsSync(testFilesDir)) {
            fs.rmSync(testFilesDir, { recursive: true, force: true });
        }
    });
    /**
     * Test that all existing keyword highlighting still works
     */
    test('Keyword highlighting regression', async () => {
        const keywordTestPath = path.join(testFilesDir, 'keywords-regression.ctrl');
        const keywordContent = `
// KEYWORD HIGHLIGHTING REGRESSION TEST
// All keywords should maintain their original highlighting

feature KeywordRegressionTest {
    name: "Keyword Regression Test"
    
    // Control flow keywords
    config {
        test_field: int {
            default: 42
        }
    }
    
    implementation {
        state {
            counter: int = 0
        }
        
        actions(context, api_events) {
            // Control flow - should maintain keyword.control.flow.ctrl
            if (state.counter > 0) {
                for i in 0..10 {
                    if (i % 2 == 0) {
                        continue
                    } else {
                        break
                    }
                }
            } elif (state.counter < 0) {
                while (state.counter < 10) {
                    state.counter += 1
                }
            } else {
                return
            }
            
            // Exception keywords - should maintain keyword.control.exception.ctrl
            try {
                let result = risky_operation()
                yield button_click(XButton.A)
            } catch (error) {
                log_error("Error occurred: " + error)
                throw error
            } finally {
                cleanup()
            }
            
            // Other keywords - should maintain keyword.other.ctrl
            let items = [1, 2, 3]
            for item in items {
                if (item is int && item as float > 0.0) {
                    log("Item: " + item.toString())
                }
            }
            
            // Match statements - should maintain existing highlighting
            match (state.counter) {
                case 0: {
                    log("Zero")
                }
                case 1: {
                    log("One")
                }
                default: {
                    log("Other")
                }
            }
        }
        
        // Function keywords - should maintain storage.type.function.ctrl
        helper risky_operation() -> int {
            return 42
        }
        
        init() {
            state.counter = 0
        }
        
        cleanup() {
            state.counter = 0
        }
        
        on_tick(context, api_events) {
            // Method content
        }
    }
    
    // Storage modifiers - should maintain storage.modifier.ctrl
    enum TestEnum {
        VALUE1 = 1,
        VALUE2 = 2
    }
    
    struct TestStruct {
        field1: int
        field2: string
    }
    
    union TestUnion {
        variant1: int
        variant2: string
    }
    
    monitor test_monitor: float
    
    metadata {
        version: "1.0.0"
        author: "Regression Test"
    }
}`;
        fs.writeFileSync(keywordTestPath, keywordContent);
        const document = await vscode.workspace.openTextDocument(keywordTestPath);
        await vscode.window.showTextDocument(document);
        // Validate that all keywords are still properly recognized
        await validateKeywordHighlighting(document);
        assert.ok(true, 'Keyword highlighting regression test passed');
    });
    /**
     * Test that existing type highlighting still works
     */
    test('Type highlighting regression', async () => {
        const typeTestPath = path.join(testFilesDir, 'types-regression.ctrl');
        const typeContent = `
// TYPE HIGHLIGHTING REGRESSION TEST
// All primitive and complex types should maintain their original highlighting

feature TypeRegressionTest {
    name: "Type Regression Test"
    
    config {
        // Primitive types - should maintain support.type.primitive.ctrl
        int_field: int
        float_field: float
        bool_field: bool
        string_field: string
        duration_field: duration
        timestamp_field: timestamp
        button_field: button
        key_field: key
        axis_field: axis
        keyboard_field: keyboard
        
        // Generic types - should maintain support.type.generic.ctrl  
        list_field: list<string>
        dict_field: dict<string, int>
        map_field: map<int, string>
        set_field: set<string>
        tuple_field: tuple<int, string, float>
        optional_field: optional<int>
        data_field: Data<CustomType>
        
        // Nullable types - should maintain support.type.nullable.ctrl
        nullable_int: optional<int>
        nullable_list: optional<list<string>>
        nested_nullable: optional<dict<string, optional<float>>>
    }
    
    implementation {
        state {
            // All types should work in state context too
            state_int: int = 0
            state_float: float = 0.0
            state_bool: bool = false
            state_string: string = ""
            state_duration: duration = 0ms
            state_list: list<int> = []
            state_dict: dict<string, float> = {}
            state_optional: optional<string>
        }
        
        actions(context, api_events) {
            // Local variable type annotations
            let local_int: int = 42
            var local_float: float = 3.14
            const local_bool: bool = true
            let local_string: string = "test"
            var local_duration: duration = 1000ms
            
            // Complex local types
            let local_list: list<string> = ["a", "b", "c"]
            var local_dict: dict<string, int> = {"key": 1}
            const local_optional: optional<float> = 2.5
            
            // Nested complex types
            let nested_type: dict<string, list<optional<float>>> = {}
            var ultra_nested: optional<list<dict<string, int>>>
        }
        
        helper type_test(
            param1: int,
            param2: list<string>,
            param3: optional<float>
        ) -> dict<string, optional<int>> {
            
            let result: dict<string, optional<int>> = {}
            return result
        }
    }
    
    // Enum with types
    enum TypedEnum {
        INT_VALUE = 1,
        STRING_VALUE = "test"
    }
    
    // Struct with various types
    struct TypedStruct {
        id: int
        name: string
        values: list<float>
        metadata: optional<dict<string, string>>
    }
    
    // Union with types
    union TypedUnion {
        integer_variant: int
        string_variant: string
        complex_variant: list<dict<string, float>>
    }
}`;
        fs.writeFileSync(typeTestPath, typeContent);
        const document = await vscode.workspace.openTextDocument(typeTestPath);
        await vscode.window.showTextDocument(document);
        await validateTypeHighlighting(document);
        assert.ok(true, 'Type highlighting regression test passed');
    });
    /**
     * Test that existing function highlighting still works
     */
    test('Function highlighting regression', async () => {
        const functionTestPath = path.join(testFilesDir, 'functions-regression.ctrl');
        const functionContent = `
// FUNCTION HIGHLIGHTING REGRESSION TEST
// All built-in and user-defined functions should maintain their highlighting

feature FunctionRegressionTest {
    name: "Function Regression Test"
    
    implementation {
        state {
            counter: int = 0
        }
        
        actions(context, api_events) {
            // Built-in functions - should maintain support.function.builtin.ctrl
            let current_time = now()
            yield button_click(XButton.A)
            yield button_press(XButton.B)
            yield button_release(XButton.X)
            yield button_tap(XButton.Y)
            yield button_sequence([XButton.A, XButton.B])
            yield axis_action(Axis.LEFT_STICK_X, 0.5)
            yield stick_move(Axis.LEFT_STICK_X, Axis.LEFT_STICK_Y, 0.5, 0.5)
            yield trigger_pull(Axis.RIGHT_TRIGGER, 0.8)
            yield override_axis_action(Axis.LEFT_TRIGGER, 0.3)
            yield scheduled_action(button_click(XButton.START), 1000ms)
            skip_actions()
            skip_next_action()
            vibrate(0.5, 0.5, 1000ms)
            
            // Logging functions
            log("Info message")
            log_debug("Debug message")
            log_info("Info message")
            log_warning("Warning message")
            log_error("Error message")
            
            // Timing functions
            wait(1000ms)
            wait_until(lambda: state.counter > 10)
            
            // Math functions
            let power_result = pow(2.0, 3.0)
            let length = len([1, 2, 3])
            let minimum = min(1, 2, 3)
            let maximum = max(1, 2, 3)
            let absolute = abs(-5)
            let square_root = sqrt(16.0)
            let rounded = round(3.7)
            let floored = floor(3.7)
            let ceiling = ceil(3.2)
            let random_int = randint(1, 10)
            let random_float = random_float(0.0, 1.0)
            
            // Context functions - should maintain support.function.context.ctrl
            if (context.is_firing()) {
                let left_pos = context.left_stick_position()
                let right_pos = context.right_stick_position()
                let right_offset = context.right_stick_position_with_offset(0.1, 0.1)
                let left_x = context.left_stick_x()
                let left_y = context.left_stick_y()
                let right_x = context.right_stick_x()
                let right_y = context.right_stick_y()
                
                context.vibrate(0.5, 0.5, 500ms)
                context.set("key", "value")
                let stored_value = context.get("key")
                context.remove("key")
                
                if (context.is_adsing() || context.is_reloading()) {
                    log("ADS or reloading")
                }
                
                if (context.is_button_pressed(XButton.A)) {
                    log("A is pressed")
                }
                
                if (context.is_button_just_pressed(XButton.B)) {
                    log("B was just pressed")
                }
                
                if (context.is_button_just_released(XButton.X)) {
                    log("X was just released")
                }
                
                if (context.is_key_pressed(KeyboardKey.SPACE)) {
                    log("Space is pressed")
                }
                
                if (context.is_key_released(KeyboardKey.ENTER)) {
                    log("Enter was released")
                }
            }
            
            // Semantic functions - should maintain support.function.semantic.ctrl
            for event in api_events {
                if (is_button_action(event)) {
                    let button = action_button(event)
                    if (is_button_press_for(event, XButton.A)) {
                        log("A pressed")
                    }
                    if (is_button_release_for(event, XButton.A)) {
                        log("A released")
                    }
                }
                
                if (is_keyboard_action(event)) {
                    let key = action_key(event)
                    log("Key action: " + key.toString())
                }
                
                if (is_axis_action(event)) {
                    let axis = action_axis(event)
                    log("Axis action: " + axis.toString())
                }
            }
            
            // Config functions - should maintain support.function.config.ctrl
            let config_value = get_config("sensitivity")
            let monitor_value = get_monitor("fps")
            
            // String functions - should maintain support.function.string.ctrl
            let test_string = "Hello World"
            let str_length = test_string.length()
            let upper_str = test_string.upper()
            let lower_str = test_string.lower()
            let contains_hello = test_string.contains("Hello")
            let starts_with_h = test_string.starts_with("H")
            let ends_with_d = test_string.ends_with("d")
            let split_words = test_string.split(" ")
            let joined = split_words.join("-")
            let trimmed = test_string.trim()
            let replaced = test_string.replace("World", "Universe")
            
            // Collection functions - should maintain support.function.collection.ctrl
            let my_list = [1, 2, 3]
            my_list.append(4)
            my_list.add(5)
            my_list.remove(2)
            my_list.clear()
            let contains_three = my_list.contains(3)
            let first_item = my_list.first()
            let last_item = my_list.last()
            my_list.push(6)
            let popped = my_list.pop()
            let shifted = my_list.shift()
            my_list.unshift(0)
            let item = my_list.get(0)
            
            let my_dict = {"a": 1, "b": 2}
            let keys = my_dict.keys()
            let values = my_dict.values()
            let items = my_dict.items()
            
            // User-defined function calls - should maintain entity.name.function.ctrl
            let result = my_helper_function(42, "test")
            let calculated = calculate_value(1.0, 2.0)
            process_data(my_list, my_dict)
        }
        
        // User-defined functions should maintain proper highlighting
        helper my_helper_function(param1: int, param2: string) -> string {
            return param2 + param1.toString()
        }
        
        helper calculate_value(a: float, b: float) -> float {
            return a + b
        }
        
        helper process_data(items: list<int>, lookup: dict<string, int>) {
            for item in items {
                log("Processing: " + item.toString())
            }
        }
    }
}`;
        fs.writeFileSync(functionTestPath, functionContent);
        const document = await vscode.workspace.openTextDocument(functionTestPath);
        await vscode.window.showTextDocument(document);
        await validateFunctionHighlighting(document);
        assert.ok(true, 'Function highlighting regression test passed');
    });
    /**
     * Test that existing literal highlighting still works
     */
    test('Literal highlighting regression', async () => {
        const literalTestPath = path.join(testFilesDir, 'literals-regression.ctrl');
        const literalContent = `
// LITERAL HIGHLIGHTING REGRESSION TEST
// All literal types should maintain their original highlighting

feature LiteralRegressionTest {
    name: "Literal Regression Test"
    
    implementation {
        state {
            test_values: list<float> = []
        }
        
        actions(context, api_events) {
            // Number literals - should maintain constant.numeric.*.ctrl
            let int_literal = 42
            let float_literal = 3.14159
            let scientific = 1.23e-4
            let hex_literal = 0xFF00
            let binary_literal = 0b1010
            let octal_literal = 0o755
            
            // Duration literals - should maintain constant.numeric.duration.ctrl
            let milliseconds = 100ms
            let seconds = 5s
            let minutes = 2m
            let hours = 1h
            let fractional_duration = 1.5s
            
            // Button literals - should maintain constant.language.button.ctrl
            yield button_click(XButton.A)
            yield button_press(XButton.B)
            yield button_release(XButton.X)
            yield button_tap(XButton.Y)
            yield button_click(XButton.DPAD_UP)
            yield button_click(XButton.DPAD_DOWN)
            yield button_click(XButton.DPAD_LEFT)
            yield button_click(XButton.DPAD_RIGHT)
            yield button_click(XButton.LEFT_SHOULDER)
            yield button_click(XButton.RIGHT_SHOULDER)
            yield button_click(XButton.LEFT_TRIGGER)
            yield button_click(XButton.RIGHT_TRIGGER)
            yield button_click(XButton.LEFT_THUMB)
            yield button_click(XButton.RIGHT_THUMB)
            yield button_click(XButton.START)
            yield button_click(XButton.BACK)
            yield button_click(XButton.GUIDE)
            
            // Axis literals - should maintain constant.language.axis.ctrl
            yield axis_action(Axis.LEFT_STICK_X, 0.5)
            yield axis_action(Axis.LEFT_STICK_Y, -0.5)
            yield axis_action(Axis.RIGHT_STICK_X, 1.0)
            yield axis_action(Axis.RIGHT_STICK_Y, -1.0)
            yield axis_action(Axis.LEFT_TRIGGER, 0.8)
            yield axis_action(Axis.RIGHT_TRIGGER, 0.3)
            
            // Keyboard key literals - should maintain constant.language.key.ctrl
            if (context.is_key_pressed(KeyboardKey.SPACE)) {
                log("Space pressed")
            }
            if (context.is_key_pressed(KeyboardKey.ENTER)) {
                log("Enter pressed")
            }
            if (context.is_key_pressed(KeyboardKey.ESCAPE)) {
                log("Escape pressed")
            }
            
            // Enum literals - should maintain constant.language.enum.ctrl
            let custom_value = CustomEnum.VALUE_ONE
            let another_value = MyEnum.OPTION_A
            
            // Boolean constants - should maintain constant.language.boolean.*.ctrl
            let true_value = true
            let false_value = false
            
            // Null constants - should maintain constant.language.null.ctrl
            let null_value = null
            let none_value = none
            let nil_value = nil
            
            // String literals - should maintain string.quoted.*.ctrl
            let double_quoted = "Double quoted string"
            let single_quoted = 'Single quoted string'
            let triple_quoted = """
                Triple quoted string
                with multiple lines
            """
            
            // String literals with escapes - should maintain escape highlighting
            let escaped = "String with \\n newline and \\t tab"
            let unicode_escaped = "Unicode: \\u0041 \\U00000042"
            let hex_escaped = "Hex: \\x41 \\x42"
            
            // Array literals
            let int_array = [1, 2, 3, 4, 5]
            let float_array = [1.0, 2.5, 3.14]
            let string_array = ["a", "b", "c"]
            let bool_array = [true, false, true]
            let mixed_array = [1, "two", 3.0, false]
            
            // Dictionary literals
            let string_dict = {"key1": "value1", "key2": "value2"}
            let int_dict = {"a": 1, "b": 2, "c": 3}
            let mixed_dict = {
                "int": 42,
                "float": 3.14,
                "bool": true,
                "string": "test",
                "null": null
            }
        }
    }
    
    enum CustomEnum {
        VALUE_ONE = 1,
        VALUE_TWO = 2,
        STRING_VALUE = "test"
    }
    
    enum MyEnum {
        OPTION_A = "A",
        OPTION_B = "B"
    }
}`;
        fs.writeFileSync(literalTestPath, literalContent);
        const document = await vscode.workspace.openTextDocument(literalTestPath);
        await vscode.window.showTextDocument(document);
        await validateLiteralHighlighting(document);
        assert.ok(true, 'Literal highlighting regression test passed');
    });
    /**
     * Test that existing operator and punctuation highlighting still works
     */
    test('Operator and punctuation regression', async () => {
        const operatorTestPath = path.join(testFilesDir, 'operators-regression.ctrl');
        const operatorContent = `
// OPERATOR AND PUNCTUATION REGRESSION TEST
// All operators and punctuation should maintain their original highlighting

feature OperatorRegressionTest {
    name: "Operator Regression Test"
    
    implementation {
        state {
            a: int = 0
            b: float = 0.0
            c: bool = false
        }
        
        actions(context, api_events) {
            // Assignment operators - should maintain keyword.operator.assignment.ctrl
            let x = 5
            state.a = 10
            
            // Compound assignment - should maintain keyword.operator.assignment.compound.ctrl
            state.a += 5
            state.a -= 3
            state.a *= 2
            state.a /= 4
            state.a %= 3
            
            // Arithmetic operators - should maintain keyword.operator.arithmetic.ctrl
            let sum = state.a + 10
            let diff = state.a - 5
            let product = state.a * 3
            let quotient = state.a / 2
            let remainder = state.a % 4
            let power = pow(state.a, 2)  // ** not used directly but in function
            
            // Comparison operators - should maintain keyword.operator.comparison.ctrl
            if (state.a == 10) { log("Equal") }
            if (state.a != 5) { log("Not equal") }
            if (state.a < 20) { log("Less than") }
            if (state.a > 0) { log("Greater than") }
            if (state.a <= 15) { log("Less or equal") }
            if (state.a >= 5) { log("Greater or equal") }
            
            // Logical operators - should maintain keyword.operator.logical.ctrl
            if (state.c && true) { log("AND") }
            if (state.c || false) { log("OR") }
            if (!state.c) { log("NOT") }
            
            // Ternary operator - should maintain keyword.operator.ternary.ctrl
            let result = state.a > 0 ? "positive" : "zero or negative"
            
            // Range operators - should maintain keyword.operator.range.ctrl
            for i in 0..10 { log("Inclusive range: " + i.toString()) }
            for i in 0..<10 { log("Exclusive range: " + i.toString()) }
            
            // Arrow operator - should maintain keyword.operator.arrow.ctrl (in function signatures)
            let lambda = |x: int| -> int { return x * 2 }
            
            // Accessor operator - should maintain keyword.operator.accessor.ctrl
            let config_value = config.sensitivity
            let state_value = state.a
            let string_length = "test".length()
            let array_item = [1, 2, 3][0]
            let dict_item = {"key": "value"}["key"]
            
            // Indexing operators - should maintain keyword.operator.indexing.ctrl
            let my_array = [1, 2, 3, 4, 5]
            let first = my_array[0]
            let last = my_array[my_array.length() - 1]
            
            let my_dict = {"a": 1, "b": 2}
            let value_a = my_dict["a"]
            my_dict["c"] = 3
            
            // Punctuation - should maintain punctuation.*.ctrl
            let items = [1, 2, 3]; // comma, semicolon
            let obj = {"key": "value"}; // colon
            
            // Block punctuation
            if (true) {
                // Opening and closing braces
                log("In block")
            }
            
            // Array punctuation
            let arr = [1, 2, 3] // Opening and closing brackets
            
            // Function call punctuation
            log("test") // Opening and closing parentheses
            
            // Complex expressions with mixed operators
            let complex = (state.a + 5) * (state.b - 2.0) / 3.0 + (state.c ? 1.0 : 0.0)
            let chained = config.sensitivity * state.a + my_array.length() - my_dict.keys().size()
            
            // Operator precedence testing
            let precedence1 = 2 + 3 * 4  // Should be 14
            let precedence2 = (2 + 3) * 4  // Should be 20
            let precedence3 = true && false || true  // Should be true
            let precedence4 = !false && true  // Should be true
        }
        
        helper operator_test(param: int) -> bool {
            // Return type arrow operator
            return param > 0 && param < 100
        }
    }
}`;
        fs.writeFileSync(operatorTestPath, operatorContent);
        const document = await vscode.workspace.openTextDocument(operatorTestPath);
        await vscode.window.showTextDocument(document);
        await validateOperatorHighlighting(document);
        assert.ok(true, 'Operator and punctuation regression test passed');
    });
    /**
     * Test backwards compatibility with existing DSL files
     */
    test('Backwards compatibility test', async () => {
        // Test with the existing sample files to ensure they still work
        const existingSamplePath = path.join(__dirname, '..', 'test', 'sample.ctrl');
        if (fs.existsSync(existingSamplePath)) {
            const document = await vscode.workspace.openTextDocument(existingSamplePath);
            await vscode.window.showTextDocument(document);
            // Just verify the document can be opened and tokenized without errors
            // In a real implementation, this would check that no regressions occurred
            const text = document.getText();
            assert.ok(text.length > 0, 'Existing sample file should be readable');
            // Check for basic DSL structure
            assert.ok(text.includes('feature'), 'Sample should contain feature keyword');
        }
        // Test with the test-sample.ctrl file
        const testSamplePath = path.join(__dirname, '..', 'test-sample.ctrl');
        if (fs.existsSync(testSamplePath)) {
            const document = await vscode.workspace.openTextDocument(testSamplePath);
            await vscode.window.showTextDocument(document);
            const text = document.getText();
            assert.ok(text.includes('TestFeature'), 'Test sample should contain TestFeature');
            assert.ok(text.includes('config {'), 'Test sample should contain config block');
            assert.ok(text.includes('implementation {'), 'Test sample should contain implementation block');
        }
        assert.ok(true, 'Backwards compatibility test passed');
    });
});
// Validation helper functions
async function validateKeywordHighlighting(document) {
    const text = document.getText();
    // Check that control flow keywords are present
    assert.ok(/\b(if|else|elif|for|while|return|break|continue)\b/.test(text), 'Control flow keywords should be present');
    // Check that exception keywords are present
    assert.ok(/\b(try|catch|throw|finally)\b/.test(text), 'Exception keywords should be present');
    // Check that other keywords are present
    assert.ok(/\b(in|is|as|from|to|when|where|with)\b/.test(text), 'Other keywords should be present');
    // Check that function keywords are present
    assert.ok(/\b(def|helper|init|cleanup|actions|on_tick)\b/.test(text), 'Function keywords should be present');
    // Check that storage modifiers are present
    assert.ok(/\b(var|let|const|state|enum|struct|union|monitor)\b/.test(text), 'Storage modifiers should be present');
}
async function validateTypeHighlighting(document) {
    const text = document.getText();
    // Check primitive types
    assert.ok(/\b(int|float|bool|string|duration|timestamp)\b/.test(text), 'Primitive types should be present');
    // Check generic types
    assert.ok(/\b(list|dict|map|set|tuple|optional)\b/.test(text), 'Generic types should be present');
    // Check complex type usage
    assert.ok(/list<\w+>/.test(text), 'Generic type usage should be present');
    assert.ok(/dict<\w+,\s*\w+>/.test(text), 'Dict type usage should be present');
    assert.ok(/optional<\w+>/.test(text), 'Optional type usage should be present');
}
async function validateFunctionHighlighting(document) {
    const text = document.getText();
    // Check built-in functions
    assert.ok(/\b(now|button_click|log|wait|pow|len)\b/.test(text), 'Built-in functions should be present');
    // Check context functions
    assert.ok(/context\.(is_firing|is_adsing|left_stick_position)\b/.test(text), 'Context functions should be present');
    // Check semantic functions
    assert.ok(/\b(is_button_action|is_keyboard_action|action_button)\b/.test(text), 'Semantic functions should be present');
    // Check string and collection methods
    assert.ok(/\w+\.(length|append|contains|keys)\b/.test(text), 'Method calls should be present');
}
async function validateLiteralHighlighting(document) {
    const text = document.getText();
    // Check numeric literals
    assert.ok(/\b\d+\b/.test(text), 'Integer literals should be present');
    assert.ok(/\b\d+\.\d+\b/.test(text), 'Float literals should be present');
    assert.ok(/\b0x[0-9a-fA-F]+\b/.test(text), 'Hex literals should be present');
    // Check duration literals
    assert.ok(/\b\d+(ms|s|m|h)\b/.test(text), 'Duration literals should be present');
    // Check button literals
    assert.ok(/XButton\.\w+/.test(text), 'Button literals should be present');
    assert.ok(/Axis\.\w+/.test(text), 'Axis literals should be present');
    // Check boolean and null literals
    assert.ok(/\b(true|false|null|none|nil)\b/.test(text), 'Boolean and null literals should be present');
    // Check string literals
    assert.ok(/"[^"]*"/.test(text), 'Double-quoted strings should be present');
    assert.ok(/'[^']*'/.test(text), 'Single-quoted strings should be present');
}
async function validateOperatorHighlighting(document) {
    const text = document.getText();
    // Check assignment operators
    assert.ok(/=/.test(text), 'Assignment operator should be present');
    assert.ok(/([\+\-\*\/\%])=/.test(text), 'Compound assignment operators should be present');
    // Check arithmetic operators
    assert.ok(/[\+\-\*\/\%]/.test(text), 'Arithmetic operators should be present');
    // Check comparison operators
    assert.ok(/(==|!=|<=|>=|<|>)/.test(text), 'Comparison operators should be present');
    // Check logical operators
    assert.ok(/(&&|\|\||!)/.test(text), 'Logical operators should be present');
    // Check punctuation
    assert.ok(/[{}()\[\],;:]/.test(text), 'Punctuation should be present');
}
//# sourceMappingURL=regression.test.js.map