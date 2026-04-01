# Controlayer DSL Extension - Deployment Guide

## Overview

This guide covers the complete deployment process for the Controlayer DSL VS Code Extension with enhanced syntax highlighting features.

**Version**: 1.1.0  
**Features**: Context-aware variable highlighting with distinct colors for local, state, and config variables

## 📋 Pre-Deployment Checklist

### ✅ Development Requirements
- [ ] Node.js 18+ installed
- [ ] VS Code installed with CLI access (`code` command)
- [ ] npm dependencies installed (`npm ci`)
- [ ] TypeScript compilation successful (`npm run compile`)
- [ ] All tests passing (`npm test`)
- [ ] Linting clean (`npm run lint`)

### ✅ Enhanced Syntax Highlighting Validation
- [ ] Grammar file contains `variable.local.ctrl` scopes
- [ ] Grammar file contains `variable.state.field.ctrl` scopes  
- [ ] Grammar file contains `variable.config.field.ctrl` scopes
- [ ] Test files validate context-aware highlighting
- [ ] Visual verification tests pass

## 🚀 Deployment Methods

### Method 1: Automated Scripts (Recommended)

#### Quick Build and Install
```bash
cd vscode-extension

# Build, package, and validate
./scripts/build-and-package.sh

# Install and test
./scripts/install-and-validate.sh
```

#### What the Scripts Do

**build-and-package.sh**:
- ✅ Installs dependencies (`npm ci`)
- ✅ Runs linting (`npm run lint`) 
- ✅ Compiles TypeScript (`npm run compile`)
- ✅ Validates enhanced syntax highlighting features
- ✅ Runs test suite (`npm test`)
- ✅ Packages VSIX using `npx @vscode/vsce package`
- ✅ Validates VSIX contents and structure
- ✅ Generates build report

**install-and-validate.sh**:
- ✅ Finds and validates VSIX package
- ✅ Uninstalls existing version (optional)
- ✅ Installs new VSIX via VS Code CLI
- ✅ Creates test files for syntax highlighting verification
- ✅ Opens VS Code with test file
- ✅ Generates installation report

### Method 2: Manual Deployment

#### Step 1: Build Extension
```bash
cd vscode-extension
npm ci                    # Install dependencies
npm run lint             # Validate code quality
npm run compile          # Compile TypeScript
npm test                 # Run test suite
```

#### Step 2: Validate Enhanced Features
```bash
# Check grammar file for enhanced scopes
grep -c "variable.local.ctrl" syntaxes/controlayer.tmLanguage.json
grep -c "variable.state.field.ctrl" syntaxes/controlayer.tmLanguage.json  
grep -c "variable.config.field.ctrl" syntaxes/controlayer.tmLanguage.json
```

All counts should be > 0.

#### Step 3: Package VSIX
```bash
npx @vscode/vsce package --allow-missing-repository --allow-star-activation
```

This creates `controlayer-dsl-1.1.0.vsix`.

#### Step 4: Install Extension
```bash
# Install via CLI
code --install-extension controlayer-dsl-1.1.0.vsix

# OR via VS Code UI:
# Ctrl+Shift+P → "Extensions: Install from VSIX..." → Select file
```

#### Step 5: Validate Installation
```bash
# Check extension is installed
code --list-extensions | grep controlayer.ctrl-dsl

# Should output: controlayer.ctrl-dsl@1.1.0
```

## 🧪 Quality Assurance Testing

### Automated Testing (CI/CD)
The GitHub Actions workflow (`.github/workflows/ci.yml`) runs:
- Code linting and compilation
- Full test suite execution
- Grammar file validation
- VSIX packaging and content verification
- Enhanced syntax highlighting feature validation

### Manual Testing Checklist

#### ✅ Syntax Highlighting Verification
1. Open a `.ctrl` file in VS Code
2. Check local variables have distinct highlighting:
   ```ctrl
   on_tick(context, api_events) {
       let local_var: float = 0.5    // Should have unique color
       var counter = 42              // Different from state/config
   }
   ```

3. Check state field access highlighting:
   ```ctrl
   state {
       is_active: bool = false
   }
   
   on_tick(context, api_events) {
       is_active = true              // Should have state-specific color
   }
   ```

4. Check config field access highlighting:
   ```ctrl
   config {
       intensity: float { default: 1.0 }
   }
   
   on_tick(context, api_events) {
       value = config.intensity      // Should have config-specific color
   }
   ```

#### ✅ Feature Validation
- [ ] Extension activates for `.ctrl` files
- [ ] Code completion working (Ctrl+Space)
- [ ] Hover documentation displays
- [ ] Snippets available and working
- [ ] Error detection and diagnostics
- [ ] Go to Definition (F12) working

## 📁 Build Artifacts

After successful deployment, the following artifacts are generated:

```
vscode-extension/
├── artifacts/
│   ├── controlayer-dsl-1.1.0.vsix           # Main extension package
│   ├── build-report.txt                 # Build details and validation
│   └── installation-report.txt         # Installation details
├── out/                                 # Compiled TypeScript
└── test-installation/                   # Test files (temporary)
```

## 🔧 Troubleshooting

### Common Issues

#### "Extension not found" after installation
```bash
# Check VS Code extensions directory
ls ~/.vscode/extensions/ | grep controlayer

# Restart VS Code
code --quit && code
```

#### Grammar highlighting not working
1. Check VSIX contains grammar file:
   ```bash
   unzip -l controlayer-dsl-1.1.0.vsix | grep controlayer.tmLanguage.json
   ```

2. Validate grammar scopes in installed extension:
   ```bash
   # Check installed grammar
   grep "variable.local.ctrl" ~/.vscode/extensions/controlayer.ctrl-dsl-1.1.0/syntaxes/controlayer.tmLanguage.json
   ```

#### Build failures
1. Clear dependencies and rebuild:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run compile
   ```

2. Check Node.js version:
   ```bash
   node --version  # Should be 18+
   ```

### Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| E001 | Grammar file missing | Check `syntaxes/controlayer.tmLanguage.json` exists |
| E002 | Enhanced scopes missing | Validate grammar contains new variable scopes |
| E003 | VSIX packaging failed | Check `npx @vscode/vsce` is working |
| E004 | Installation failed | Check VS Code CLI access and permissions |
| E005 | Tests failing | Review test output and fix failing tests |

## 📊 Performance Metrics

### Expected Build Times
- Dependencies install: ~30 seconds
- TypeScript compilation: ~10 seconds  
- Test execution: ~45 seconds
- VSIX packaging: ~5 seconds
- **Total build time**: ~90 seconds

### Extension Size
- **Target size**: ~40KB VSIX
- **Grammar file**: ~25KB (enhanced with new scopes)
- **Compiled JS**: ~15KB

## 🔄 Version Management

### Updating Version
1. Update `package.json` version:
   ```json
   "version": "1.1.0"
   ```

2. Update `CHANGELOG.md` with new features

3. Rebuild and redeploy:
   ```bash
   ./scripts/build-and-package.sh
   ./scripts/install-and-validate.sh
   ```

### Release Tagging
```bash
# Tag the release
git tag -a v1.1.0 -m "Enhanced syntax highlighting with context-aware variables"
git push origin v1.1.0
```

## 📋 Deployment Verification

After deployment, verify:

✅ **Extension Installation**
- Extension appears in VS Code extensions list
- Correct version number displayed
- Extension activates for `.ctrl` files

✅ **Enhanced Syntax Highlighting** 
- Local variables have distinct colors
- State field access uses special highlighting
- Config field access uses unique colors
- Context-aware parsing works correctly

✅ **Feature Functionality**
- Code completion working
- Hover documentation displays
- Error detection active
- Snippets available

✅ **Performance**
- Extension loads quickly
- Syntax highlighting responsive
- No performance degradation in VS Code

## 🎯 Success Criteria

Deployment is successful when:

1. ✅ VSIX package builds without errors
2. ✅ All tests pass (unit, integration, visual, regression)
3. ✅ Extension installs successfully in VS Code
4. ✅ Enhanced syntax highlighting features work as expected
5. ✅ No performance regressions
6. ✅ Backwards compatibility maintained
7. ✅ All existing features continue to work

---

**Ready for local deployment! 🚀**

For questions or issues, refer to the troubleshooting section or check the build/installation reports generated by the automated scripts.