/**
 * Core calculation engine for UK Investment Calculator
 * Uses Decimal.js for precise financial calculations
 * Implements the calculation model specified in requirements
 */

import Decimal from 'decimal.js';
import {
  CalculatorInputs,
  CalculatorOutputs,
  YearlyData
} from './types';

// Set decimal precision to 10 decimal places for high accuracy
Decimal.set({ precision: 10 });

/**
 * Main calculation function - pure function with no side effects
 * Takes investment parameters and returns projected outcomes
 *
 * @param inputs - User-provided investment parameters
 * @returns Detailed projection including final values and year-by-year breakdown
 */
export function simulate(inputs: CalculatorInputs): CalculatorOutputs {
  // === Step 1: Extract and convert input parameters ===

  // Convert all numeric inputs to Decimal for precise calculations
  const initialLumpSum = new Decimal(inputs.initial_lump_sum);
  const monthlyContribution = new Decimal(inputs.monthly_contribution);
  const annualReturnPct = new Decimal(inputs.annual_return_pct);
  const annualFeePct = new Decimal(inputs.annual_fee_pct);
  const years = inputs.years;
  const inflationPct = new Decimal(inputs.inflation_pct);
  const taxWrapper = inputs.tax_wrapper;
  const compounding = inputs.compounding;
  const contributionTiming = inputs.contribution_timing;

  // GIA-specific tax parameters (only used when taxWrapper === 'GIA')
  const dividendYieldPct = new Decimal(inputs.dividend_yield_pct);
  const dividendTaxRatePct = new Decimal(inputs.dividend_tax_rate_pct);
  const cgtRatePct = new Decimal(inputs.cgt_rate_pct);
  const cgtAllowance = new Decimal(inputs.cgt_allowance_gbp);

  // === Step 2: Calculate periods per year based on compounding frequency ===

  // m = number of compounding periods per year (12 for monthly, 1 for annual)
  const m = compounding === 'monthly' ? 12 : 1;

  // Total number of periods over the entire investment horizon
  const totalPeriods = years * m;

  // === Step 3: Calculate per-period rates ===

  // Convert annual return percentage to decimal and divide by periods
  // e.g., 6% annual with monthly compounding = 0.06 / 12 = 0.005 per month
  const ratePerPeriod = annualReturnPct.div(100).div(m);

  // Convert annual fee percentage to decimal and divide by periods
  // e.g., 0.25% annual with monthly compounding = 0.0025 / 12 per month
  const feePerPeriod = annualFeePct.div(100).div(m);

  // Convert inflation to decimal for real value calculations
  const inflationRate = inflationPct.div(100);

  // Determine contribution amount per period
  // If monthly compounding, use monthly_contribution; if annual, multiply by 12
  const contributionPerPeriod = compounding === 'monthly'
    ? monthlyContribution
    : monthlyContribution.times(12);

  // === Step 4: Initialize tracking variables ===

  // Current portfolio value (starts with initial lump sum)
  let portfolioValue = initialLumpSum;

  // Accumulators for totals across all periods
  let totalContributions = initialLumpSum; // Initial lump sum counts as a contribution
  let totalFees = new Decimal(0);
  let totalTaxes = new Decimal(0);

  // Array to store detailed data for each calendar year
  const yearly: YearlyData[] = [];

  // Temporary accumulators for the current year being calculated
  let yearStartValue = portfolioValue; // Portfolio value at start of current year
  let yearContributions = new Decimal(0); // Contributions made during current year
  let yearGrowth = new Decimal(0); // Growth during current year
  let yearFees = new Decimal(0); // Fees paid during current year
  let yearTaxes = new Decimal(0); // Taxes paid during current year
  let yearStartPortfolioForCGT = portfolioValue; // Track cost basis for CGT calculation

  // === Step 5: Main simulation loop - iterate through each period ===

  for (let period = 1; period <= totalPeriods; period++) {
    // Calculate which calendar year this period belongs to
    const currentYear = Math.ceil(period / m);

    // --- Step 5a: Add contribution at start of period if applicable ---
    if (contributionTiming === 'start_of_period') {
      // Add contribution to portfolio value
      portfolioValue = portfolioValue.plus(contributionPerPeriod);
      // Track total contributions
      totalContributions = totalContributions.plus(contributionPerPeriod);
      // Track contributions for current year
      yearContributions = yearContributions.plus(contributionPerPeriod);
    }

    // --- Step 5b: Calculate gross growth for this period ---

    // Growth = current portfolio value × per-period return rate
    const growth = portfolioValue.times(ratePerPeriod);
    // Add growth to portfolio value
    portfolioValue = portfolioValue.plus(growth);
    // Track growth for current year
    yearGrowth = yearGrowth.plus(growth);

    // --- Step 5c: Calculate and deduct fees ---

    // Fees = current portfolio value (post-growth) × per-period fee rate
    const fees = portfolioValue.times(feePerPeriod);
    // Deduct fees from portfolio
    portfolioValue = portfolioValue.minus(fees);
    // Track fees for current year
    yearFees = yearFees.plus(fees);
    // Track total fees across all years
    totalFees = totalFees.plus(fees);

    // --- Step 5d: Calculate and deduct taxes (if GIA) ---

    let taxes = new Decimal(0);

    if (taxWrapper === 'GIA') {
      // Calculate dividend tax for this period
      // Dividends = portfolio value × (dividend yield / periods per year)
      const dividends = portfolioValue.times(dividendYieldPct.div(100).div(m));
      // Dividend tax = dividends × dividend tax rate
      const dividendTax = dividends.times(dividendTaxRatePct.div(100));
      // Add dividend tax to period taxes
      taxes = taxes.plus(dividendTax);
    }

    // Deduct taxes from portfolio
    portfolioValue = portfolioValue.minus(taxes);
    // Track taxes for current year
    yearTaxes = yearTaxes.plus(taxes);
    // Track total taxes across all years
    totalTaxes = totalTaxes.plus(taxes);

    // --- Step 5e: Add contribution at end of period if applicable ---

    if (contributionTiming === 'end_of_period') {
      // Add contribution to portfolio value
      portfolioValue = portfolioValue.plus(contributionPerPeriod);
      // Track total contributions
      totalContributions = totalContributions.plus(contributionPerPeriod);
      // Track contributions for current year
      yearContributions = yearContributions.plus(contributionPerPeriod);
    }

    // --- Step 5f: Check if we've completed a full year ---

    // If this period is the last period of a calendar year
    if (period % m === 0) {
      // Calculate CGT for GIA at year-end
      if (taxWrapper === 'GIA') {
        // Calculate total gains for the year
        const yearEndValue = portfolioValue;
        // Gains = end value - start value - contributions (simplified cost basis)
        const gains = yearEndValue.minus(yearStartPortfolioForCGT).minus(yearContributions);

        // If gains are positive and exceed the CGT allowance
        if (gains.gt(0)) {
          // Taxable gains = total gains - annual CGT allowance
          const taxableGains = Decimal.max(0, gains.minus(cgtAllowance));
          // CGT = taxable gains × CGT rate
          const cgt = taxableGains.times(cgtRatePct.div(100));

          // Deduct CGT from portfolio
          portfolioValue = portfolioValue.minus(cgt);
          // Add CGT to year taxes
          yearTaxes = yearTaxes.plus(cgt);
          // Add CGT to total taxes
          totalTaxes = totalTaxes.plus(cgt);
        }
      }

      // Calculate inflation adjustment factor for this year
      // Real value factor = (1 + inflation)^year
      const inflationFactor = inflationRate.plus(1).pow(currentYear);
      // Calculate real value = nominal value / inflation factor
      const endValueReal = portfolioValue.div(inflationFactor);

      // Store data for this completed year
      yearly.push({
        year: currentYear, // Calendar year number
        start_value: yearStartValue.toNumber(), // Value at year start
        contributions: yearContributions.toNumber(), // Contributions during year
        gross_growth: yearGrowth.toNumber(), // Growth before fees/taxes
        fees: yearFees.toNumber(), // Fees paid
        taxes: yearTaxes.toNumber(), // Taxes paid (including CGT)
        end_value_nominal: portfolioValue.toNumber(), // End value in nominal terms
        end_value_real: endValueReal.toNumber() // End value adjusted for inflation
      });

      // Reset year accumulators for next year
      yearStartValue = portfolioValue; // New year starts with current portfolio value
      yearContributions = new Decimal(0); // Reset contributions counter
      yearGrowth = new Decimal(0); // Reset growth counter
      yearFees = new Decimal(0); // Reset fees counter
      yearTaxes = new Decimal(0); // Reset taxes counter
      yearStartPortfolioForCGT = portfolioValue; // Reset CGT cost basis for new year
    }
  }

  // === Step 6: Calculate final values ===

  // Final portfolio value in nominal terms (face value in future pounds)
  const finalValueNominal = portfolioValue;

  // Calculate inflation adjustment for final value
  // Factor = (1 + inflation)^years
  const finalInflationFactor = inflationRate.plus(1).pow(years);
  // Final value in real terms (today's purchasing power)
  const finalValueReal = finalValueNominal.div(finalInflationFactor);

  // === Step 7: Calculate CAGR (Compound Annual Growth Rate) ===

  let cagr: number | null = null;

  // Only calculate CAGR if we have both final value and contributions
  if (totalContributions.gt(0) && finalValueNominal.gt(0)) {
    // Simplified CAGR = (Final Value / Total Contributions)^(1/years) - 1
    // This is an approximation; true IRR would be more accurate but complex
    const ratio = finalValueNominal.div(totalContributions);
    // Calculate the years-th root and subtract 1
    cagr = ratio.pow(new Decimal(1).div(years)).minus(1).times(100).toNumber();
  }

  // === Step 8: Define assumptions used in calculation ===

  const assumptions = [
    'Fees charged proportionally each period on post-growth balance.',
    'Returns compound at the selected frequency (monthly or annual).',
    'All percentages and rates remain constant throughout the period.',
  ];

  // Add GIA-specific assumptions if applicable
  if (taxWrapper === 'GIA') {
    assumptions.push(
      'Dividends are paid out and taxed (not reinvested).',
      'CGT calculated on annual gains above allowance at year-end.',
      'Simplified cost basis: contributions reduce taxable gains.',
      'No tax bands, personal allowance, or loss harvesting applied.'
    );
  }

  // Add inflation assumption if inflation is non-zero
  if (inflationPct.gt(0)) {
    assumptions.push(
      'Inflation remains constant at the specified rate.',
      'Real values show purchasing power in today\'s money.'
    );
  }

  // === Step 9: Return complete calculation results ===

  return {
    final_value_nominal: finalValueNominal.toNumber(), // Convert Decimal to number
    final_value_real: finalValueReal.toNumber(), // Convert Decimal to number
    total_contributions: totalContributions.toNumber(), // Convert Decimal to number
    total_fees: totalFees.toNumber(), // Convert Decimal to number
    total_taxes: totalTaxes.toNumber(), // Convert Decimal to number
    cagr, // Already a number or null
    yearly, // Array of yearly data
    assumptions // Array of assumption strings
  };
}

/**
 * Utility function to format currency values for display
 * @param value - Numeric value to format
 * @returns Formatted string with pound sign and 2 decimal places
 */
export function formatCurrency(value: number): string {
  // Use UK locale for number formatting with pound symbol
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Utility function to format percentage values for display
 * @param value - Numeric percentage value (e.g., 5.5 for 5.5%)
 * @returns Formatted string with percentage sign and 2 decimal places
 */
export function formatPercentage(value: number): string {
  // Format with 2 decimal places and add percentage sign
  return `${value.toFixed(2)}%`;
}
