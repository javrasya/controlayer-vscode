#!/usr/bin/env node

/**
 * Test runner script for Controlayer DSL syntax highlighting tests
 * This script helps run and validate all syntax highlighting test components
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Controlayer DSL Syntax Highlighting Test Runner');
console.log('==============================================\n');

// Check that all test files exist
const requiredTestFiles = [
    'grammar.test.ts',
    'integration.test.ts', 
    'visual-verification.test.ts',
    'regression.test.ts',
    'edge-cases.test.ts',
    'syntax-highlighting.test.ts'
];

console.log('📁 Checking test files...');
let allFilesExist = true;

for (const testFile of requiredTestFiles) {
    const testPath = path.join(__dirname, testFile);
    if (fs.existsSync(testPath)) {
        console.log(`✅ ${testFile}`);
    } else {
        console.log(`❌ ${testFile} - MISSING`);
        allFilesExist = false;
    }
}

if (!allFilesExist) {
    console.log('\n❌ Some test files are missing. Please ensure all test files are created.');
    process.exit(1);
}

// Check grammar file
console.log('\n📝 Checking grammar file...');
const grammarPath = path.join(__dirname, '..', 'syntaxes', 'controlayer.tmLanguage.json');

if (fs.existsSync(grammarPath)) {
    console.log('✅ controlayer.tmLanguage.json exists');
    
    try {
        const grammarContent = fs.readFileSync(grammarPath, 'utf8');
        const grammar = JSON.parse(grammarContent);
        
        // Check for enhanced scopes
        const grammarString = JSON.stringify(grammar);
        const requiredScopes = [
            'variable.config.field.ctrl',
            'variable.state.field.ctrl',
            'variable.local.ctrl',
            'support.type.config.ctrl',
            'support.type.state.ctrl'
        ];
        
        console.log('🔍 Checking for enhanced scopes...');
        for (const scope of requiredScopes) {
            if (grammarString.includes(scope)) {
                console.log(`✅ ${scope}`);
            } else {
                console.log(`❌ ${scope} - MISSING`);
                allFilesExist = false;
            }
        }
        
        // Check for enhanced patterns
        const requiredPatterns = [
            'config-field-definitions',
            'state-field-definitions',
            'local-variable-assignments',
            'config-variable-access',
            'state-variable-access'
        ];
        
        console.log('🔍 Checking for enhanced patterns...');
        for (const pattern of requiredPatterns) {
            if (grammarString.includes(pattern)) {
                console.log(`✅ ${pattern}`);
            } else {
                console.log(`❌ ${pattern} - MISSING`);
                allFilesExist = false;
            }
        }
        
    } catch (error) {
        console.log(`❌ Grammar file is not valid JSON: ${error.message}`);
        allFilesExist = false;
    }
} else {
    console.log('❌ controlayer.tmLanguage.json - MISSING');
    allFilesExist = false;
}

// Check test sample file
console.log('\n📄 Checking test sample file...');
const testSamplePath = path.join(__dirname, '..', 'test-sample.ctrl');

if (fs.existsSync(testSamplePath)) {
    console.log('✅ test-sample.ctrl exists');
    
    const sampleContent = fs.readFileSync(testSamplePath, 'utf8');
    const requiredPatterns = [
        'config {',
        'state {',
        'my_config: float',
        'counter: int = 0',
        'let local_var',
        'config.my_config',
        'state.counter'
    ];
    
    console.log('🔍 Checking test sample content...');
    for (const pattern of requiredPatterns) {
        if (sampleContent.includes(pattern)) {
            console.log(`✅ Contains: ${pattern}`);
        } else {
            console.log(`❌ Missing: ${pattern}`);
        }
    }
} else {
    console.log('⚠️  test-sample.ctrl - Not found (optional)');
}

// Print manual testing instructions
console.log('\n📖 Manual Testing Instructions');
console.log('==============================');
console.log('1. Run automated tests: npm test');
console.log('2. Open VS Code and navigate to /test/visual-samples/');
console.log('3. Open the .ctrl files to visually inspect highlighting');
console.log('4. Switch between VS Code themes (Ctrl+K Ctrl+T):');
console.log('   - Dark+ (default dark)');
console.log('   - Light+ (default light)');
console.log('   - Monokai');
console.log('   - Solarized Dark');
console.log('   - High Contrast');
console.log('5. Verify that:');
console.log('   - Config fields are visually distinct');
console.log('   - State fields are different from config');
console.log('   - Local variables are different from both');
console.log('   - Types are appropriately highlighted');

// Print token inspection instructions
console.log('\n🔍 Token Inspection Instructions');
console.log('================================');
console.log('1. Open a .ctrl file in VS Code');
console.log('2. Open Command Palette (Ctrl+Shift+P)');
console.log('3. Run "Developer: Inspect Editor Tokens and Scopes"');
console.log('4. Click on variables to see their scopes');
console.log('5. Expected scopes:');
console.log('   - Config fields: variable.config.field.ctrl');
console.log('   - State fields: variable.state.field.ctrl');
console.log('   - Local variables: variable.local.ctrl');
console.log('   - Config types: support.type.config.ctrl');
console.log('   - State types: support.type.state.ctrl');

if (allFilesExist) {
    console.log('\n✅ All syntax highlighting test components are ready!');
    console.log('Run "npm test" to execute the automated test suite.');
    process.exit(0);
} else {
    console.log('\n❌ Some components are missing or invalid.');
    console.log('Please review the issues above before running tests.');
    process.exit(1);
}