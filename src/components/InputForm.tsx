/**
 * InputForm Component
 * Renders the form for collecting user investment parameters
 * Includes validation, conditional fields, and helpful hints
 * Features collapsible sections for compact display
 */

import React, { useState } from 'react';
import { CalculatorInputs, TaxWrapper, CompoundingFrequency, ContributionTiming } from '../types';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';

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
 * InputForm component - main form for user inputs with collapsible sections
 */
export const InputForm: React.FC<InputFormProps> = ({ inputs, onChange, onCalculate }) => {
  // State for managing which sections are expanded
  const [expandedSections, setExpandedSections] = useState({
    core: true,
    account: false,
    gia: false
  });

  // Toggle section expansion
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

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
    <form onSubmit={handleSubmit} className="space-y-3 bg-white p-4 rounded-lg shadow-md max-h-screen overflow-y-auto">
      {/* Form title */}
      <h2 className="text-xl font-bold text-gray-800 border-b pb-2">
        Parameters
      </h2>

      {/* === Core Investment Parameters Section === */}
      <div className="border rounded-md">
        <button
          type="button"
          onClick={() => toggleSection('core')}
          className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-md"
        >
          <h3 className="text-base font-semibold text-gray-700">Core Parameters</h3>
          {expandedSections.core ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {expandedSections.core && (
          <div className="p-3 space-y-3 border-t">
            {/* Grid layout for compact inputs */}
            <div className="grid grid-cols-2 gap-2">
              {/* Initial Lump Sum Input */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Initial Lump Sum (£)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={inputs.initial_lump_sum}
                  onChange={(e) => handleChange('initial_lump_sum', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Monthly Contribution Input */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Monthly (£)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={inputs.monthly_contribution}
                  onChange={(e) => handleChange('monthly_contribution', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Expected Annual Return Input */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Return (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  value={inputs.annual_return_pct}
                  onChange={(e) => handleChange('annual_return_pct', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Annual Fee Input */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Fee (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.01"
                  value={inputs.annual_fee_pct}
                  onChange={(e) => handleChange('annual_fee_pct', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Investment Period Input */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Years
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  step="1"
                  value={inputs.years}
                  onChange={(e) => handleChange('years', parseInt(e.target.value) || 1)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Inflation Rate Input */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Inflation (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  step="0.1"
                  value={inputs.inflation_pct}
                  onChange={(e) => handleChange('inflation_pct', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* === Account Type and Calculation Settings Section === */}
      <div className="border rounded-md">
        <button
          type="button"
          onClick={() => toggleSection('account')}
          className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-md"
        >
          <h3 className="text-base font-semibold text-gray-700">Account Settings</h3>
          {expandedSections.account ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {expandedSections.account && (
          <div className="p-3 space-y-3 border-t">
            {/* Tax Wrapper Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tax Wrapper
              </label>
              <select
                value={inputs.tax_wrapper}
                onChange={(e) => handleChange('tax_wrapper', e.target.value as TaxWrapper)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="ISA">ISA (Tax-Free)</option>
                <option value="GIA">GIA (Taxable)</option>
              </select>
            </div>

            {/* Compounding Frequency Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Compounding
              </label>
              <select
                value={inputs.compounding}
                onChange={(e) => handleChange('compounding', e.target.value as CompoundingFrequency)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="monthly">Monthly</option>
                <option value="annual">Annual</option>
              </select>
            </div>

            {/* Contribution Timing Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Contribution Timing
              </label>
              <select
                value={inputs.contribution_timing}
                onChange={(e) => handleChange('contribution_timing', e.target.value as ContributionTiming)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="end_of_period">End of Period</option>
                <option value="start_of_period">Start of Period</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* === GIA Tax Parameters Section (only shown when GIA selected) === */}
      {inputs.tax_wrapper === 'GIA' && (
        <div className="border border-yellow-300 rounded-md bg-yellow-50">
          <button
            type="button"
            onClick={() => toggleSection('gia')}
            className="w-full flex items-center justify-between p-3 hover:bg-yellow-100 rounded-md"
          >
            <h3 className="text-base font-semibold text-gray-700 flex items-center">
              <Info className="w-4 h-4 mr-2 text-yellow-600" />
              GIA Tax Parameters
            </h3>
            {expandedSections.gia ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>

          {expandedSections.gia && (
            <div className="p-3 space-y-3 border-t border-yellow-200">
              <div className="grid grid-cols-2 gap-2">
                {/* Dividend Yield Input */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Div Yield (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.1"
                    value={inputs.dividend_yield_pct}
                    onChange={(e) => handleChange('dividend_yield_pct', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Dividend Tax Rate Input */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Div Tax (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={inputs.dividend_tax_rate_pct}
                    onChange={(e) => handleChange('dividend_tax_rate_pct', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Capital Gains Tax Rate Input */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    CGT Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={inputs.cgt_rate_pct}
                    onChange={(e) => handleChange('cgt_rate_pct', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* CGT Annual Allowance Input */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    CGT Allowance (£)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={inputs.cgt_allowance_gbp}
                    onChange={(e) => handleChange('cgt_allowance_gbp', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Calculate Button */}
      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors duration-200 shadow-md hover:shadow-lg text-sm"
      >
        Calculate
      </button>
    </form>
  );
};
