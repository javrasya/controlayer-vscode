# Controlayer DSL

Full language support for **Controlayer DSL** (`.ctrl`) — a Python-like scripting language for building controller, keyboard, and mouse input features on the [Controlayer](https://controlayer.com) platform.

## What is Controlayer DSL?

Controlayer DSL lets you write input automation features using familiar Python-like syntax in a secure, sandboxed environment. Scripts are compiled to Python and executed within the Controlayer runtime to handle button remapping, macros, aim adjustments, and more.

![Controlayer DSL syntax highlighting](images/showcase.png)

## Features

### Syntax Highlighting

Rich, context-aware highlighting for all DSL constructs:

- **Blocks** — `feature`, `config`, `monitor`, `implementation`, `data`, `struct`, `enum`, `mcp`, `metadata`, `validate`
- **Lifecycle methods** — `on_init`, `on_tick`, `on_close`, custom `method` definitions
- **Control flow** — `if`/`elif`/`else`, `for`, `while`, `match`/`case`, `return`, `yield`, `break`, `continue`, `pass`
- **Expressions** — walrus operator `:=`, ternary `x if cond else y`, comprehensions, f-strings with `{interpolation}`
- **Types** — `int`, `float`, `str`, `bool`, `List`, `Dict`, `Tuple`, `Set`, `Data`, `DynamicData`, `Action`, and more
- **Operators** — arithmetic, comparison, bitwise (`<<`, `>>`, `~`, `&`, `|`, `^`), augmented assignments (`+=`, `**=`, `//=`, etc.)
- **`$ctrl` namespace** — runtime functions highlighted as a special namespace
- **String prefixes** — `f"..."`, `r"..."`, `b"..."`, `u"..."` and combinations
- **Number formats** — decimal, hex `0xFF`, binary `0b101`, octal `0o755`, scientific `1.5e-3`, underscore separators `1_000_000`
- **Security** — forbidden keywords (`import`, `class`, `eval`, `exec`, etc.) are marked as errors

### Snippets

50+ snippets to scaffold features quickly:

| Prefix | Description |
|-|-|
| `feature` | Full feature template with config and implementation |
| `gaming_feature` | Complete gaming feature with config, monitor, and lifecycle |
| `config` | Configuration block |
| `mcp` | MCP tools block with schema |
| `monitor` | Monitor/telemetry block |
| `data` | Data block with metadata |
| `struct` / `enum` | Type definitions |
| `method` | Custom method with return type |
| `on_init` / `on_tick` / `on_close` | Lifecycle methods |
| `if` / `ifelse` / `ifelif` / `for` / `while` / `match` | Control flow |
| `button_click` / `button_press` / `keyboard_click` | Input actions |
| `ctrl_info` / `ctrl_debug` / `ctrl_warning` / `ctrl_error` | Logging |
| `ctrl_now_ms` / `ctrl_elapsed_ms` | Timing |
| `getdata` / `getalldata` / `putdata` | Data operations |
| `firing` / `adsing` / `button_pressed` | State checks |
| `self` / `self_assign` / `self_increment` / `self_toggle` | State management |

### Language Intelligence (LSP)

When connected to the Controlayer LSP server:

- **Diagnostics** — real-time error detection
- **Autocomplete** — context-aware completions for `$ctrl` methods, config fields, state variables, and built-in functions
- **Hover info** — documentation and type info on hover
- **Go to Definition** — jump to config fields, state variables, methods, enums, and structs
- **Find References** — find all usages of a symbol
- **Rename** — safe symbol renaming
- **Signature Help** — parameter hints for function calls

### File Icon

`.ctrl` files display with the Controlayer icon in the file explorer.

## Extension Settings

| Setting | Description |
|-|-|
| `ctrl.lsp.serverPath` | Path to the Controlayer LSP server binary (leave blank to auto-detect) |

## Learn More

- [Controlayer Platform](https://controlayer.com)
- [DSL Repository](https://github.com/javrasya/controlayer-dsl)
