import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { Transaction } from '../models/transaction.model';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly TransactionsService: TransactionsService) {}

  @Get()
  async getAllTransactions(): Promise<Transaction[]> {
    return this.TransactionsService.getAllTransactions();
  }

  @Get(':id')
  async getTransactionById(
    @Param('id') id: string,
  ): Promise<Transaction | null> {
    const entityType = 'transactions'; // Set the default entityType here
    return this.TransactionsService.getTransactionById(id, entityType);
  }

  @Post()
  async createTransaction(
    @Body() transaction: Transaction,
  ): Promise<Transaction> {
    // Ensure that the entityType is set to 'transactions'
    transaction.entityType = 'transactions';
    return this.TransactionsService.createTransaction(transaction);
  }

  @Put(':id')
  async updateTransaction(
    @Param('id') id: string,
    @Body() transaction: Transaction,
  ): Promise<Transaction | null> {
    return this.TransactionsService.updateTransaction(id, transaction);
  }

  @Delete(':id')
  async deleteTransaction(@Param('id') id: string): Promise<string> {
    const result = await this.TransactionsService.deleteTransaction(id);
    return result; // Return the success message or "Transaction not found."
  }
}
