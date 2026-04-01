# Controlayer DSL TextMate Grammar Implementation

## Overview

This document describes the VS Code TextMate grammar enhancements implemented for Controlayer DSL syntax highlighting, providing context-aware variable detection and type highlighting.

## Implemented Features

### 1. Context-Aware Variable Detection

The grammar now supports three distinct variable scoping contexts:

#### A. Config Field Variables (`variable.config.field.ctrl`)
- **Context**: Within `config {}` blocks
- **Pattern**: Field definitions like `my_field: type`
- **Scope**: `variable.config.field.ctrl` for field names
- **Type Scope**: `support.type.config.ctrl` for type annotations
- **Examples**:
  ```ctrl
  config {
      my_config: float    // my_config = variable.config.field.ctrl
      enabled: bool       // enabled = variable.config.field.ctrl
  }
  ```

#### B. State Field Variables (`variable.state.field.ctrl`)
- **Context**: Within `state {}` blocks inside implementation
- **Pattern**: State variable definitions like `counter: int = 0`
- **Scope**: `variable.state.field.ctrl` for state field names
- **Type Scope**: `support.type.state.ctrl` for type annotations
- **Examples**:
  ```ctrl
  state {
      counter: int = 0        // counter = variable.state.field.ctrl
      is_active: bool = false // is_active = variable.state.field.ctrl
  }
  ```

#### C. Local Variables (`variable.local.ctrl`)
- **Context**: Within method bodies (actions, helpers, lifecycle methods)
- **Pattern**: Variable declarations and assignments
- **Scope**: `variable.local.ctrl` for local variable names
- **Examples**:
  ```ctrl
  actions(context, api_events) {
      let local_var: float = 0.5  // local_var = variable.local.ctrl
      var another_var = 10        // another_var = variable.local.ctrl
      result = calculation()      // result = variable.local.ctrl
  }
  ```

### 2. Variable Access Patterns

#### A. State Variable Access
- **Pattern**: `state.field_name`
- **Scopes**:
  - `state` → `variable.language.state.ctrl`
  - `field_name` → `variable.state.field.ctrl`

#### B. Config Variable Access
- **Pattern**: `config.field_name`
- **Scopes**:
  - `config` → `variable.language.config.ctrl`
  - `field_name` → `variable.config.field.ctrl`

### 3. Type Highlighting

#### A. Config Types (`support.type.config.ctrl`)
- Applied to type annotations in config field definitions
- Distinguishes config types from other type usages

#### B. State Types (`support.type.state.ctrl`)
- Applied to type annotations in state field definitions
- Provides visual distinction for state variable types

## Grammar Architecture

### Context-Aware Parsing
The implementation uses hierarchical pattern matching with meta scopes:

1. **Meta Scopes**: Track current context (config, state, method)
2. **Precedence Rules**: Specific patterns override generic ones
3. **Negative Lookbehinds**: Prevent conflicts between contexts

### Pattern Hierarchy
```
1. Specific context patterns (config-field-definitions, state-field-definitions)
2. Variable access patterns (state.field, config.field)
3. Local variable assignments (let/var/const declarations)
4. Generic variable references
5. Fallback variable pattern
```

### Key Patterns

#### Config Field Definitions
```json
{
  "begin": "(\\w+)\\s*:\\s*(\\w+(?:<[^>]+>)?)\\s*{",
  "beginCaptures": {
    "1": { "name": "variable.config.field.ctrl" },
    "2": { "name": "support.type.config.ctrl" }
  }
}
```

#### State Field Definitions
```json
{
  "match": "(\\w+)\\s*:\\s*(\\w+(?:<[^>]+>)?)\\s*(=)?",
  "captures": {
    "1": { "name": "variable.state.field.ctrl" },
    "2": { "name": "support.type.state.ctrl" },
    "3": { "name": "keyword.operator.assignment.ctrl" }
  }
}
```

#### Local Variable Assignments
```json
{
  "match": "\\b(let|var|const)\\s+(\\w+)\\s*(:\\s*(\\w+(?:<[^>]+>)?))?\\s*=",
  "captures": {
    "1": { "name": "storage.type.variable.ctrl" },
    "2": { "name": "variable.local.ctrl" },
    "4": { "name": "support.type.ctrl" }
  }
}
```

### Method Context Tracking
Methods are now parsed as block contexts with proper nesting:

```json
{
  "begin": "(actions)\\s*\\(([^)]*)\\)\\s*(->\\s*(\\w+(?:<[^>]+>)?))?\\s*{",
  "end": "}",
  "name": "meta.method.actions.ctrl",
  "patterns": [{ "include": "#method-body" }]
}
```

## Visual Differentiation

The implemented scope names enable theme-based color differentiation:

- **Config fields**: Distinguished color for configuration field names
- **State fields**: Different color for state variable names  
- **Local variables**: Distinct color for method-local variables
- **Type annotations**: Contextual type highlighting (config vs state)

## Testing

Use the provided `test-sample.ctrl` file to verify syntax highlighting:

1. Open the file in VS Code with the Controlayer extension
2. Verify different variable types show different colors
3. Check that context determines the highlighting (same name in different contexts)
4. Confirm type annotations are properly highlighted

## Scope Names Reference

| Context | Element | Scope Name |
|---------|---------|------------|
| Config Block | Field Name | `variable.config.field.ctrl` |
| Config Block | Type | `support.type.config.ctrl` |
| State Block | Field Name | `variable.state.field.ctrl` |
| State Block | Type | `support.type.state.ctrl` |
| Method Body | Local Variable | `variable.local.ctrl` |
| Variable Access | `state` keyword | `variable.language.state.ctrl` |
| Variable Access | `config` keyword | `variable.language.config.ctrl` |
| Variable Access | State field | `variable.state.field.ctrl` |
| Variable Access | Config field | `variable.config.field.ctrl` |

This implementation provides comprehensive context-aware syntax highlighting for Controlayer DSL, enabling developers to quickly distinguish between different variable types and their contexts within the code.