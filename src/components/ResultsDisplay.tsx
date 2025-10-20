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
    <div className="space-y-3">
      {/* === Summary Cards Section === */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
        {/* Final Value (Nominal) Card */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-3 rounded-lg shadow">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs font-medium opacity-90">Final (Nominal)</h3>
            <TrendingUp className="w-4 h-4 opacity-75" />
          </div>
          {/* Large display of final nominal value */}
          <p className="text-xl font-bold">{formatCurrency(results.final_value_nominal)}</p>
        </div>

        {/* Final Value (Real) Card */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-3 rounded-lg shadow">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs font-medium opacity-90">Final (Real)</h3>
            <Wallet className="w-4 h-4 opacity-75" />
          </div>
          {/* Large display of final real value */}
          <p className="text-xl font-bold">{formatCurrency(results.final_value_real)}</p>
        </div>

        {/* Total Contributions Card */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-3 rounded-lg shadow">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs font-medium opacity-90">Contributions</h3>
            <Landmark className="w-4 h-4 opacity-75" />
          </div>
          {/* Large display of total contributions */}
          <p className="text-xl font-bold">{formatCurrency(results.total_contributions)}</p>
        </div>

        {/* Total Fees Card */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-3 rounded-lg shadow">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs font-medium opacity-90">Fees</h3>
            <Receipt className="w-4 h-4 opacity-75" />
          </div>
          {/* Large display of total fees */}
          <p className="text-xl font-bold">{formatCurrency(results.total_fees)}</p>
        </div>

        {/* Total Taxes Card (only show if GIA) */}
        {isGIA && (
          <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-3 rounded-lg shadow">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-medium opacity-90">Taxes</h3>
              <Receipt className="w-4 h-4 opacity-75" />
            </div>
            {/* Large display of total taxes */}
            <p className="text-xl font-bold">{formatCurrency(results.total_taxes)}</p>
          </div>
        )}

        {/* CAGR Card */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-3 rounded-lg shadow">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs font-medium opacity-90">CAGR</h3>
            <TrendingUp className="w-4 h-4 opacity-75" />
          </div>
          {/* Large display of CAGR */}
          <p className="text-xl font-bold">
            {results.cagr !== null ? formatPercentage(results.cagr) : 'N/A'}
          </p>
        </div>
      </div>

      {/* === Year-by-Year Table Section === */}
      <div className="bg-white p-3 rounded-lg shadow">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-base font-bold text-gray-800">Year-by-Year</h3>
          {/* Export to CSV button */}
          <button
            onClick={exportToCSV}
            className="flex items-center gap-1 px-2 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-medium"
          >
            <Download className="w-3 h-3" />
            CSV
          </button>
        </div>

        {/* Scrollable table container with max height */}
        <div className="overflow-auto max-h-64">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {/* Table headers */}
                <th className="px-2 py-1 text-left text-xs font-medium text-gray-500">Yr</th>
                <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">Start</th>
                <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">Contrib</th>
                <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">Growth</th>
                <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">Fees</th>
                {/* Only show taxes column if GIA */}
                {isGIA && (
                  <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">Taxes</th>
                )}
                <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">End (Nom)</th>
                <th className="px-2 py-1 text-right text-xs font-medium text-gray-500">End (Real)</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {/* Map through yearly data to create table rows */}
              {results.yearly.map((year) => (
                <tr key={year.year} className="hover:bg-gray-50">
                  {/* Year number */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs font-medium text-gray-900">{year.year}</td>
                  {/* Start value */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs text-right text-gray-700">{formatCurrency(year.start_value)}</td>
                  {/* Contributions */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs text-right text-gray-700">{formatCurrency(year.contributions)}</td>
                  {/* Growth */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs text-right text-green-600">{formatCurrency(year.gross_growth)}</td>
                  {/* Fees */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs text-right text-red-600">-{formatCurrency(year.fees)}</td>
                  {/* Taxes (only if GIA) */}
                  {isGIA && (
                    <td className="px-2 py-1 whitespace-nowrap text-xs text-right text-red-600">-{formatCurrency(year.taxes)}</td>
                  )}
                  {/* End value nominal */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs text-right font-semibold text-gray-900">{formatCurrency(year.end_value_nominal)}</td>
                  {/* End value real */}
                  <td className="px-2 py-1 whitespace-nowrap text-xs text-right font-semibold text-blue-600">{formatCurrency(year.end_value_real)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
