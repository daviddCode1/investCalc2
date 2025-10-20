/**
 * Unit Tests for UK Investment Calculator
 * Tests core calculation logic, edge cases, and tax calculations
 */

import { describe, it, expect } from 'vitest';
import { simulate } from './calculator';
import { CalculatorInputs } from './types';

// Helper function to create default inputs for testing
const createDefaultInputs = (overrides?: Partial<CalculatorInputs>): CalculatorInputs => ({
  initial_lump_sum: 10000,
  monthly_contribution: 300,
  annual_return_pct: 6.0,
  annual_fee_pct: 0.25,
  years: 20,
  inflation_pct: 2.0,
  tax_wrapper: 'ISA',
  compounding: 'monthly',
  contribution_timing: 'end_of_period',
  dividend_yield_pct: 2.0,
  dividend_tax_rate_pct: 8.75,
  cgt_rate_pct: 10.0,
  cgt_allowance_gbp: 3000,
  ...overrides // Apply any overrides to default values
});

describe('UK Investment Calculator - Core Functionality', () => {

  // Test 1: Basic calculation with ISA (no taxes)
  it('should calculate correct final value for ISA with standard inputs', () => {
    // Arrange: Set up test inputs
    const inputs = createDefaultInputs();

    // Act: Run the calculation
    const results = simulate(inputs);

    // Assert: Check that results are in expected ranges
    expect(results.final_value_nominal).toBeGreaterThan(0);
    expect(results.total_contributions).toBe(10000 + (300 * 12 * 20)); // £82,000
    expect(results.total_fees).toBeGreaterThan(0);
    expect(results.total_taxes).toBe(0); // ISA has no taxes
    expect(results.yearly).toHaveLength(20); // 20 years of data
  });

  // Test 2: Verify total contributions calculation
  it('should correctly calculate total contributions', () => {
    // Arrange: £5,000 initial + £200/month for 10 years
    const inputs = createDefaultInputs({
      initial_lump_sum: 5000,
      monthly_contribution: 200,
      years: 10
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Total = initial + (monthly × 12 × years)
    const expectedContributions = 5000 + (200 * 12 * 10); // £29,000
    expect(results.total_contributions).toBe(expectedContributions);
  });

  // Test 3: Zero return scenario
  it('should handle zero return correctly', () => {
    // Arrange: 0% return, so only contributions minus fees
    const inputs = createDefaultInputs({
      annual_return_pct: 0,
      annual_fee_pct: 0,
      inflation_pct: 0
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: With 0% return and 0% fees, final value = contributions
    expect(results.final_value_nominal).toBeCloseTo(results.total_contributions, 0);
    expect(results.final_value_real).toBeCloseTo(results.final_value_nominal, 0);
  });

  // Test 4: High fees scenario (fees >= return)
  it('should handle scenario where fees consume all returns', () => {
    // Arrange: 5% return but 5% fee = net 0% growth
    const inputs = createDefaultInputs({
      annual_return_pct: 5,
      annual_fee_pct: 5
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Final value should be close to contributions (fees eat all growth)
    expect(results.final_value_nominal).toBeLessThanOrEqual(results.total_contributions * 1.01);
    expect(results.total_fees).toBeGreaterThan(0);
  });

  // Test 5: GIA taxation (dividend tax)
  it('should apply dividend tax in GIA', () => {
    // Arrange: GIA with dividend yield
    const inputs = createDefaultInputs({
      tax_wrapper: 'GIA',
      dividend_yield_pct: 3.0,
      dividend_tax_rate_pct: 8.75
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Should have dividend taxes
    expect(results.total_taxes).toBeGreaterThan(0);
    expect(results.total_taxes).toBeLessThan(results.final_value_nominal);
  });

  // Test 6: GIA taxation (CGT)
  it('should apply CGT in GIA when gains exceed allowance', () => {
    // Arrange: GIA with high returns to trigger CGT
    const inputs = createDefaultInputs({
      tax_wrapper: 'GIA',
      annual_return_pct: 10.0,
      cgt_rate_pct: 20.0,
      cgt_allowance_gbp: 1000, // Low allowance to ensure CGT is triggered
      dividend_yield_pct: 0, // No dividends to isolate CGT
      years: 5 // Shorter period for clearer test
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Should have capital gains taxes
    expect(results.total_taxes).toBeGreaterThan(0);
  });

  // Test 7: Inflation adjustment
  it('should correctly adjust for inflation', () => {
    // Arrange: 5% inflation to test real value calculation
    const inputs = createDefaultInputs({
      inflation_pct: 5.0,
      years: 10
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Real value should be less than nominal due to inflation
    expect(results.final_value_real).toBeLessThan(results.final_value_nominal);

    // Real value should be approximately nominal / (1.05^10)
    const inflationFactor = Math.pow(1.05, 10);
    expect(results.final_value_real).toBeCloseTo(
      results.final_value_nominal / inflationFactor,
      -2 // Within £100
    );
  });

  // Test 8: Annual vs Monthly compounding
  it('should show higher returns with monthly vs annual compounding', () => {
    // Arrange: Create two identical scenarios except compounding
    const inputsMonthly = createDefaultInputs({ compounding: 'monthly' });
    const inputsAnnual = createDefaultInputs({ compounding: 'annual' });

    // Act: Run both calculations
    const resultsMonthly = simulate(inputsMonthly);
    const resultsAnnual = simulate(inputsAnnual);

    // Assert: Monthly compounding should yield higher final value
    expect(resultsMonthly.final_value_nominal).toBeGreaterThan(resultsAnnual.final_value_nominal);
  });

  // Test 9: Start vs End of period contributions
  it('should show higher returns with start_of_period contributions', () => {
    // Arrange: Create two identical scenarios except timing
    const inputsStart = createDefaultInputs({ contribution_timing: 'start_of_period' });
    const inputsEnd = createDefaultInputs({ contribution_timing: 'end_of_period' });

    // Act: Run both calculations
    const resultsStart = simulate(inputsStart);
    const resultsEnd = simulate(inputsEnd);

    // Assert: Start of period should yield higher value (more compounding)
    expect(resultsStart.final_value_nominal).toBeGreaterThan(resultsEnd.final_value_nominal);
  });

  // Test 10: Year-by-year table completeness
  it('should generate complete year-by-year breakdown', () => {
    // Arrange: 5-year investment
    const inputs = createDefaultInputs({ years: 5 });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Should have 5 years of data
    expect(results.yearly).toHaveLength(5);

    // Each year should have all required fields
    results.yearly.forEach((year, index) => {
      expect(year.year).toBe(index + 1);
      expect(year.start_value).toBeGreaterThanOrEqual(0);
      expect(year.contributions).toBeGreaterThanOrEqual(0);
      expect(year.gross_growth).toBeDefined();
      expect(year.fees).toBeGreaterThanOrEqual(0);
      expect(year.taxes).toBeGreaterThanOrEqual(0);
      expect(year.end_value_nominal).toBeGreaterThan(0);
      expect(year.end_value_real).toBeGreaterThan(0);
    });
  });

  // Test 11: Edge case - Zero contributions
  it('should handle zero monthly contributions', () => {
    // Arrange: Only initial lump sum, no monthly contributions
    const inputs = createDefaultInputs({
      monthly_contribution: 0,
      initial_lump_sum: 10000
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Total contributions = initial lump sum only
    expect(results.total_contributions).toBe(10000);
    expect(results.final_value_nominal).toBeGreaterThan(10000); // Should still grow
  });

  // Test 12: Edge case - Zero initial lump sum
  it('should handle zero initial lump sum', () => {
    // Arrange: Only monthly contributions, no initial lump sum
    const inputs = createDefaultInputs({
      initial_lump_sum: 0,
      monthly_contribution: 500
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Should still calculate correctly
    expect(results.total_contributions).toBe(500 * 12 * 20); // £120,000
    expect(results.final_value_nominal).toBeGreaterThan(0);
  });

  // Test 13: Long horizon (50 years)
  it('should handle long investment horizons without errors', () => {
    // Arrange: 50-year investment
    const inputs = createDefaultInputs({ years: 50 });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Should complete without errors and have 50 years of data
    expect(results.yearly).toHaveLength(50);
    expect(results.final_value_nominal).toBeGreaterThan(0);
    expect(isFinite(results.final_value_nominal)).toBe(true); // Check for overflow
  });

  // Test 14: CAGR calculation
  it('should calculate CAGR correctly', () => {
    // Arrange: Simple scenario for CAGR validation
    const inputs = createDefaultInputs({
      initial_lump_sum: 10000,
      monthly_contribution: 0,
      annual_return_pct: 10,
      annual_fee_pct: 0,
      years: 10,
      inflation_pct: 0
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: CAGR should be close to 10% (minus small rounding)
    expect(results.cagr).not.toBeNull();
    if (results.cagr !== null) {
      expect(results.cagr).toBeGreaterThan(9);
      expect(results.cagr).toBeLessThan(11);
    }
  });

  // Test 15: Reconciliation - verify yearly data sums match totals
  it('should have yearly data that reconciles with totals', () => {
    // Arrange: Standard inputs
    const inputs = createDefaultInputs();

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Sum of yearly contributions should equal total contributions
    const sumYearlyContributions = results.yearly.reduce((sum, year) => sum + year.contributions, 0);
    expect(sumYearlyContributions).toBeCloseTo(
      results.total_contributions - inputs.initial_lump_sum,
      0 // Initial lump sum is separate
    );

    // Sum of yearly fees should equal total fees
    const sumYearlyFees = results.yearly.reduce((sum, year) => sum + year.fees, 0);
    expect(sumYearlyFees).toBeCloseTo(results.total_fees, 0);

    // Sum of yearly taxes should equal total taxes
    const sumYearlyTaxes = results.yearly.reduce((sum, year) => sum + year.taxes, 0);
    expect(sumYearlyTaxes).toBeCloseTo(results.total_taxes, 0);
  });

  // Test 16: Assumptions array
  it('should include appropriate assumptions in output', () => {
    // Arrange: ISA scenario
    const inputsISA = createDefaultInputs({ tax_wrapper: 'ISA' });

    // Act: Run calculation
    const resultsISA = simulate(inputsISA);

    // Assert: Should have assumptions array
    expect(resultsISA.assumptions).toBeInstanceOf(Array);
    expect(resultsISA.assumptions.length).toBeGreaterThan(0);

    // Arrange: GIA scenario
    const inputsGIA = createDefaultInputs({ tax_wrapper: 'GIA' });

    // Act: Run calculation
    const resultsGIA = simulate(inputsGIA);

    // Assert: GIA should have more assumptions (tax-related)
    expect(resultsGIA.assumptions.length).toBeGreaterThan(resultsISA.assumptions.length);
  });

  // Test 17: Negative real returns with high inflation
  it('should handle scenarios where inflation exceeds returns', () => {
    // Arrange: Low returns, high inflation
    const inputs = createDefaultInputs({
      annual_return_pct: 2.0,
      inflation_pct: 10.0,
      years: 10
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Real value should be significantly less than nominal
    expect(results.final_value_real).toBeLessThan(results.final_value_nominal * 0.6);
  });

  // Test 18: ISA vs GIA comparison (same inputs)
  it('should show ISA performing better than GIA with same inputs', () => {
    // Arrange: Create two scenarios, one ISA and one GIA
    const inputsISA = createDefaultInputs({ tax_wrapper: 'ISA' });
    const inputsGIA = createDefaultInputs({ tax_wrapper: 'GIA' });

    // Act: Run both calculations
    const resultsISA = simulate(inputsISA);
    const resultsGIA = simulate(inputsGIA);

    // Assert: ISA should have higher final value (no taxes)
    expect(resultsISA.final_value_nominal).toBeGreaterThan(resultsGIA.final_value_nominal);
    expect(resultsISA.total_taxes).toBe(0);
    expect(resultsGIA.total_taxes).toBeGreaterThan(0);
  });

  // Test 19: Verify final value equals last year's end value
  it('should have final value equal to last year end value', () => {
    // Arrange: Standard inputs
    const inputs = createDefaultInputs();

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Final value should match last year's end value
    const lastYear = results.yearly[results.yearly.length - 1];
    expect(results.final_value_nominal).toBeCloseTo(lastYear.end_value_nominal, 2);
    expect(results.final_value_real).toBeCloseTo(lastYear.end_value_real, 2);
  });

  // Test 20: Precision test - ensure no excessive rounding errors
  it('should maintain precision in calculations', () => {
    // Arrange: Use fractional values to test precision
    const inputs = createDefaultInputs({
      initial_lump_sum: 10000.50,
      monthly_contribution: 300.75,
      annual_return_pct: 6.33,
      annual_fee_pct: 0.27
    });

    // Act: Run calculation
    const results = simulate(inputs);

    // Assert: Should handle fractional values correctly
    expect(results.final_value_nominal).not.toBeNaN();
    expect(results.final_value_real).not.toBeNaN();
    expect(results.total_fees).not.toBeNaN();

    // Values should be reasonable (not wildly incorrect)
    expect(results.final_value_nominal).toBeGreaterThan(results.total_contributions);
  });
});
