/**
 * Main App Component
 * Orchestrates the entire UK Investment Calculator application
 * Manages state and coordinates between input form, calculation, and results display
 */

import { useState } from 'react';
import { CalculatorInputs, CalculatorOutputs } from './types';
import { simulate } from './calculator';
import { InputForm } from './components/InputForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Chart } from './components/Chart';
import { Calculator } from 'lucide-react';

/**
 * Default input values for the calculator
 * Based on common UK investment scenarios
 */
const DEFAULT_INPUTS: CalculatorInputs = {
  // Start with £10,000 lump sum
  initial_lump_sum: 10000,
  // Add £300 per month
  monthly_contribution: 300,
  // Expect 6% annual return (historical stock market average)
  annual_return_pct: 6.0,
  // Platform fee of 0.25% per year
  annual_fee_pct: 0.25,
  // 20-year investment horizon
  years: 20,
  // 2% inflation assumption
  inflation_pct: 2.0,
  // Default to ISA (tax-free)
  tax_wrapper: 'ISA',
  // Monthly compounding (most common)
  compounding: 'monthly',
  // Contributions at end of period (conservative)
  contribution_timing: 'end_of_period',
  // GIA tax parameters (UK 2024/25 tax year approximations)
  dividend_yield_pct: 2.0, // Typical FTSE 100 dividend yield
  dividend_tax_rate_pct: 8.75, // Basic rate dividend tax
  cgt_rate_pct: 10.0, // Basic rate CGT
  cgt_allowance_gbp: 3000 // 2024/25 CGT allowance
};

/**
 * Main App Component
 */
function App() {
  // State: current input values (initialized with defaults)
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS);

  // State: calculation results (null until first calculation)
  const [results, setResults] = useState<CalculatorOutputs | null>(null);

  // State: whether calculation has been run at least once
  const [hasCalculated, setHasCalculated] = useState(false);

  /**
   * Handle calculation button click
   * Runs the simulation and updates results
   */
  const handleCalculate = () => {
    // Run the pure calculation function
    const calculationResults = simulate(inputs);
    // Update results state with new calculation
    setResults(calculationResults);
    // Mark that we've calculated at least once
    setHasCalculated(true);
  };

  /**
   * Handle input changes
   * Updates the inputs state when user modifies any field
   */
  const handleInputChange = (newInputs: CalculatorInputs) => {
    // Update inputs state
    setInputs(newInputs);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header Section */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            {/* Calculator icon */}
            <Calculator className="w-8 h-8 text-blue-600" />
            {/* Main title */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                UK Investment Calculator
              </h1>
              {/* Subtitle */}
              <p className="text-sm text-gray-600 mt-1">
                Project your investment growth with ISA and GIA tax treatment
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Two-column layout on large screens, single column on small screens */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Input Form (1/3 width on large screens) */}
          <div className="lg:col-span-1">
            <InputForm
              inputs={inputs} // Pass current inputs
              onChange={handleInputChange} // Pass change handler
              onCalculate={handleCalculate} // Pass calculate handler
            />
          </div>

          {/* Right Column: Results and Chart (2/3 width on large screens) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Show results only after first calculation */}
            {hasCalculated && results ? (
              <>
                {/* Chart showing portfolio growth */}
                <Chart results={results} />

                {/* Results summary and table */}
                <ResultsDisplay
                  results={results}
                  isGIA={inputs.tax_wrapper === 'GIA'} // Pass whether GIA for conditional rendering
                />
              </>
            ) : (
              // Show placeholder message before first calculation
              <div className="bg-white p-12 rounded-lg shadow-md text-center">
                <Calculator className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Ready to Calculate
                </h3>
                <p className="text-gray-500">
                  Enter your investment parameters and click "Calculate Projection" to see your results.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Section */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">
              <strong>Disclaimer:</strong> This calculator provides estimates based on your inputs.
              Actual investment returns will vary. Past performance does not guarantee future results.
            </p>
            <p>
              Tax rules and allowances change frequently. Consult with a qualified financial advisor
              before making investment decisions.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Export the App component as default export
export default App;
