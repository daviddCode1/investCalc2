/**
 * Type definitions for the UK Investment Calculator
 * All monetary values use Decimal for precision, percentages as numbers
 */

/**
 * Tax wrapper types available in the UK
 * ISA: Individual Savings Account (tax-free)
 * GIA: General Investment Account (subject to tax)
 */
export type TaxWrapper = 'ISA' | 'GIA';

/**
 * How frequently returns are compounded
 * monthly: 12 times per year
 * annual: once per year
 */
export type CompoundingFrequency = 'monthly' | 'annual';

/**
 * When contributions are made within each period
 * start_of_period: contribution made at the beginning (compounds for full period)
 * end_of_period: contribution made at the end (no compounding in same period)
 */
export type ContributionTiming = 'start_of_period' | 'end_of_period';

/**
 * Input parameters for the investment calculation
 * All percentage values are stored as numbers (e.g., 6.0 for 6%)
 */
export interface CalculatorInputs {
  // Initial amount invested at time zero (£)
  initial_lump_sum: number;

  // Regular monthly contribution amount (£)
  monthly_contribution: number;

  // Expected annual return before fees and taxes (%)
  annual_return_pct: number;

  // Annual management fee as percentage of assets (%)
  annual_fee_pct: number;

  // Investment time horizon in years
  years: number;

  // Expected annual inflation rate for real returns (%)
  inflation_pct: number;

  // Tax wrapper type determining tax treatment
  tax_wrapper: TaxWrapper;

  // How often returns compound (monthly or annual)
  compounding: CompoundingFrequency;

  // When contributions are made (start or end of period)
  contribution_timing: ContributionTiming;

  // === GIA-specific tax parameters (only used when tax_wrapper = 'GIA') ===

  // Expected dividend yield as percentage of portfolio value (%)
  dividend_yield_pct: number;

  // Tax rate applied to dividend income (%)
  dividend_tax_rate_pct: number;

  // Capital gains tax rate (%)
  cgt_rate_pct: number;

  // Annual CGT allowance before tax is due (£)
  cgt_allowance_gbp: number;
}

/**
 * Data for a single year in the projection
 * All monetary values in pounds sterling (£)
 */
export interface YearlyData {
  // Calendar year number (1, 2, 3, ...)
  year: number;

  // Portfolio value at the start of this year (£)
  start_value: number;

  // Total contributions made during this year (£)
  contributions: number;

  // Investment growth before fees and taxes (£)
  gross_growth: number;

  // Total fees paid during this year (£)
  fees: number;

  // Total taxes paid during this year (£)
  taxes: number;

  // Portfolio value at end of year in nominal terms (£)
  end_value_nominal: number;

  // Portfolio value adjusted for inflation (£ in today's money)
  end_value_real: number;
}

/**
 * Complete output from the investment calculation
 * Includes final values, totals, and year-by-year breakdown
 */
export interface CalculatorOutputs {
  // Final portfolio value in nominal terms (£)
  final_value_nominal: number;

  // Final portfolio value adjusted for inflation (£ in today's money)
  final_value_real: number;

  // Sum of all contributions made over the period (£)
  total_contributions: number;

  // Sum of all fees paid over the period (£)
  total_fees: number;

  // Sum of all taxes paid over the period (£, 0 for ISA)
  total_taxes: number;

  // Compound Annual Growth Rate (null if cannot be calculated)
  cagr: number | null;

  // Array containing data for each year of the projection
  yearly: YearlyData[];

  // List of assumptions and simplifications used in the calculation
  assumptions: string[];
}
