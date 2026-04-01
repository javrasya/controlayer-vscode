# Change Log

All notable changes to the "controlayer-dsl" extension will be documented in this file.

## [2.1.0] - 2025-12-04

### 🎯 Code Generation Improvements

#### Source Order Preservation
- **Element Ordering** - Generated Python code now preserves the source order of enums, structs, data blocks, config, and monitor blocks
- **Method Ordering** - Implementation methods (on_init, on_close, on_tick, custom methods) are now generated in source order

#### Enhanced Enum Generation
- **String Enum Inheritance** - Enums now inherit from `(str, Enum)` for better string compatibility
  - Direct string comparison: `FiringMechanism.AUTOMATIC == "Automatic"`
  - Improved serialization support

#### Default Value Factory
- **Mutable Defaults** - Uses `default_factory` for mutable types to avoid shared state issues
  - `default: []` → `default_factory=list`
  - `default: {}` → `default_factory=dict`
  - `default: StructName()` → `default_factory=StructName`

#### Model Configuration
- **Struct model_config** - Added `{"arbitrary_types_allowed": True, "validate_assignment": True}`
- **Data model_config** - Added `{"arbitrary_types_allowed": True}`

#### New Metadata Fields
- **Data Name Metadata** - Optional `name` field for UI display names
  - Example: `name: "External Mapping"` for class `ExternalMapping`
- **Display Field Metadata** - Optional `display_field` to specify which field represents an item in human-readable form
  - Example: `display_field: "name"` to show items by their name field in the UI

### 📝 Snippet Updates
- Updated all snippets to use modern syntax (`self.` instead of `state.`, `$ctrl.` for context methods)
- Added `name` field to data block snippet
- Updated enum syntax to use colon notation with string values
- Replaced old state block with on_init method pattern
- Added on_close method snippet

### 🔧 Syntax Highlighting
- Added `name` as a recognized metadata field option

## [1.2.0] - 2025-01-05

### 🚀 Advanced Auto-Completion & Language Intelligence

#### Context-Aware Completions
- **Context Method Completions** - Intelligent suggestions for `context.` with 24+ FeatureContext methods
  - Complete method signatures with parameter information
  - Hover documentation with examples for each method
  - Type-aware completion for method return values
- **Config Field Completions** - Dynamic completion for `self.config.` accessing user-defined configuration fields
  - Automatic discovery of config fields from feature definition
  - Type information and default values in completion details
  - Metadata and validation constraints shown in hover
- **State Variable Completions** - Intelligent completion for `self.state.` with runtime state variables
  - Type-aware completion based on state variable declarations
  - Collection method completions for list, dict, and other complex types
  - Proper scoping and visibility for state access

#### Python Backend Integration
- **Advanced Language Service** - New Python backend with comprehensive DSL parsing
  - PEG parser integration for accurate syntax analysis
  - AST-based semantic understanding of code structure
  - Intelligent symbol resolution and scope analysis
- **Enhanced Hover Provider** - Dynamic hover information with backend integration
  - Context-sensitive documentation based on cursor position
  - Automatic fallback to static hover when backend unavailable
  - Rich markdown formatting with code examples
- **Intelligent Diagnostics** - Semantic error detection beyond syntax checking
  - Advanced validation using Python backend analysis
  - Context-aware error messages with suggestions
  - Performance-optimized diagnostic updates

#### Language Provider Enhancements
- **Enhanced Go-to-Definition** - AST-based symbol navigation with precise location finding
- **Advanced Document Symbols** - Hierarchical symbol parsing with backend integration
- **Find References Provider** - Intelligent reference finding with semantic analysis
- **Safe Rename Provider** - Symbol renaming with validation and scope checking
- **Signature Help Provider** - Function signature assistance with parameter information

#### Performance & Reliability
- **Intelligent Caching** - Optimized completion and hover response times
- **Graceful Fallbacks** - Static completions when Python backend unavailable
- **Error Handling** - Comprehensive error recovery and logging
- **Configuration Options** - Fine-grained control over feature enablement

### Technical Improvements
- **Enhanced TypeScript Architecture** - Modular provider system with backend integration
- **Python Bridge Communication** - Robust communication layer with the Python language service
- **Comprehensive Testing** - Extended test suite covering all new completion features
- **Configuration Management** - New settings for controlling auto-completion behavior

### Configuration Options Added
- `ctrl.completion.enabled` - Enable/disable intelligent auto-completion
- `ctrl.completion.contextAware` - Control context-aware completions
- `ctrl.completion.backend` - Use Python backend for enhanced completions
- `ctrl.hover.dynamic` - Enable dynamic hover information
- `ctrl.diagnostics.advanced` - Advanced semantic diagnostics

### Backwards Compatibility
- Fully backwards compatible with existing DSL files and configurations
- Graceful degradation when Python backend unavailable
- All existing features and functionality preserved

## [1.1.0] - 2025-01-04

### Enhanced Syntax Highlighting

#### New Variable Context-Aware Highlighting
- **Local Variables** (`variable.local.ctrl`) - Distinct colors for variables declared and used within method bodies
- **State Variables** (`variable.state.field.ctrl`) - Special highlighting for state field access and assignments
- **Config Variables** (`variable.config.field.ctrl`) - Dedicated styling for configuration field references

#### Advanced Grammar Features
- **Context-Aware Parsing** - Variables are highlighted differently based on their scope and context
- **Hierarchical Scoping** - Proper precedence rules for nested variable contexts
- **Improved Pattern Matching** - Enhanced detection of variable declarations, assignments, and references

#### Technical Improvements
- **Enhanced TextMate Grammar** - Updated `controlayer.tmLanguage.json` with sophisticated pattern matching
- **Comprehensive Test Coverage** - Added unit tests, integration tests, visual verification, and regression tests
- **Performance Optimized** - Efficient parsing patterns that maintain VS Code responsiveness

#### Developer Experience
- **Visual Differentiation** - Local variables, state fields, and config fields now have distinct visual styling
- **Reduced Cognitive Load** - Easier to distinguish between different variable types at a glance
- **Better Code Navigation** - Enhanced syntax highlighting improves code readability and debugging

### Testing & Quality Assurance
- Added comprehensive grammar test suite
- Integration tests for context-aware highlighting
- Visual verification tests for proper color application
- Regression tests to prevent syntax highlighting regressions
- Automated test pipeline for continuous validation

### Backwards Compatibility
- Fully backwards compatible with existing DSL files
- No breaking changes to existing syntax highlighting
- Preserves all existing language features and functionality

## [1.0.0] - 2024-12-01

### Major Release - Production Ready

#### Complete Language Support
- Full DSL syntax highlighting for all constructs
- Advanced code completion and IntelliSense
- Rich hover documentation with examples
- Code snippets for common patterns
- Real-time diagnostics and validation
- Document formatting and error checking

#### Language Features
- Generic types support (`list<T>`, `dict<K,V>`, `optional<T>`)
- Enum definitions with string and numeric values
- Struct and union type definitions
- Match/case statement support
- Static method definitions
- State management with typed variables
- Monitor blocks for debugging
- Mathematical and string functions
- Keyboard and gamepad input support
- Nanosecond precision timing

#### Developer Tools
- Format Document command
- Validate Document command
- Go to Definition (F12)
- Symbol navigation and outline view
- Contextual error messages
- Theme compatibility

## [0.0.1] - 2024-01-30

### Initial Release
- Basic language support for Controlayer DSL files (`.ctrl`)
- Syntax highlighting with TextMate grammar
- Comment support (line and block comments)
- Bracket matching and auto-closing
- Basic code completion for keywords
- Hover information for language keywords
- Format document command (placeholder)
- Validate document command (placeholder)
- Indentation rules
- Folding support