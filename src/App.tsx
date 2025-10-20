/**
 * Main App Component
 * Orchestrates the entire UK Investment Calculator application
 * Manages state and coordinates between input form, calculation, and results display
 * Features real-time auto-calculation for instant feedback
 */

import { useState, useEffect } from 'react';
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
   * Auto-calculate whenever inputs change
   * Provides real-time feedback to the user
   */
  useEffect(() => {
    // Run the calculation
    const calculationResults = simulate(inputs);
    // Update results state
    setResults(calculationResults);
    // Mark that we've calculated at least once
    if (!hasCalculated) {
      setHasCalculated(true);
    }
  }, [inputs, hasCalculated]); // Re-run when inputs change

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
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
      {/* Compact Header Section */}
      <header className="bg-white shadow-sm border-b flex-shrink-0">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2">
            {/* Calculator icon */}
            <Calculator className="w-6 h-6 text-blue-600" />
            {/* Main title */}
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                UK Investment Calculator
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Section - Flex grow to fill remaining space */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full max-w-7xl mx-auto px-4 py-4">
          {/* Two-column layout - Fill full height */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            {/* Left Column: Input Form (1/3 width on large screens) */}
            <div className="lg:col-span-4 overflow-y-auto">
              <InputForm
                inputs={inputs} // Pass current inputs
                onChange={handleInputChange} // Pass change handler
                onCalculate={handleCalculate} // Pass calculate handler
              />
            </div>

            {/* Right Column: Results and Chart (2/3 width on large screens) */}
            <div className="lg:col-span-8 overflow-y-auto">
              {/* Show results immediately with auto-calculation */}
              {hasCalculated && results ? (
                <div className="space-y-4">
                  {/* Chart showing portfolio growth */}
                  <Chart results={results} />

                  {/* Results summary and table */}
                  <ResultsDisplay
                    results={results}
                    isGIA={inputs.tax_wrapper === 'GIA'} // Pass whether GIA for conditional rendering
                  />
                </div>
              ) : (
                // Show placeholder message (shouldn't show with auto-calc)
                <div className="bg-white p-8 rounded-lg shadow-md text-center">
                  <Calculator className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    Loading...
                  </h3>
                  <p className="text-sm text-gray-500">
                    Calculating your investment projection
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Compact Footer Section */}
      <footer className="bg-white border-t border-gray-200 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className="text-center text-xs text-gray-600">
            <p>
              <strong>Disclaimer:</strong> Estimates only. Tax rules change frequently. Consult a financial advisor.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Export the App component as default export
export default App;
