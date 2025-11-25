import { Router, Request, Response } from 'express';
import valuationService from '../services/valuation.service';
import storageService from '../services/storage.service';
import { asyncHandler, AppError } from '../utils/errorHandler';
import { ApiResponse } from '../models/api.model';
import { DCFInputs } from '../models/stock.model';

const router = Router();

/**
 * POST /api/valuation/dcf
 * Calculate DCF valuation with custom inputs
 */
router.post(
  '/dcf',
  asyncHandler(async (req: Request, res: Response) => {
    const inputs: DCFInputs = req.body;

    if (!inputs.symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    if (inputs.freeCashFlow === undefined || inputs.freeCashFlow === null) {
      throw new AppError(400, 'Free cash flow is required');
    }

    const result = await valuationService.calculateDCFWithMarketData(inputs.symbol, inputs);

    const response: ApiResponse<typeof result> = {
      success: true,
      data: result,
    };

    res.json(response);
  })
);

/**
 * GET /api/valuation/dcf/:symbol
 * Calculate DCF valuation with automatic data fetching
 */
router.get(
  '/dcf/:symbol',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol } = req.params;
    const { growthRate, discountRate, terminalGrowthRate, projectionYears } = req.query;

    if (!symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    const customInputs: Partial<DCFInputs> = {};
    if (growthRate) customInputs.growthRate = parseFloat(growthRate as string);
    if (discountRate) customInputs.discountRate = parseFloat(discountRate as string);
    if (terminalGrowthRate)
      customInputs.terminalGrowthRate = parseFloat(terminalGrowthRate as string);
    if (projectionYears) customInputs.projectionYears = parseInt(projectionYears as string, 10);

    const result = await valuationService.calculateDCFWithMarketData(
      symbol.toUpperCase(),
      customInputs
    );

    const response: ApiResponse<typeof result> = {
      success: true,
      data: result,
    };

    res.json(response);
  })
);

/**
 * GET /api/valuation/pe/:symbol
 * Analyze P/E ratio
 */
router.get(
  '/pe/:symbol',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol } = req.params;
    const { industryPE } = req.query;

    if (!symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    const industryPEValue = industryPE ? parseFloat(industryPE as string) : undefined;
    const result = await valuationService.analyzePERatio(symbol.toUpperCase(), industryPEValue);

    const response: ApiResponse<typeof result> = {
      success: true,
      data: result,
    };

    res.json(response);
  })
);

/**
 * GET /api/valuation/summary/:symbol
 * Get comprehensive valuation summary
 */
router.get(
  '/summary/:symbol',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw new AppError(400, 'Stock symbol is required');
    }

    const result = await valuationService.getValuationSummary(symbol.toUpperCase());

    const response: ApiResponse<typeof result> = {
      success: true,
      data: result,
    };

    res.json(response);
  })
);

/**
 * POST /api/valuation/save
 * Save a calculation
 */
router.post(
  '/save',
  asyncHandler(async (req: Request, res: Response) => {
    const { symbol, name, calculation, notes } = req.body;

    if (!symbol || !calculation) {
      throw new AppError(400, 'Symbol and calculation are required');
    }

    const saved = await storageService.saveCalculation({
      symbol,
      name,
      calculation,
      notes,
    });

    const response: ApiResponse<typeof saved> = {
      success: true,
      data: saved,
      message: 'Calculation saved successfully',
    };

    res.json(response);
  })
);

/**
 * GET /api/valuation/saved
 * Get all saved calculations
 */
router.get(
  '/saved',
  asyncHandler(async (req: Request, res: Response) => {
    const calculations = await storageService.getAllCalculations();

    const response: ApiResponse<typeof calculations> = {
      success: true,
      data: calculations,
    };

    res.json(response);
  })
);

/**
 * GET /api/valuation/saved/:id
 * Get saved calculation by ID
 */
router.get(
  '/saved/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const calculation = await storageService.getCalculationById(id);

    if (!calculation) {
      throw new AppError(404, 'Calculation not found');
    }

    const response: ApiResponse<typeof calculation> = {
      success: true,
      data: calculation,
    };

    res.json(response);
  })
);

/**
 * DELETE /api/valuation/saved/:id
 * Delete a saved calculation
 */
router.delete(
  '/saved/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const deleted = await storageService.deleteCalculation(id);

    if (!deleted) {
      throw new AppError(404, 'Calculation not found');
    }

    const response: ApiResponse<null> = {
      success: true,
      message: 'Calculation deleted successfully',
    };

    res.json(response);
  })
);

export default router;
