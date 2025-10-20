/**
 * InputForm Component
 * Renders the form for collecting user investment parameters
 * Includes validation, conditional fields, and helpful hints
 */

import React from 'react';
import { CalculatorInputs, TaxWrapper, CompoundingFrequency, ContributionTiming } from '../types';
import { Info } from 'lucide-react';

// Props interface for the InputForm component
interface InputFormProps {
  // Current values of all input fields
  inputs: CalculatorInputs;
  // Callback function when any input changes
  onChange: (inputs: CalculatorInputs) => void;
  // Callback function when calculate button is clicked
  onCalculate: () => void;
}

/**
 * InputForm component - main form for user inputs
 */
export const InputForm: React.FC<InputFormProps> = ({ inputs, onChange, onCalculate }) => {
  // Handle changes to any input field
  // Creates a new inputs object with the updated field
  const handleChange = (field: keyof CalculatorInputs, value: number | string) => {
    onChange({
      ...inputs, // Spread existing inputs
      [field]: value // Update the specific field
    });
  };

  // Handle form submission (prevents page reload and triggers calculation)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission behavior
    onCalculate(); // Trigger the calculation
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
      {/* Form title */}
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">
        Investment Parameters
      </h2>

      {/* === Core Investment Parameters Section === */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">Core Parameters</h3>

        {/* Initial Lump Sum Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Initial Lump Sum (£)
          </label>
          {/* Number input with validation constraints */}
          <input
            type="number"
            min="0"
            step="0.01"
            value={inputs.initial_lump_sum}
            onChange={(e) => handleChange('initial_lump_sum', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          {/* Helpful hint below input */}
          <p className="text-xs text-gray-500 mt-1">Amount you're investing today</p>
        </div>

        {/* Monthly Contribution Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Monthly Contribution (£)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={inputs.monthly_contribution}
            onChange={(e) => handleChange('monthly_contribution', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">Regular monthly investment amount</p>
        </div>

        {/* Expected Annual Return Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expected Annual Return (%)
          </label>
          <input
            type="number"
            min="0"
            max="50"
            step="0.1"
            value={inputs.annual_return_pct}
            onChange={(e) => handleChange('annual_return_pct', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">Expected return before fees (0-50%)</p>
        </div>

        {/* Annual Fee Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Annual Fee (%)
          </label>
          <input
            type="number"
            min="0"
            max="5"
            step="0.01"
            value={inputs.annual_fee_pct}
            onChange={(e) => handleChange('annual_fee_pct', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">Management fee as % of portfolio (0-5%)</p>
        </div>

        {/* Investment Period Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Years to Invest
          </label>
          <input
            type="number"
            min="1"
            max="50"
            step="1"
            value={inputs.years}
            onChange={(e) => handleChange('years', parseInt(e.target.value) || 1)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">Investment time horizon (1-50 years)</p>
        </div>

        {/* Inflation Rate Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expected Inflation (%)
          </label>
          <input
            type="number"
            min="0"
            max="20"
            step="0.1"
            value={inputs.inflation_pct}
            onChange={(e) => handleChange('inflation_pct', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">For calculating real returns (0-20%)</p>
        </div>
      </div>

      {/* === Account Type and Calculation Settings Section === */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">Account Settings</h3>

        {/* Tax Wrapper Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tax Wrapper
          </label>
          {/* Dropdown select for tax wrapper type */}
          <select
            value={inputs.tax_wrapper}
            onChange={(e) => handleChange('tax_wrapper', e.target.value as TaxWrapper)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ISA">ISA (Tax-Free)</option>
            <option value="GIA">GIA (General Investment Account)</option>
          </select>
          {/* Info box explaining tax wrapper types */}
          <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-gray-600">
            <Info className="inline w-4 h-4 mr-1" />
            <strong>ISA:</strong> Tax-free growth and withdrawals.
            <strong className="ml-2">GIA:</strong> Subject to dividend and capital gains tax.
          </div>
        </div>

        {/* Compounding Frequency Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Compounding Frequency
          </label>
          <select
            value={inputs.compounding}
            onChange={(e) => handleChange('compounding', e.target.value as CompoundingFrequency)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="monthly">Monthly</option>
            <option value="annual">Annual</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">How often returns compound</p>
        </div>

        {/* Contribution Timing Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contribution Timing
          </label>
          <select
            value={inputs.contribution_timing}
            onChange={(e) => handleChange('contribution_timing', e.target.value as ContributionTiming)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="end_of_period">End of Period</option>
            <option value="start_of_period">Start of Period</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">When contributions are made each period</p>
        </div>
      </div>

      {/* === GIA Tax Parameters Section (only shown when GIA selected) === */}
      {inputs.tax_wrapper === 'GIA' && (
        <div className="space-y-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <h3 className="text-lg font-semibold text-gray-700 flex items-center">
            <Info className="w-5 h-5 mr-2 text-yellow-600" />
            GIA Tax Parameters
          </h3>
          <p className="text-sm text-gray-600">
            Configure tax rates and allowances. UK tax rules change frequently, so these are editable.
          </p>

          {/* Dividend Yield Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dividend Yield (%)
            </label>
            <input
              type="number"
              min="0"
              max="20"
              step="0.1"
              value={inputs.dividend_yield_pct}
              onChange={(e) => handleChange('dividend_yield_pct', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Expected dividend yield of portfolio</p>
          </div>

          {/* Dividend Tax Rate Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dividend Tax Rate (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={inputs.dividend_tax_rate_pct}
              onChange={(e) => handleChange('dividend_tax_rate_pct', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Tax rate on dividend income (e.g., 8.75% for basic rate)</p>
          </div>

          {/* Capital Gains Tax Rate Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Capital Gains Tax Rate (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={inputs.cgt_rate_pct}
              onChange={(e) => handleChange('cgt_rate_pct', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">CGT rate (e.g., 10% for basic rate, 20% for higher)</p>
          </div>

          {/* CGT Annual Allowance Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Annual CGT Allowance (£)
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={inputs.cgt_allowance_gbp}
              onChange={(e) => handleChange('cgt_allowance_gbp', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Tax-free CGT allowance per year (e.g., £3,000)</p>
          </div>
        </div>
      )}

      {/* Calculate Button */}
      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-md transition-colors duration-200 shadow-md hover:shadow-lg"
      >
        Calculate Projection
      </button>
    </form>
  );
};
