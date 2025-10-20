/**
 * Chart Component
 * Displays interactive line chart showing nominal vs real portfolio value over time
 * Uses Recharts library for visualization
 */

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { CalculatorOutputs } from '../types';
import { formatCurrency } from '../calculator';

// Props interface for Chart component
interface ChartProps {
  // Calculation results containing yearly data
  results: CalculatorOutputs;
}

/**
 * Chart component - renders line chart of portfolio growth
 */
export const Chart: React.FC<ChartProps> = ({ results }) => {
  // Transform yearly data into format suitable for Recharts
  // Each data point needs year, nominal value, and real value
  const chartData = results.yearly.map(year => ({
    year: year.year, // X-axis: year number
    nominal: year.end_value_nominal, // First line: nominal value
    real: year.end_value_real, // Second line: real value
    contributions: year.start_value + year.contributions // Reference line: total contributions
  }));

  /**
   * Custom tooltip component for the chart
   * Shows detailed information when hovering over data points
   */
  const CustomTooltip = ({ active, payload, label }: any) => {
    // Only show tooltip when hovering over data point
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-300 rounded-lg shadow-lg">
          {/* Year label */}
          <p className="font-semibold text-gray-800 mb-2">Year {label}</p>
          {/* Nominal value */}
          <p className="text-sm text-blue-600">
            <span className="font-medium">Nominal:</span> {formatCurrency(payload[0].value)}
          </p>
          {/* Real value */}
          <p className="text-sm text-green-600">
            <span className="font-medium">Real:</span> {formatCurrency(payload[1].value)}
          </p>
          {/* Total contributions (if available) */}
          {payload[2] && (
            <p className="text-sm text-gray-500">
              <span className="font-medium">Contributions:</span> {formatCurrency(payload[2].value)}
            </p>
          )}
        </div>
      );
    }
    // Return null when not hovering (tooltip hidden)
    return null;
  };

  /**
   * Format Y-axis tick labels as currency
   * Shortens large numbers (e.g., £100k instead of £100,000)
   */
  const formatYAxisTick = (value: number) => {
    if (value >= 1000000) {
      // Format millions with 1 decimal place
      return `£${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      // Format thousands with 0 decimal places
      return `£${(value / 1000).toFixed(0)}k`;
    } else {
      // Format small values as-is
      return `£${value.toFixed(0)}`;
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      {/* Chart title */}
      <h3 className="text-xl font-bold text-gray-800 mb-4">Portfolio Growth Over Time</h3>

      {/* Responsive container ensures chart resizes with window */}
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={chartData} // Pass transformed data to chart
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }} // Chart margins
        >
          {/* Grid lines for easier reading */}
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />

          {/* X-axis: years */}
          <XAxis
            dataKey="year" // Use 'year' field for x-axis
            label={{ value: 'Year', position: 'insideBottom', offset: -5 }} // X-axis label
            tick={{ fontSize: 12 }} // Font size for tick labels
          />

          {/* Y-axis: portfolio value */}
          <YAxis
            tickFormatter={formatYAxisTick} // Use custom formatter for currency
            label={{ value: 'Portfolio Value (£)', angle: -90, position: 'insideLeft' }} // Y-axis label
            tick={{ fontSize: 12 }} // Font size for tick labels
          />

          {/* Tooltip shows on hover */}
          <Tooltip content={<CustomTooltip />} />

          {/* Legend explaining line colors */}
          <Legend
            verticalAlign="top" // Position at top
            height={36} // Height of legend area
            iconType="line" // Use line icons (not squares)
          />

          {/* Line for nominal value */}
          <Line
            type="monotone" // Smooth curved line
            dataKey="nominal" // Use 'nominal' field for y-value
            stroke="#3b82f6" // Blue color
            strokeWidth={3} // Thicker line for emphasis
            name="Nominal Value" // Legend label
            dot={{ fill: '#3b82f6', r: 4 }} // Blue dots at data points
            activeDot={{ r: 6 }} // Larger dot on hover
          />

          {/* Line for real value */}
          <Line
            type="monotone" // Smooth curved line
            dataKey="real" // Use 'real' field for y-value
            stroke="#10b981" // Green color
            strokeWidth={3} // Thicker line for emphasis
            name="Real Value (Inflation-Adjusted)" // Legend label
            dot={{ fill: '#10b981', r: 4 }} // Green dots at data points
            activeDot={{ r: 6 }} // Larger dot on hover
          />

          {/* Reference line for total contributions */}
          <Line
            type="monotone" // Smooth curved line
            dataKey="contributions" // Use 'contributions' field
            stroke="#9ca3af" // Gray color
            strokeWidth={2} // Thinner line (reference only)
            strokeDasharray="5 5" // Dashed line style
            name="Total Contributions" // Legend label
            dot={false} // No dots for reference line
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Chart explanation */}
      <div className="mt-4 text-sm text-gray-600">
        <p>
          <strong>Nominal Value</strong> shows the face value in future pounds.
          <strong className="ml-3">Real Value</strong> adjusts for inflation to show purchasing power in today's money.
          <strong className="ml-3">Contributions</strong> shows the cumulative amount you've invested.
        </p>
      </div>
    </div>
  );
};
