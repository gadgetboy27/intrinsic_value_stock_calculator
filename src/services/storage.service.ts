import fs from 'fs/promises';
import path from 'path';
import { config } from '../config/environment';
import { SavedCalculation } from '../models/stock.model';

export class StorageService {
  private dataFile: string;

  constructor() {
    this.dataFile = path.join(config.dataDir, 'calculations.json');
    this.ensureDataDirectory();
  }

  /**
   * Ensure data directory exists
   */
  private async ensureDataDirectory(): Promise<void> {
    try {
      await fs.mkdir(config.dataDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create data directory:', error);
    }
  }

  /**
   * Read all calculations from storage
   */
  async getAllCalculations(): Promise<SavedCalculation[]> {
    try {
      const data = await fs.readFile(this.dataFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Save a new calculation
   */
  async saveCalculation(calculation: Omit<SavedCalculation, 'id' | 'createdAt' | 'updatedAt'>): Promise<SavedCalculation> {
    const calculations = await this.getAllCalculations();

    const newCalculation: SavedCalculation = {
      ...calculation,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    calculations.push(newCalculation);
    await this.writeCalculations(calculations);

    return newCalculation;
  }

  /**
   * Get calculation by ID
   */
  async getCalculationById(id: string): Promise<SavedCalculation | null> {
    const calculations = await this.getAllCalculations();
    return calculations.find(c => c.id === id) || null;
  }

  /**
   * Get calculations by symbol
   */
  async getCalculationsBySymbol(symbol: string): Promise<SavedCalculation[]> {
    const calculations = await this.getAllCalculations();
    return calculations.filter(c => c.symbol.toLowerCase() === symbol.toLowerCase());
  }

  /**
   * Update a calculation
   */
  async updateCalculation(id: string, updates: Partial<Omit<SavedCalculation, 'id' | 'createdAt'>>): Promise<SavedCalculation | null> {
    const calculations = await this.getAllCalculations();
    const index = calculations.findIndex(c => c.id === id);

    if (index === -1) {
      return null;
    }

    calculations[index] = {
      ...calculations[index],
      ...updates,
      updatedAt: new Date(),
    };

    await this.writeCalculations(calculations);
    return calculations[index];
  }

  /**
   * Delete a calculation
   */
  async deleteCalculation(id: string): Promise<boolean> {
    const calculations = await this.getAllCalculations();
    const filteredCalculations = calculations.filter(c => c.id !== id);

    if (filteredCalculations.length === calculations.length) {
      return false;
    }

    await this.writeCalculations(filteredCalculations);
    return true;
  }

  /**
   * Write calculations to file
   */
  private async writeCalculations(calculations: SavedCalculation[]): Promise<void> {
    await fs.writeFile(this.dataFile, JSON.stringify(calculations, null, 2), 'utf-8');
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default new StorageService();
