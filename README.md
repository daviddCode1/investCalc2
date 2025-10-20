# UK Investment Calculator

A production-ready, comprehensive investment calculator designed for UK retail investors. Calculate projected investment values over time with support for ISA and GIA tax wrappers, flexible compounding, and detailed year-by-year breakdowns.

## Features

### Core Functionality
- **Initial lump sum + monthly contributions** - Model both one-time and regular investments
- **Flexible compounding** - Choose between monthly or annual compounding
- **Contribution timing** - Configure contributions at start or end of period
- **Inflation adjustment** - View returns in both nominal and real (inflation-adjusted) terms
- **Tax wrappers** - Compare ISA (tax-free) vs GIA (taxable) scenarios

### Tax Calculations (GIA)
- **Dividend tax** - Configurable dividend yield and tax rate
- **Capital Gains Tax (CGT)** - Annual CGT with customizable allowance
- **Editable tax parameters** - All UK tax rates are user-editable (accounts for frequent changes)

### Visualization & Export
- **Interactive charts** - Line graph showing nominal vs real value over time
- **Summary cards** - Key metrics at a glance (final value, contributions, fees, taxes, CAGR)
- **Year-by-year table** - Detailed breakdown for every year
- **CSV export** - Download yearly data for further analysis

### Code Quality
- **TypeScript** - Full type safety throughout
- **Decimal.js** - Precise financial calculations (no floating-point errors)
- **Comprehensive comments** - Every line documented for maintainability
- **20+ unit tests** - Extensive test coverage including edge cases
- **Production-ready** - Clean architecture, error handling, validation

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite (fast development and optimized builds)
- **Styling**: Tailwind CSS (responsive, modern UI)
- **Charts**: Recharts (interactive data visualization)
- **Math**: Decimal.js (high-precision decimal arithmetic)
- **Testing**: Vitest (fast unit tests)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn installed

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd investCalc2
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` directory.

### Run Tests

```bash
# Run tests once
npm test

# Run tests with UI
npm run test:ui
```

## Usage

### Basic Example

1. **Enter Core Parameters**:
   - Initial lump sum: £10,000
   - Monthly contribution: £300
   - Expected annual return: 6%
   - Annual fee: 0.25%
   - Years to invest: 20
   - Inflation: 2%

2. **Select Account Settings**:
   - Tax wrapper: ISA (tax-free)
   - Compounding: Monthly
   - Contribution timing: End of period

3. **Click "Calculate Projection"**

4. **View Results**:
   - Final value (nominal): ~£149,000
   - Final value (real): ~£100,000
   - Total contributions: £82,000
   - Interactive chart and yearly breakdown

### GIA Tax Example

To model a General Investment Account with taxes:

1. Select **GIA** as the tax wrapper
2. Configure tax parameters:
   - Dividend yield: 2% (typical for FTSE 100)
   - Dividend tax rate: 8.75% (basic rate payer)
   - CGT rate: 10% (basic rate)
   - CGT allowance: £3,000 (2024/25 tax year)

The calculator will now include dividend tax (paid annually) and CGT (applied at year-end on gains exceeding the allowance).

## Calculation Model

### Order of Operations (per period)

1. **Add contribution** (if start_of_period)
2. **Calculate growth**: `growth = portfolio_value × (annual_return / periods_per_year)`
3. **Calculate fees**: `fees = (portfolio_value + growth) × (annual_fee / periods_per_year)`
4. **Calculate taxes** (GIA only):
   - Dividend tax: `dividends × dividend_tax_rate` (each period)
   - CGT: `(annual_gains - allowance) × cgt_rate` (year-end only)
5. **Add contribution** (if end_of_period)

### Tax Treatment

#### ISA (Individual Savings Account)
- No tax on growth, dividends, or withdrawals
- Tax-free compounding

#### GIA (General Investment Account)
- **Dividend tax**: Applied each period on `portfolio_value × dividend_yield`
- **Capital Gains Tax**: Applied annually on gains exceeding the CGT allowance
- Simplified cost basis: `gains = end_value - start_value - contributions`

### Inflation Adjustment

Real values calculated as:
```
real_value = nominal_value / (1 + inflation_rate)^years
```

### CAGR Calculation

Simplified money-weighted return:
```
CAGR = (final_value / total_contributions)^(1/years) - 1
```

## Project Structure

```
investCalc2/
├── src/
│   ├── components/
│   │   ├── InputForm.tsx        # User input form with validation
│   │   ├── ResultsDisplay.tsx   # Summary cards and yearly table
│   │   └── Chart.tsx            # Interactive line chart
│   ├── types.ts                 # TypeScript type definitions
│   ├── calculator.ts            # Core calculation engine
│   ├── calculator.test.ts       # Unit tests (20+ test cases)
│   ├── App.tsx                  # Main application component
│   ├── main.tsx                 # React entry point
│   └── index.css                # Global styles (Tailwind)
├── public/                      # Static assets
├── index.html                   # HTML template
├── package.json                 # Dependencies and scripts
├── vite.config.ts              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
└── README.md                   # This file
```

## Assumptions & Limitations

### Simplifications
1. **Constant returns**: All rates (return, inflation, fees) remain constant
2. **No tax bands**: Simplified UK tax calculation without income bands
3. **Buy-and-hold**: No intermediate disposals or rebalancing
4. **Dividends paid out**: Not reinvested (in GIA scenario)
5. **Simplified CGT**: Annual calculation only, no transaction-level tracking

### Not Included (MVP)
- Variable returns over time
- Income tax bands and personal allowance interactions
- Bed-and-ISA, loss harvesting, spouse transfers
- Platform-specific nuances
- National Insurance contributions

### Important Disclaimers
- **For illustration only**: Actual returns will vary
- **Tax rules change**: UK tax rates and allowances change annually
- **Seek advice**: Consult a qualified financial advisor before investing
- **Past performance**: Not indicative of future results

## Test Coverage

The calculator includes 20+ comprehensive unit tests covering:

- ✅ Basic ISA calculations
- ✅ GIA with dividend and CGT
- ✅ Inflation adjustments
- ✅ Monthly vs annual compounding
- ✅ Start vs end of period contributions
- ✅ Edge cases (zero return, high fees, long horizons)
- ✅ Precision and reconciliation
- ✅ CAGR calculation
- ✅ Year-by-year data integrity

Run tests with: `npm test`

## Code Quality

Every line of code includes inline comments explaining:
- What the code does
- Why design decisions were made
- How calculations are performed
- Edge cases and validation

Example from calculator.ts:
```typescript
// Convert annual return percentage to decimal and divide by periods
// e.g., 6% annual with monthly compounding = 0.06 / 12 = 0.005 per month
const ratePerPeriod = annualReturnPct.div(100).div(m);
```

## Contributing

This is a production-ready implementation following best practices:

1. **TypeScript** for type safety
2. **Pure functions** for testability
3. **Comprehensive tests** for reliability
4. **Inline documentation** for maintainability
5. **Responsive design** for accessibility

## License

This project is open source and available for educational and personal use.

## Support

For questions or issues:
1. Check the inline code comments
2. Review the test cases in `calculator.test.ts`
3. Consult the assumptions section above

## Acknowledgments

Built according to detailed UK investment calculator requirements with:
- Production-ready architecture
- Comprehensive commenting
- Extensive test coverage
- Modern, sleek UI
- Precise decimal mathematics

---

**Disclaimer**: This calculator provides estimates only. Investment returns will vary. Tax rules change frequently. Always consult a qualified financial advisor before making investment decisions.
