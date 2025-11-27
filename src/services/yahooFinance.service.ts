import yahooFinance from 'yahoo-finance2';
import { StockQuote, FinancialData } from '../models/stock.model';

export class YahooFinanceService {
  /**
   * Fetch real-time stock quote data
   */
  async getStockQuote(symbol: string): Promise<StockQuote> {
    try {
      const quote = await yahooFinance.quote(symbol);

      return {
        symbol: quote.symbol,
        name: quote.longName || quote.shortName || symbol,
        currentPrice: quote.regularMarketPrice || 0,
        currency: quote.currency || 'USD',
        marketCap: quote.marketCap,
        volume: quote.regularMarketVolume,
        averageVolume: quote.averageVolume,
        peRatio: quote.trailingPE,
        eps: quote.epsTrailingTwelveMonths,
        beta: quote.beta,
        fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: quote.fiftyTwoWeekLow,
      };
    } catch (error) {
      throw new Error(`Failed to fetch quote for ${symbol}: ${(error as Error).message}`);
    }
  }

  /**
   * Fetch financial data including cash flow information
   */
  async getFinancialData(symbol: string): Promise<FinancialData> {
    try {
      // Fetch cash flow statement
      const cashFlow = await yahooFinance.quoteSummary(symbol, {
        modules: ['cashflowStatementHistory', 'financialData'],
      });

      const latestCashFlow = cashFlow?.cashflowStatementHistory?.cashflowStatements?.[0];
      const financialData = cashFlow?.financialData;

      // Calculate Free Cash Flow (Operating Cash Flow - Capital Expenditures)
      const operatingCashFlow = latestCashFlow?.totalCashFromOperatingActivities || 0;
      const capEx = Math.abs(latestCashFlow?.capitalExpenditures || 0);
      const freeCashFlow = operatingCashFlow - capEx;

      return {
        freeCashFlow,
        totalRevenue: financialData?.totalRevenue,
        totalDebt: financialData?.totalDebt,
        totalCash: financialData?.totalCash,
        operatingCashFlow,
        capitalExpenditures: capEx,
        ebitda: financialData?.ebitda,
      };
    } catch (error) {
      throw new Error(`Failed to fetch financial data for ${symbol}: ${(error as Error).message}`);
    }
  }

  /**
   * Get shares outstanding for per-share calculations
   */
  async getSharesOutstanding(symbol: string): Promise<number> {
    try {
      const quote = await yahooFinance.quote(symbol);
      return quote.sharesOutstanding || 0;
    } catch (error) {
      throw new Error(
        `Failed to fetch shares outstanding for ${symbol}: ${(error as Error).message}`
      );
    }
  }

  /**
   * Get comprehensive stock data (quote + financials)
   */
  async getComprehensiveData(symbol: string): Promise<{
    quote: StockQuote;
    financials: FinancialData;
    sharesOutstanding: number;
  }> {
    try {
      const [quote, financials, sharesOutstanding] = await Promise.all([
        this.getStockQuote(symbol),
        this.getFinancialData(symbol),
        this.getSharesOutstanding(symbol),
      ]);

      return {
        quote,
        financials,
        sharesOutstanding,
      };
    } catch (error) {
      throw new Error(
        `Failed to fetch comprehensive data for ${symbol}: ${(error as Error).message}`
      );
    }
  }

  /**
   * Search for stocks by query
   */
  async searchStocks(query: string): Promise<Array<{ symbol: string; name: string }>> {
    try {
      const results = await yahooFinance.search(query);
      return (
        results.quotes
          ?.filter((q) => q.symbol && q.longname)
          .map((q) => ({
            symbol: q.symbol!,
            name: q.longname || q.shortname || q.symbol!,
          }))
          .slice(0, 10) || []
      );
    } catch (error) {
      throw new Error(`Failed to search stocks: ${(error as Error).message}`);
    }
  }
}

export default new YahooFinanceService();
