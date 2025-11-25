import { Router, Request, Response } from 'express';
import yahooFinanceService from '../services/yahooFinance.service';
import valuationService from '../services/valuation.service';
import { asyncHandler, AppError } from '../utils/errorHandler';
import { ApiResponse } from '../models/api.model';

const router = Router();

/**
 * GET /api/stocks/quote/:symbol
 * Get real-time stock quote
 */
router.get(
  '/quote/:symbol',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    const quote = await yahooFinanceService.getStockQuote(symbol.toUpperCase());

    const response: ApiResponse<typeof quote> = {
      success: true,
      data: quote,
    };

    res.json(response);
  })
);

/**
 * GET /api/stocks/financials/:symbol
 * Get financial data for a stock
 */
router.get(
  '/financials/:symbol',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    const financials = await yahooFinanceService.getFinancialData(symbol.toUpperCase());

    const response: ApiResponse<typeof financials> = {
      success: true,
      data: financials,
    };

    res.json(response);
  })
);

/**
 * GET /api/stocks/comprehensive/:symbol
 * Get comprehensive stock data (quote + financials)
 */
router.get(
  '/comprehensive/:symbol',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    const data = await yahooFinanceService.getComprehensiveData(symbol.toUpperCase());

    const response: ApiResponse<typeof data> = {
      success: true,
      data,
    };

    res.json(response);
  })
);

/**
 * GET /api/stocks/search
 * Search for stocks
 */
router.get(
  '/search',
  asyncHandler(async (req: Request, res: Response) => {
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      throw new AppError(400, 'Search query is required');
    }

    const results = await yahooFinanceService.searchStocks(q);

    const response: ApiResponse<typeof results> = {
      success: true,
      data: results,
    };

    res.json(response);
  })
);

export default router;
