export interface StockQuote {
  symbol: string;
  name: string;
  currentPrice: number;
  currency: string;
  marketCap?: number;
  volume?: number;
  averageVolume?: number;
  peRatio?: number;
  eps?: number;
  beta?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
}

export interface FinancialData {
  freeCashFlow: number;
  totalRevenue?: number;
  totalDebt?: number;
  totalCash?: number;
  operatingCashFlow?: number;
  capitalExpenditures?: number;
  ebitda?: number;
}

export interface DCFInputs {
  symbol: string;
  freeCashFlow: number;
  growthRate: number; // as decimal (e.g., 0.05 for 5%)
  discountRate: number; // WACC as decimal
  terminalGrowthRate: number; // perpetual growth rate
  projectionYears: number;
  sharesOutstanding?: number;
}

export interface DCFResult {
  symbol: string;
  name: string;
  intrinsicValue: number;
  intrinsicValuePerShare?: number;
  currentPrice?: number;
  marginOfSafety?: number; // percentage difference
  discountedIntrinsicValue: number; // 15% margin of safety
  projectedCashFlows: number[];
  terminalValue: number;
  presentValueOfCashFlows: number;
  presentValueOfTerminalValue: number;
  calculatedAt: Date;
}

export interface PERatioAnalysis {
  symbol: string;
  currentPE: number;
  industryAveragePE: number;
  historicalPE: number;
  fairValue: number;
  isUndervalued: boolean;
}

export interface ValuationSummary {
  symbol: string;
  name: string;
  currentPrice: number;
  dcfValuation: DCFResult;
  peAnalysis?: PERatioAnalysis;
  recommendation: 'BUY' | 'HOLD' | 'SELL';
  confidenceScore: number; // 0-100
}

export interface SavedCalculation {
  id: string;
  symbol: string;
  name: string;
  calculation: DCFResult;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
