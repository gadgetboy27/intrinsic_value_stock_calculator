import { DCFInputs, DCFResult, PERatioAnalysis, ValuationSummary } from '../models/stock.model';
import yahooFinanceService from './yahooFinance.service';

export class ValuationService {
  /**
   * Calculate intrinsic value using Discounted Cash Flow (DCF) method
   */
  calculateDCF(inputs: DCFInputs): DCFResult {
    const {
      symbol,
      freeCashFlow,
      growthRate,
      discountRate,
      terminalGrowthRate,
      projectionYears,
      sharesOutstanding,
    } = inputs;

    const projectedCashFlows: number[] = [];
    let currentCashFlow = freeCashFlow;

    // Project cash flows for the specified years
    for (let year = 1; year <= projectionYears; year++) {
      currentCashFlow = currentCashFlow * (1 + growthRate);
      projectedCashFlows.push(currentCashFlow);
    }

    // Calculate present value of projected cash flows
    const presentValueOfCashFlows = projectedCashFlows.reduce((total, cashFlow, index) => {
      const year = index + 1;
      return total + cashFlow / Math.pow(1 + discountRate, year);
    }, 0);

    // Calculate terminal value using perpetuity growth model
    const terminalCashFlow = currentCashFlow * (1 + terminalGrowthRate);
    const terminalValue = terminalCashFlow / (discountRate - terminalGrowthRate);

    // Calculate present value of terminal value
    const presentValueOfTerminalValue = terminalValue / Math.pow(1 + discountRate, projectionYears);

    // Total enterprise value
    const intrinsicValue = presentValueOfCashFlows + presentValueOfTerminalValue;

    // Calculate per-share value if shares outstanding is provided
    const intrinsicValuePerShare = sharesOutstanding ? intrinsicValue / sharesOutstanding : undefined;

    // 15% margin of safety discount
    const discountedIntrinsicValue = intrinsicValue * 0.85;

    return {
      symbol,
      name: '',
      intrinsicValue,
      intrinsicValuePerShare,
      discountedIntrinsicValue,
      projectedCashFlows,
      terminalValue,
      presentValueOfCashFlows,
      presentValueOfTerminalValue,
      calculatedAt: new Date(),
    };
  }

  /**
   * Enhanced DCF calculation with automatic data fetching
   */
  async calculateDCFWithMarketData(
    symbol: string,
    customInputs?: Partial<DCFInputs>
  ): Promise<DCFResult> {
    try {
      const data = await yahooFinanceService.getComprehensiveData(symbol);

      // Use custom inputs or defaults based on market data
      const inputs: DCFInputs = {
        symbol,
        freeCashFlow: customInputs?.freeCashFlow ?? data.financials.freeCashFlow,
        growthRate: customInputs?.growthRate ?? 0.05, // 5% default
        discountRate: customInputs?.discountRate ?? 0.1, // 10% WACC default
        terminalGrowthRate: customInputs?.terminalGrowthRate ?? 0.025, // 2.5% perpetual growth
        projectionYears: customInputs?.projectionYears ?? 5,
        sharesOutstanding: customInputs?.sharesOutstanding ?? data.sharesOutstanding,
      };

      const result = this.calculateDCF(inputs);
      result.name = data.quote.name;
      result.currentPrice = data.quote.currentPrice;

      // Calculate margin of safety
      if (result.intrinsicValuePerShare && result.currentPrice) {
        result.marginOfSafety =
          ((result.intrinsicValuePerShare - result.currentPrice) / result.intrinsicValuePerShare) *
          100;
      }

      return result;
    } catch (error) {
      throw new Error(`Failed to calculate DCF for ${symbol}: ${(error as Error).message}`);
    }
  }

  /**
   * P/E Ratio Analysis
   */
  async analyzePERatio(symbol: string, industryPE: number = 15): Promise<PERatioAnalysis> {
    try {
      const quote = await yahooFinanceService.getStockQuote(symbol);

      if (!quote.peRatio || !quote.eps) {
        throw new Error('P/E ratio or EPS data not available');
      }

      const currentPE = quote.peRatio;
      const historicalPE = currentPE; // In production, fetch historical average
      const fairValue = quote.eps * industryPE;
      const isUndervalued = quote.currentPrice < fairValue;

      return {
        symbol,
        currentPE,
        industryAveragePE: industryPE,
        historicalPE,
        fairValue,
        isUndervalued,
      };
    } catch (error) {
      throw new Error(`Failed to analyze P/E ratio for ${symbol}: ${(error as Error).message}`);
    }
  }

  /**
   * Comprehensive valuation summary
   */
  async getValuationSummary(
    symbol: string,
    dcfInputs?: Partial<DCFInputs>
  ): Promise<ValuationSummary> {
    try {
      const [quote, dcfValuation] = await Promise.all([
        yahooFinanceService.getStockQuote(symbol),
        this.calculateDCFWithMarketData(symbol, dcfInputs),
      ]);

      let peAnalysis: PERatioAnalysis | undefined;
      try {
        peAnalysis = await this.analyzePERatio(symbol);
      } catch {
        // P/E analysis is optional
      }

      // Determine recommendation based on margin of safety
      let recommendation: 'BUY' | 'HOLD' | 'SELL' = 'HOLD';
      let confidenceScore = 50;

      if (dcfValuation.marginOfSafety !== undefined) {
        if (dcfValuation.marginOfSafety > 20) {
          recommendation = 'BUY';
          confidenceScore = Math.min(70 + dcfValuation.marginOfSafety, 95);
        } else if (dcfValuation.marginOfSafety < -10) {
          recommendation = 'SELL';
          confidenceScore = Math.min(70 + Math.abs(dcfValuation.marginOfSafety), 95);
        }
      }

      return {
        symbol,
        name: quote.name,
        currentPrice: quote.currentPrice,
        dcfValuation,
        peAnalysis,
        recommendation,
        confidenceScore,
      };
    } catch (error) {
      throw new Error(
        `Failed to get valuation summary for ${symbol}: ${(error as Error).message}`
      );
    }
  }
}

export default new ValuationService();
