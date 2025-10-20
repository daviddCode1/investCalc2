/**
 * ResultsDisplay Component
 * Shows calculation results including summary cards, yearly table, and assumptions
 * Includes CSV export functionality
 */

import React from 'react';
import { CalculatorOutputs } from '../types';
import { formatCurrency, formatPercentage } from '../calculator';
import { Download, TrendingUp, Wallet, Receipt, Landmark } from 'lucide-react';

// Props interface for ResultsDisplay component
interface ResultsDisplayProps {
  // The calculation results to display
  results: CalculatorOutputs;
  // Whether this is a GIA (to show/hide tax-related info)
  isGIA: boolean;
}

/**
 * ResultsDisplay component - renders all calculation outputs
 */
export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, isGIA }) => {
  /**
   * Export yearly data to CSV file
   * Creates a downloadable CSV with all year-by-year details
   */
  const exportToCSV = () => {
    // Create CSV header row
    const headers = [
      'Year',
      'Start Value (£)',
      'Contributions (£)',
      'Gross Growth (£)',
      'Fees (£)',
      'Taxes (£)',
      'End Value Nominal (£)',
      'End Value Real (£)'
    ];

    // Convert yearly data to CSV rows
    const rows = results.yearly.map(year => [
      year.year, // Year number
      year.start_value.toFixed(2), // Format to 2 decimal places
      year.contributions.toFixed(2),
      year.gross_growth.toFixed(2),
      year.fees.toFixed(2),
      year.taxes.toFixed(2),
      year.end_value_nominal.toFixed(2),
      year.end_value_real.toFixed(2)
    ]);

    // Combine headers and rows into CSV string
    const csvContent = [
      headers.join(','), // Join headers with commas
      ...rows.map(row => row.join(',')) // Join each row with commas
    ].join('\n'); // Join all rows with newlines

    // Create a Blob (file-like object) from the CSV content
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    // Create a temporary download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob); // Create a URL for the Blob
    link.setAttribute('href', url); // Set link to point to the Blob
    link.setAttribute('download', 'investment_projection.csv'); // Set filename
    link.style.visibility = 'hidden'; // Hide the link element

    // Add link to document, click it, then remove it
    document.body.appendChild(link);
    link.click(); // Trigger download
    document.body.removeChild(link); // Clean up
  };

  return (
    <div className="space-y-6">
      {/* === Summary Cards Section === */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Final Value (Nominal) Card */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Final Value (Nominal)</h3>
            <TrendingUp className="w-5 h-5 opacity-75" />
          </div>
          {/* Large display of final nominal value */}
          <p className="text-3xl font-bold">{formatCurrency(results.final_value_nominal)}</p>
          <p className="text-xs opacity-75 mt-1">Future pounds</p>
        </div>

        {/* Final Value (Real) Card */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Final Value (Real)</h3>
            <Wallet className="w-5 h-5 opacity-75" />
          </div>
          {/* Large display of final real value */}
          <p className="text-3xl font-bold">{formatCurrency(results.final_value_real)}</p>
          <p className="text-xs opacity-75 mt-1">Today's purchasing power</p>
        </div>

        {/* Total Contributions Card */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Total Contributions</h3>
            <Landmark className="w-5 h-5 opacity-75" />
          </div>
          {/* Large display of total contributions */}
          <p className="text-3xl font-bold">{formatCurrency(results.total_contributions)}</p>
          <p className="text-xs opacity-75 mt-1">Your total investment</p>
        </div>

        {/* Total Fees Card */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Total Fees</h3>
            <Receipt className="w-5 h-5 opacity-75" />
          </div>
          {/* Large display of total fees */}
          <p className="text-3xl font-bold">{formatCurrency(results.total_fees)}</p>
          <p className="text-xs opacity-75 mt-1">Management fees paid</p>
        </div>

        {/* Total Taxes Card (only show if GIA) */}
        {isGIA && (
          <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium opacity-90">Total Taxes</h3>
              <Receipt className="w-5 h-5 opacity-75" />
            </div>
            {/* Large display of total taxes */}
            <p className="text-3xl font-bold">{formatCurrency(results.total_taxes)}</p>
            <p className="text-xs opacity-75 mt-1">Dividend + CGT</p>
          </div>
        )}

        {/* CAGR Card */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Effective CAGR</h3>
            <TrendingUp className="w-5 h-5 opacity-75" />
          </div>
          {/* Large display of CAGR */}
          <p className="text-3xl font-bold">
            {results.cagr !== null ? formatPercentage(results.cagr) : 'N/A'}
          </p>
          <p className="text-xs opacity-75 mt-1">Compound annual growth</p>
        </div>
      </div>

      {/* === Year-by-Year Table Section === */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Year-by-Year Breakdown</h3>
          {/* Export to CSV button */}
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors duration-200 text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        {/* Scrollable table container */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {/* Table headers */}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Start Value</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Contributions</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Growth</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Fees</th>
                {/* Only show taxes column if GIA */}
                {isGIA && (
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Taxes</th>
                )}
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">End (Nominal)</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">End (Real)</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {/* Map through yearly data to create table rows */}
              {results.yearly.map((year) => (
                <tr key={year.year} className="hover:bg-gray-50">
                  {/* Year number */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{year.year}</td>
                  {/* Start value */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-700">{formatCurrency(year.start_value)}</td>
                  {/* Contributions */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-700">{formatCurrency(year.contributions)}</td>
                  {/* Growth */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-green-600">{formatCurrency(year.gross_growth)}</td>
                  {/* Fees */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-red-600">-{formatCurrency(year.fees)}</td>
                  {/* Taxes (only if GIA) */}
                  {isGIA && (
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-red-600">-{formatCurrency(year.taxes)}</td>
                  )}
                  {/* End value nominal */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold text-gray-900">{formatCurrency(year.end_value_nominal)}</td>
                  {/* End value real */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold text-blue-600">{formatCurrency(year.end_value_real)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* === Assumptions Section === */}
      <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Assumptions & Simplifications</h3>
        <ul className="space-y-2">
          {/* Map through assumptions to create list items */}
          {results.assumptions.map((assumption, index) => (
            <li key={index} className="text-sm text-gray-700 flex items-start">
              {/* Bullet point */}
              <span className="text-blue-600 mr-2">•</span>
              {/* Assumption text */}
              <span>{assumption}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
