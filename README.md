# 📊 Stock Intrinsic Value Calculator Pro

A professional full-stack application for calculating stock intrinsic value using the Discounted Cash Flow (DCF) method, powered by TypeScript, Node.js, Express, and real-time Yahoo Finance API integration.

## 🌟 Features

### Core Functionality
- **Real-Time Stock Data**: Fetch live stock quotes and financial data from Yahoo Finance API
- **DCF Valuation**: Calculate intrinsic value using professional DCF methodology
- **Multiple Valuation Models**:
  - Discounted Cash Flow (DCF)
  - P/E Ratio Analysis
  - Margin of Safety Calculation
- **Auto-Population**: Automatically fetch and populate financial metrics (FCF, operating cash flow, etc.)
- **Data Persistence**: Save and manage calculation history
- **Quick Valuation**: One-click comprehensive stock analysis

### Modern Architecture
- **TypeScript**: Full type safety across frontend and backend
- **Node.js + Express**: Robust REST API
- **Yahoo Finance Integration**: Real-time market data via `yahoofinance2` library
- **Professional UI/UX**: Modern, responsive design with loading states and notifications
- **Error Handling**: Comprehensive error handling and validation
- **Rate Limiting**: API protection against abuse
- **Security**: Helmet.js security headers, CORS configuration

### Developer Experience
- **ESLint + Prettier**: Code quality and formatting
- **TypeScript Strict Mode**: Maximum type safety
- **Hot Reload**: Development server with nodemon
- **Modular Architecture**: Clean separation of concerns
- **Comprehensive API**: RESTful endpoints with consistent responses

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd intrinsic_value_stock_calculator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment**
   ```bash
   cp .env.example .env
   ```

4. **Build the TypeScript code**
   ```bash
   npm run build
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:3000/api
   - Health Check: http://localhost:3000/health

## 📦 Project Structure

```
intrinsic_value_stock_calculator/
├── src/
│   ├── config/
│   │   └── environment.ts          # Environment configuration
│   ├── models/
│   │   ├── stock.model.ts          # Stock data interfaces
│   │   └── api.model.ts            # API response interfaces
│   ├── services/
│   │   ├── yahooFinance.service.ts # Yahoo Finance API integration
│   │   ├── valuation.service.ts    # DCF & valuation calculations
│   │   └── storage.service.ts      # Data persistence
│   ├── routes/
│   │   ├── stock.routes.ts         # Stock data endpoints
│   │   └── valuation.routes.ts     # Valuation endpoints
│   ├── middleware/                 # Custom middleware
│   ├── utils/
│   │   └── errorHandler.ts         # Error handling utilities
│   └── server.ts                   # Main application entry
├── public/
│   ├── index.html                  # Frontend HTML
│   ├── styles.css                  # Styling
│   └── app.js                      # Frontend JavaScript
├── data/                           # Calculation storage
├── dist/                           # Compiled TypeScript
├── tsconfig.json                   # TypeScript configuration
├── .eslintrc.json                  # ESLint configuration
├── .prettierrc.json                # Prettier configuration
└── package.json                    # Dependencies and scripts
```

## 🔌 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Stock Data

**Get Stock Quote**
```http
GET /api/stocks/quote/:symbol
```
Returns real-time stock quote information.

**Get Financial Data**
```http
GET /api/stocks/financials/:symbol
```
Returns financial metrics including FCF, operating cash flow, etc.

**Get Comprehensive Data**
```http
GET /api/stocks/comprehensive/:symbol
```
Returns both quote and financial data in one call.

**Search Stocks**
```http
GET /api/stocks/search?q=query
```
Search for stocks by symbol or name.

#### Valuation

**Calculate DCF (Auto)**
```http
GET /api/valuation/dcf/:symbol?growthRate=0.05&discountRate=0.1
```
Calculate DCF with automatic data fetching. Query params:
- `growthRate` (optional): Growth rate as decimal (e.g., 0.05 for 5%)
- `discountRate` (optional): WACC as decimal
- `terminalGrowthRate` (optional): Terminal growth rate
- `projectionYears` (optional): Number of projection years

**Calculate DCF (Custom)**
```http
POST /api/valuation/dcf
Content-Type: application/json

{
  "symbol": "AAPL",
  "freeCashFlow": 100000000000,
  "growthRate": 0.05,
  "discountRate": 0.1,
  "terminalGrowthRate": 0.025,
  "projectionYears": 5
}
```

**P/E Ratio Analysis**
```http
GET /api/valuation/pe/:symbol?industryPE=15
```

**Comprehensive Valuation Summary**
```http
GET /api/valuation/summary/:symbol
```
Returns DCF, P/E analysis, and buy/hold/sell recommendation.

**Save Calculation**
```http
POST /api/valuation/save
Content-Type: application/json

{
  "symbol": "AAPL",
  "name": "Apple Inc.",
  "calculation": { ... },
  "notes": "Optional notes"
}
```

**Get Saved Calculations**
```http
GET /api/valuation/saved
```

**Get Saved Calculation by ID**
```http
GET /api/valuation/saved/:id
```

**Delete Calculation**
```http
DELETE /api/valuation/saved/:id
```

### Response Format

All API responses follow this structure:

**Success**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

**Error**
```json
{
  "success": false,
  "error": "Error message",
  "statusCode": 400,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/endpoint"
}
```

## 💡 Usage Examples

### Frontend Usage

1. **Quick Valuation**
   - Enter a stock symbol (e.g., AAPL)
   - Click "Quick Valuation"
   - View instant DCF analysis with buy/hold/sell recommendation

2. **Custom DCF Calculation**
   - Enter stock symbol
   - Click "Fetch Live Data" to auto-populate financial metrics
   - Adjust growth rate, discount rate, and other parameters
   - Click "Calculate DCF Valuation"
   - Save the calculation for future reference

3. **View Saved Calculations**
   - Switch to "Saved Calculations" tab
   - View all historical valuations
   - Delete old calculations as needed

### API Usage Examples

**JavaScript/Node.js**
```javascript
// Fetch stock data
const response = await fetch('http://localhost:3000/api/stocks/quote/AAPL');
const data = await response.json();
console.log(data.data);

// Calculate DCF
const dcfResponse = await fetch('http://localhost:3000/api/valuation/dcf/AAPL?growthRate=0.05');
const dcfData = await dcfResponse.json();
console.log(dcfData.data);
```

**cURL**
```bash
# Get stock quote
curl http://localhost:3000/api/stocks/quote/AAPL

# Calculate DCF
curl http://localhost:3000/api/valuation/summary/MSFT

# Custom DCF calculation
curl -X POST http://localhost:3000/api/valuation/dcf \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "GOOGL",
    "freeCashFlow": 50000000000,
    "growthRate": 0.08,
    "discountRate": 0.12,
    "terminalGrowthRate": 0.03,
    "projectionYears": 5
  }'
```

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production server
- `npm run lint` - Lint TypeScript files
- `npm run lint:fix` - Fix linting issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm test` - Run tests
- `npm run clean` - Remove build directory

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
PORT=3000
NODE_ENV=development
API_RATE_LIMIT_WINDOW_MS=900000
API_RATE_LIMIT_MAX_REQUESTS=100
DATA_DIR=./data
```

## 📊 DCF Calculation Methodology

The application uses a two-stage DCF model:

1. **Projection Phase** (Years 1-5):
   - Projects free cash flows based on growth rate
   - Calculates present value using discount rate (WACC)

2. **Terminal Value**:
   - Uses perpetuity growth model
   - Terminal Value = Final CF × (1 + g) / (r - g)
   - Where g = terminal growth rate, r = discount rate

3. **Intrinsic Value**:
   - Sum of PV of projected cash flows + PV of terminal value
   - Per-share value calculated if shares outstanding available

4. **Margin of Safety**:
   - Compares intrinsic value vs current market price
   - Provides buy/hold/sell recommendation
   - 15% discount applied for conservative valuation

## 🔐 Security Features

- Helmet.js for HTTP security headers
- CORS configuration
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- Error message sanitization
- No sensitive data in responses

## 📈 Roadmap

Future enhancements:
- [ ] Historical comparison charts
- [ ] Multiple company comparison
- [ ] Export to PDF/Excel
- [ ] Additional valuation models (DDM, Asset-based)
- [ ] Sensitivity analysis
- [ ] User authentication and portfolios
- [ ] WebSocket for real-time updates
- [ ] Docker containerization
- [ ] Unit and integration tests

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run linting and formatting
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## ⚠️ Disclaimer

This tool is for educational and informational purposes only. It does not constitute financial advice. Always do your own research and consult with financial professionals before making investment decisions.

Stock market investing carries risk. Past performance does not guarantee future results.

## 🙏 Acknowledgments

- Yahoo Finance API for real-time market data
- TypeScript and Node.js communities
- All open-source contributors

---

Made with ❤️ for value investors
