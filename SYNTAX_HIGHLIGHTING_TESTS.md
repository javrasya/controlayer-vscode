# Controlayer DSL Syntax Highlighting Tests

This document provides comprehensive documentation for the syntax highlighting test suite that validates the enhanced TextMate grammar patterns for context-aware variable detection.

## Overview

The Controlayer DSL VS Code extension has been enhanced with context-aware variable detection that provides different syntax highlighting for:

- **Config fields** (`variable.config.field.ctrl`) - Field names in config blocks
- **State fields** (`variable.state.field.ctrl`) - Field names in state blocks  
- **Local variables** (`variable.local.ctrl`) - Variables in method bodies
- **Config types** (`support.type.config.ctrl`) - Types in config field definitions
- **State types** (`support.type.state.ctrl`) - Types in state field definitions

## Test Structure

### 1. Grammar Pattern Tests (`test/grammar.test.ts`)

**Purpose**: Unit tests for individual grammar patterns

**Test Cases**:
- Config field pattern matching: `my_field: float { ... }`
- State variable pattern matching: `counter: int = 0`
- Local variable pattern matching within methods
- Type highlighting in different contexts
- Variable access patterns: `config.field`, `state.field`
- Precedence rules: ensure specific patterns override generic ones

**Example Test**:
```typescript
test('Config field pattern matching', async () => {
    const content = `
config {
    my_field: float {
        title: "Test Field"
        default: 0.5
    }
}`;
    // Validates that my_field gets variable.config.field.ctrl scope
    // and float gets support.type.config.ctrl scope
});
```

### 2. Integration Tests (`test/integration.test.ts`)

**Purpose**: Test complete DSL feature files with mixed variable types

**Test Cases**:
- Complete feature with all variable types
- Nested block contexts (feature → config/implementation → state/methods)
- Edge cases: complex types, generic types, optional types
- Real-world DSL patterns

**Example Test**:
```typescript
test('Complete feature syntax highlighting', async () => {
    // Creates a comprehensive test feature file with:
    // - Config blocks with various field types
    // - State blocks with complex initialization
    // - Methods with mixed variable usage
    // - Nested scopes and complex expressions
});
```

### 3. Visual Verification Tests (`test/visual-verification.test.ts`)

**Purpose**: Create test files for visual inspection and token scope validation

**Test Cases**:
- Visual test samples for different variable types
- Token scope validation
- Theme compatibility verification (Dark+, Light+, Monokai, etc.)
- Syntax highlighting boundaries

**Generated Files** (in `/test/visual-samples/`):
- `config-fields.ctrl` - Config field highlighting examples
- `state-variables.ctrl` - State variable highlighting examples
- `local-variables.ctrl` - Local variable highlighting examples
- `mixed-variables.ctrl` - All variable types together
- `complex-types.ctrl` - Complex and generic type examples
- `edge-cases.ctrl` - Edge cases and boundary conditions

### 4. Regression Tests (`test/regression.test.ts`)

**Purpose**: Ensure existing DSL syntax highlighting still works

**Test Cases**:
- Keyword highlighting regression
- Type highlighting regression
- Function highlighting regression
- Literal highlighting regression
- Operator and punctuation regression
- Backwards compatibility with existing DSL files

**Example Test**:
```typescript
test('Keyword highlighting regression', async () => {
    // Tests that all existing keywords maintain their original highlighting:
    // - Control flow: if, else, for, while, return, break, continue
    // - Exception: try, catch, throw, finally
    // - Function: def, helper, init, cleanup, actions, on_tick
    // - Storage: var, let, const, state, enum, struct, union
});
```

### 5. Edge Case Tests (`test/edge-cases.test.ts`)

**Purpose**: Test complex scenarios and boundary conditions

**Test Cases**:
- Complex generic type patterns: `dict<string, list<optional<float>>>`
- Unusual field and variable names: single chars, underscores, long names
- Nested pattern contexts and scope boundaries
- Boundary conditions and error cases
- Performance with large files and many patterns

**Example Test**:
```typescript
test('Complex generic type patterns', async () => {
    // Tests deeply nested generics like:
    // ultra_nested: dict<string, list<optional<dict<string, float>>>>
    // multi_generic: tuple<list<int>, dict<string, bool>, optional<float>>
});
```

## Running the Tests

### Automated Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- --grep "Grammar Pattern Tests"
npm test -- --grep "Integration Tests"
npm test -- --grep "Regression Tests"
```

### Manual Visual Testing

1. **Open Visual Test Files**:
   - Navigate to `/test/visual-samples/`
   - Open `.ctrl` files in VS Code

2. **Switch Themes** (Ctrl+K Ctrl+T):
   - Dark+ (default dark)
   - Light+ (default light)
   - Monokai
   - Solarized Dark
   - High Contrast

3. **Verify Variable Highlighting**:
   - Config fields should be visually distinct
   - State fields should be different from config
   - Local variables should be different from both
   - Types should be appropriately highlighted

## Expected Behavior

### Config Fields
```ctrl
config {
    my_field: float {           // my_field → variable.config.field.ctrl
        title: "My Field"       // float → support.type.config.ctrl
        default: 1.0
    }
    simple_field: int           // simple_field → variable.config.field.ctrl
                               // int → support.type.config.ctrl
}
```

### State Variables
```ctrl
state {
    counter: int = 0           // counter → variable.state.field.ctrl
                              // int → support.type.state.ctrl
    history: list<float> = []  // history → variable.state.field.ctrl
                              // list<float> → support.type.state.ctrl
}
```

### Local Variables
```ctrl
actions(context, api_events) {
    let local_var: float = 0.5    // local_var → variable.local.ctrl
    var another_var = 42          // another_var → variable.local.ctrl
    const CONSTANT = 100          // CONSTANT → variable.local.ctrl
    
    local_var = config.my_field   // local_var → variable.local.ctrl
                                 // my_field → variable.config.field.ctrl
    state.counter = another_var   // counter → variable.state.field.ctrl
                                 // another_var → variable.local.ctrl
}
```

### Variable Access Patterns
```ctrl
// Config access
config.my_field              // my_field → variable.config.field.ctrl
config.simple_field         // simple_field → variable.config.field.ctrl

// State access  
state.counter               // counter → variable.state.field.ctrl
state.history              // history → variable.state.field.ctrl

// Local variables
local_var                  // local_var → variable.local.ctrl
another_var               // another_var → variable.local.ctrl
```

## Troubleshooting

### Common Issues

1. **Grammar not loading**: Check that `controlayer.tmLanguage.json` is valid JSON
2. **Scopes not applying**: Verify pattern order in grammar (specific before generic)
3. **Performance issues**: Check for complex regex patterns in large files
4. **Theme compatibility**: Test with multiple VS Code themes

### Debug Steps

1. **Check grammar validity**:
   ```bash
   # Validate JSON syntax
   cat syntaxes/controlayer.tmLanguage.json | jq .
   ```

2. **Inspect token scopes**:
   - Open Command Palette (Ctrl+Shift+P)
   - Run "Developer: Inspect Editor Tokens and Scopes"
   - Click on variables to see their scopes

3. **Test with minimal examples**:
   - Start with simple config/state/local variable examples
   - Gradually add complexity

### Performance Considerations

- Grammar patterns are processed in order (first match wins)
- Complex regex patterns can slow down tokenization
- Large files with many variables may impact performance
- Use performance test to benchmark tokenization speed

## Contributing

When adding new syntax highlighting features:

1. **Add unit tests** in `grammar.test.ts` for new patterns
2. **Add integration tests** in `integration.test.ts` for complete scenarios  
3. **Add visual samples** in `visual-verification.test.ts` for manual testing
4. **Add regression tests** to ensure existing functionality works
5. **Test edge cases** for unusual patterns and boundary conditions
6. **Update documentation** with new scopes and behavior

## Files Created

### Test Files
- `/test/grammar.test.ts` - Grammar pattern unit tests
- `/test/integration.test.ts` - Integration tests for complete DSL files
- `/test/visual-verification.test.ts` - Visual verification and token scope tests
- `/test/regression.test.ts` - Regression tests for existing functionality
- `/test/edge-cases.test.ts` - Edge case and boundary condition tests
- `/test/syntax-highlighting.test.ts` - Main test runner and helper functions

### Visual Test Samples
- `/test/visual-samples/config-fields.ctrl` - Config field examples
- `/test/visual-samples/state-variables.ctrl` - State variable examples
- `/test/visual-samples/local-variables.ctrl` - Local variable examples
- `/test/visual-samples/mixed-variables.ctrl` - Mixed variable types
- `/test/visual-samples/complex-types.ctrl` - Complex type examples
- `/test/visual-samples/edge-cases.ctrl` - Edge cases
- `/test/visual-samples/theme-compatibility.ctrl` - Theme testing
- `/test/visual-samples/boundary-test.ctrl` - Boundary conditions

### Enhanced Grammar Features
- Context-aware variable detection in `controlayer.tmLanguage.json`
- New scopes: `variable.config.field.ctrl`, `variable.state.field.ctrl`, `variable.local.ctrl`
- Enhanced type scopes: `support.type.config.ctrl`, `support.type.state.ctrl`
- Block context tracking for config, state, and method blocks
- Precedence rules ensuring specific patterns override generic ones

This comprehensive test suite ensures that the enhanced syntax highlighting works correctly across all scenarios while maintaining backwards compatibility with existing DSL files.