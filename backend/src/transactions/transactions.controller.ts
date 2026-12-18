import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { Transaction } from '../models/transaction.model';
import { FirebaseAuthGuard } from 'src/auth/firebase-auth.guard';

@Controller('transactions')
@UseGuards(FirebaseAuthGuard)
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
    const entityType = 'transactions';
    return this.TransactionsService.getTransactionById(id, entityType);
  }

  @Post()
  async createTransaction(
    @Body() transaction: Transaction,
  ): Promise<Transaction> {
    transaction.entityType = 'transactions';
    const result =
      await this.TransactionsService.createTransaction(transaction);
    return result;
  }

  @Put(':id')
  async updateTransaction(
    @Param('id') id: string,
    @Body() transaction: Transaction,
  ): Promise<Transaction | null> {
    const result = await this.TransactionsService.updateTransaction(
      id,
      transaction,
    );
    return result;
  }

  @Delete(':id')
  async deleteTransaction(@Param('id') id: string): Promise<string> {
    return this.TransactionsService.deleteTransaction(id);
  }
}
