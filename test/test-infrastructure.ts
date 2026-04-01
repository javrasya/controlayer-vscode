import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Test infrastructure and helper utilities for the completion test suite
 * Provides common utilities, mock data, and test setup/teardown functions
 */

/**
 * Common test data and sample DSL content
 */
export class TestData {
    static readonly BASIC_FEATURE = `
feature BasicTestFeature {
    name = "Basic Test Feature"
    
    config {
        sensitivity: float {
            title: "Mouse Sensitivity"
            description: "Controls mouse sensitivity"
            default: 1.0
            range: 0.1..5.0
        }
        
        enabled: bool {
            title: "Enable Feature"
            default: true
        }
        
        weapon_list: list<string> {
            title: "Weapon List"
            default: ["rifle", "pistol", "shotgun"]
        }
    }
    
    implementation {
        state {
            counter: int = 0
            is_active: bool = false
            position_history: list<float> = []
            weapon_stats: dict<string, int> = {}
        }
        
        on_tick(context, api_events) {
            if (context.is_firing()) {
                state.counter += 1
                yield button_click(XButton.A)
            }
        }
        
        method calculate_damage(base: int, multiplier: float) -> int {
            return base * multiplier + state.counter
        }
    }
}`;

    static readonly COMPLEX_FEATURE = `
feature ComplexTestFeature {
    name = "Complex Test Feature"
    
    config {
        // Basic types
        sensitivity: float { default: 1.0 }
        enabled: bool { default: true }
        count: int { default: 10 }
        name: string { default: "test" }
        
        // Complex types
        weapon_list: list<string> { default: ["rifle", "pistol"] }
        settings: dict<string, float> { default: {} }
        optional_delay: optional<duration> { default: null }
        
        // Nested group
        group "Advanced" {
            debug_mode: bool { default: false }
            log_level: int { default: 1 }
        }
    }
    
    implementation {
        state {
            // Basic state
            counter: int = 0
            active: bool = false
            timer: timestamp
            
            // Complex state
            data: list<float> = []
            cache: dict<string, int> = {}
            target: optional<string>
            
            // Nested types
            position: tuple<float, float> = (0.0, 0.0)
            stats: dict<string, list<int>> = {}
        }
        
        on_tick(context, api_events) {
            let local_sensitivity: float = config.sensitivity
            var local_counter: int = state.counter
            const threshold: int = 10
            
            if (context.is_firing() && config.enabled) {
                state.counter += 1
                state.data.append(local_sensitivity)
                
                if (local_counter > threshold) {
                    yield button_click(XButton.A)
                    state.active = true
                }
            }
            
            // Test nested scopes
            for weapon in config.weapon_list {
                if (!state.cache.contains_key(weapon)) {
                    state.cache[weapon] = 0
                }
                state.cache[weapon] += 1
            }
        }
        
        method process_input(input: float, weapon: string) -> bool {
            let result: bool = false
            var processed_value: float = input * config.sensitivity
            
            if (state.active && processed_value > 1.0) {
                state.data.append(processed_value)
                state.cache[weapon] = processed_value.round()
                result = true
            }
            
            return result
        }
        
        helper calculate_effectiveness(base: float) -> float {
            let effectiveness: float = base
            
            if (config.debug_mode) {
                effectiveness *= 1.5
            }
            
            return effectiveness.min(10.0)
        }
    }
}`;

    static readonly MALFORMED_FEATURE = `
feature MalformedFeature {
    name = "Malformed Feature"
    
    config {
        // Missing closing brace
        broken_field: float {
            title: "Broken Field"
            default: 1.0
        // Missing }
        
        // Invalid syntax
        another_field: invalid_type {
            default: "test"
        }
    }
    
    implementation {
        state {
            // Incomplete assignment
            broken_state: int = 
            invalid_state: bool = "not a bool"
        }
        
        // Malformed method
        on_tick(context {
            if (config.
            context.
        }
    }
// Missing closing brace`;

    static readonly EMPTY_FEATURE = `feature EmptyFeature {}`;

    static readonly UNICODE_FEATURE = `
feature UnicodeTestFeature {
    name = "Unicode Test Feature 🎮"
    
    config {
        sensitivity_μ: float {
            title: "Mouse Sensitivity μ"
            description: "Contrôle de la sensibilité"
            default: 1.0
        }
        
        field_with_symbols: string {
            title: "Field with symbols !@#$%"
            default: "test value"
        }
    }
    
    implementation {
        state {
            état_actuel: bool = false
            текущее_состояние: int = 0
        }
        
        on_tick(context, api_events) {
            let très_local: float = config.sensitivity_μ
            var local_état: bool = state.état_actuel
            
            config.
            state.
        }
    }
}`;
}

/**
 * Test workspace manager for creating and cleaning up temporary test files
 */
export class TestWorkspace {
    private workspaceDir: string;
    private createdFiles: string[] = [];
    
    constructor(testName: string) {
        this.workspaceDir = path.join(__dirname, '..', `test-workspace-${testName}-${Date.now()}`);
    }
    
    async setup(): Promise<void> {
        if (!fs.existsSync(this.workspaceDir)) {
            fs.mkdirSync(this.workspaceDir, { recursive: true });
        }
    }
    
    async cleanup(): Promise<void> {
        // Clean up individual files first
        for (const file of this.createdFiles) {
            if (fs.existsSync(file)) {
                fs.unlinkSync(file);
            }
        }
        
        // Clean up workspace directory
        if (fs.existsSync(this.workspaceDir)) {
            fs.rmSync(this.workspaceDir, { recursive: true, force: true });
        }
    }
    
    createFile(filename: string, content: string): string {
        const filePath = path.join(this.workspaceDir, filename);
        fs.writeFileSync(filePath, content, 'utf8');
        this.createdFiles.push(filePath);
        return filePath;
    }
    
    createFeatureFile(featureName: string, content: string): string {
        return this.createFile(`${featureName}.ctrl`, content);
    }
    
    getWorkspaceDir(): string {
        return this.workspaceDir;
    }
    
    getCreatedFiles(): string[] {
        return [...this.createdFiles];
    }
}

/**
 * Completion test helper utilities
 */
export class CompletionTestHelper {
    /**
     * Execute completion at a specific position and return results
     */
    static async getCompletionsAt(
        document: vscode.TextDocument, 
        line: number, 
        column: number, 
        triggerCharacter?: string
    ): Promise<vscode.CompletionList | undefined> {
        return await vscode.commands.executeCommand<vscode.CompletionList>(
            'vscode.executeCompletionItemProvider',
            document.uri,
            new vscode.Position(line, column),
            triggerCharacter
        );
    }
    
    /**
     * Find completion items by label
     */
    static findCompletionsByLabel(completions: vscode.CompletionList, labels: string[]): vscode.CompletionItem[] {
        return completions.items.filter(item => labels.includes(item.label));
    }
    
    /**
     * Check if completions contain specific labels
     */
    static hasCompletions(completions: vscode.CompletionList, labels: string[]): boolean {
        const completionLabels = completions.items.map(item => item.label);
        return labels.every(label => completionLabels.includes(label));
    }
    
    /**
     * Check if completions contain any of the specified labels
     */
    static hasAnyCompletions(completions: vscode.CompletionList, labels: string[]): boolean {
        const completionLabels = completions.items.map(item => item.label);
        return labels.some(label => completionLabels.includes(label));
    }
    
    /**
     * Get completion labels sorted alphabetically
     */
    static getCompletionLabels(completions: vscode.CompletionList): string[] {
        return completions.items.map(item => item.label).sort();
    }
    
    /**
     * Filter completions by kind
     */
    static filterCompletionsByKind(completions: vscode.CompletionList, kind: vscode.CompletionItemKind): vscode.CompletionItem[] {
        return completions.items.filter(item => item.kind === kind);
    }
    
    /**
     * Measure completion performance
     */
    static async measureCompletionPerformance(
        document: vscode.TextDocument,
        line: number,
        column: number,
        iterations: number = 1
    ): Promise<{ avgTime: number; minTime: number; maxTime: number; results: vscode.CompletionList[] }> {
        const times: number[] = [];
        const results: vscode.CompletionList[] = [];
        
        for (let i = 0; i < iterations; i++) {
            const startTime = performance.now();
            
            const completion = await this.getCompletionsAt(document, line, column);
            
            const endTime = performance.now();
            times.push(endTime - startTime);
            
            if (completion) {
                results.push(completion);
            }
            
            // Small delay between iterations
            if (i < iterations - 1) {
                await new Promise(resolve => setTimeout(resolve, 50));
            }
        }
        
        return {
            avgTime: times.reduce((a, b) => a + b, 0) / times.length,
            minTime: Math.min(...times),
            maxTime: Math.max(...times),
            results
        };
    }
    
    /**
     * Find position of text in document
     */
    static findTextPosition(document: vscode.TextDocument, searchText: string): vscode.Position | undefined {
        const text = document.getText();
        const lines = text.split('\n');
        
        for (let lineNum = 0; lineNum < lines.length; lineNum++) {
            const columnIndex = lines[lineNum].indexOf(searchText);
            if (columnIndex >= 0) {
                return new vscode.Position(lineNum, columnIndex + searchText.length);
            }
        }
        
        return undefined;
    }
    
    /**
     * Find all positions of text in document
     */
    static findAllTextPositions(document: vscode.TextDocument, searchText: string): vscode.Position[] {
        const positions: vscode.Position[] = [];
        const text = document.getText();
        const lines = text.split('\n');
        
        for (let lineNum = 0; lineNum < lines.length; lineNum++) {
            let startIndex = 0;
            let columnIndex = lines[lineNum].indexOf(searchText, startIndex);
            
            while (columnIndex >= 0) {
                positions.push(new vscode.Position(lineNum, columnIndex + searchText.length));
                startIndex = columnIndex + 1;
                columnIndex = lines[lineNum].indexOf(searchText, startIndex);
            }
        }
        
        return positions;
    }
}

/**
 * Performance measurement utilities
 */
export class PerformanceHelper {
    private static measurements: Map<string, number[]> = new Map();
    
    /**
     * Start measuring performance for a named operation
     */
    static startMeasurement(name: string): () => number {
        const startTime = performance.now();
        
        return () => {
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            if (!this.measurements.has(name)) {
                this.measurements.set(name, []);
            }
            this.measurements.get(name)!.push(duration);
            
            return duration;
        };
    }
    
    /**
     * Get performance statistics for a measurement
     */
    static getStats(name: string): { count: number; avg: number; min: number; max: number; total: number } | undefined {
        const measurements = this.measurements.get(name);
        if (!measurements || measurements.length === 0) {
            return undefined;
        }
        
        const total = measurements.reduce((a, b) => a + b, 0);
        const avg = total / measurements.length;
        const min = Math.min(...measurements);
        const max = Math.max(...measurements);
        
        return { count: measurements.length, avg, min, max, total };
    }
    
    /**
     * Clear all measurements
     */
    static clearMeasurements(): void {
        this.measurements.clear();
    }
    
    /**
     * Get all measurement names
     */
    static getMeasurementNames(): string[] {
        return Array.from(this.measurements.keys());
    }
}

/**
 * Mock data generators for testing
 */
export class MockDataGenerator {
    /**
     * Generate a feature with many config fields
     */
    static generateLargeConfigFeature(numFields: number): string {
        let content = `
feature LargeConfigFeature {
    name = "Large Config Feature"
    
    config {`;
        
        for (let i = 0; i < numFields; i++) {
            content += `
        config_field_${i.toString().padStart(3, '0')}: float {
            title: "Config Field ${i}"
            description: "Test configuration field number ${i}"
            default: ${i}.0
            range: 0.0..${i * 10}.0
        }`;
        }
        
        content += `
    }
    
    implementation {
        on_tick(context, api_events) {
            // Test completion here
            config.
        }
    }
}`;
        
        return content;
    }
    
    /**
     * Generate a feature with many state variables
     */
    static generateLargeStateFeature(numVars: number): string {
        let content = `
feature LargeStateFeature {
    implementation {
        state {`;
        
        for (let i = 0; i < numVars; i++) {
            const types = ['int', 'float', 'bool', 'string'];
            const type = types[i % types.length];
            const defaultValue = type === 'int' ? i : 
                                type === 'float' ? `${i}.0` :
                                type === 'bool' ? (i % 2 === 0 ? 'true' : 'false') :
                                `"value${i}"`;
            
            content += `
            state_var_${i.toString().padStart(3, '0')}: ${type} = ${defaultValue}`;
        }
        
        content += `
        }
        
        on_tick(context, api_events) {
            // Test completion here
            state.
        }
    }
}`;
        
        return content;
    }
    
    /**
     * Generate a feature with many methods
     */
    static generateManyMethodsFeature(numMethods: number): string {
        let content = `
feature ManyMethodsFeature {
    implementation {
        on_tick(context, api_events) {
            // Test completion here
        }`;
        
        for (let i = 0; i < numMethods; i++) {
            content += `
        
        method test_method_${i.toString().padStart(3, '0')}(param: float) -> int {
            return param.round() + ${i}
        }`;
        }
        
        content += `
    }
}`;
        
        return content;
    }
    
    /**
     * Generate deeply nested feature
     */
    static generateDeeplyNestedFeature(depth: number): string {
        let content = `
feature DeeplyNestedFeature {
    implementation {
        on_tick(context, api_events) {`;
        
        // Create nested if statements
        for (let i = 0; i < depth; i++) {
            content += `
            ${'    '.repeat(i)}if (true) {`;
        }
        
        content += `
            ${'    '.repeat(depth)}// Test completion at depth ${depth}
            ${'    '.repeat(depth)}context.`;
        
        // Close nested if statements
        for (let i = depth - 1; i >= 0; i--) {
            content += `
            ${'    '.repeat(i)}}`;
        }
        
        content += `
        }
    }
}`;
        
        return content;
    }
}

/**
 * Assertion helpers for completion testing
 */
export class CompletionAssertions {
    /**
     * Assert that completions contain specific labels
     */
    static assertHasCompletions(completions: vscode.CompletionList | undefined, expectedLabels: string[], message?: string): void {
        if (!completions) {
            throw new Error(`Expected completions but got undefined. ${message || ''}`);
        }
        
        const actualLabels = completions.items.map(item => item.label);
        const missingLabels = expectedLabels.filter(label => !actualLabels.includes(label));
        
        if (missingLabels.length > 0) {
            throw new Error(`Missing expected completions: ${missingLabels.join(', ')}. ${message || ''}`);
        }
    }
    
    /**
     * Assert that completions do not contain specific labels
     */
    static assertDoesNotHaveCompletions(completions: vscode.CompletionList | undefined, unexpectedLabels: string[], message?: string): void {
        if (!completions) {
            return; // No completions is fine
        }
        
        const actualLabels = completions.items.map(item => item.label);
        const foundUnexpectedLabels = unexpectedLabels.filter(label => actualLabels.includes(label));
        
        if (foundUnexpectedLabels.length > 0) {
            throw new Error(`Found unexpected completions: ${foundUnexpectedLabels.join(', ')}. ${message || ''}`);
        }
    }
    
    /**
     * Assert completion performance is within acceptable limits
     */
    static assertPerformance(duration: number, maxDuration: number, operation: string): void {
        if (duration > maxDuration) {
            throw new Error(`${operation} took too long: ${duration.toFixed(2)}ms (max: ${maxDuration}ms)`);
        }
    }
    
    /**
     * Assert completion count is within expected range
     */
    static assertCompletionCount(completions: vscode.CompletionList | undefined, minCount: number, maxCount?: number, message?: string): void {
        if (!completions) {
            if (minCount > 0) {
                throw new Error(`Expected at least ${minCount} completions but got none. ${message || ''}`);
            }
            return;
        }
        
        const actualCount = completions.items.length;
        
        if (actualCount < minCount) {
            throw new Error(`Expected at least ${minCount} completions but got ${actualCount}. ${message || ''}`);
        }
        
        if (maxCount !== undefined && actualCount > maxCount) {
            throw new Error(`Expected at most ${maxCount} completions but got ${actualCount}. ${message || ''}`);
        }
    }
    
    /**
     * Assert that all completion items have required properties
     */
    static assertCompletionQuality(completions: vscode.CompletionList | undefined, message?: string): void {
        if (!completions || completions.items.length === 0) {
            return;
        }
        
        for (const item of completions.items) {
            if (!item.label || item.label.trim() === '') {
                throw new Error(`Completion item missing label. ${message || ''}`);
            }
            
            if (item.kind === undefined) {
                throw new Error(`Completion item "${item.label}" missing kind. ${message || ''}`);
            }
        }
    }
}

/**
 * Test suite configuration and constants
 */
export class TestConfig {
    // Timeout values (in milliseconds)
    static readonly DEFAULT_TIMEOUT = 5000;
    static readonly LONG_TIMEOUT = 15000;
    static readonly PERFORMANCE_TIMEOUT = 30000;
    
    // Performance thresholds (in milliseconds)
    static readonly FAST_COMPLETION_THRESHOLD = 500;
    static readonly NORMAL_COMPLETION_THRESHOLD = 2000;
    static readonly SLOW_COMPLETION_THRESHOLD = 5000;
    
    // Expected completion counts
    static readonly MIN_CONTEXT_METHODS = 5;
    static readonly MIN_BUILTIN_FUNCTIONS = 8;
    static readonly MAX_REASONABLE_COMPLETIONS = 200;
    
    // Common completion labels
    static readonly CONTEXT_METHODS = [
        'is_firing', 'is_adsing', 'is_button_pressed', 
        'left_stick_position', 'right_stick_position', 'vibrate'
    ];
    
    static readonly BUILTIN_FUNCTIONS = [
        'button_click', 'button_press', 'button_release',
        'len', 'pow', 'min', 'max'
    ];
    
    static readonly KEYWORDS = [
        'if', 'for', 'yield', 'method', 'let', 'var', 'const'
    ];
    
    static readonly TYPES = [
        'int', 'float', 'bool', 'string', 'list', 'dict', 'optional', 'tuple'
    ];
    
    static readonly XBUTTON_MEMBERS = [
        'A', 'B', 'X', 'Y', 'LEFT_BUMPER', 'RIGHT_BUMPER',
        'DPAD_UP', 'DPAD_DOWN', 'DPAD_LEFT', 'DPAD_RIGHT'
    ];
}