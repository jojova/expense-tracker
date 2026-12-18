import { Injectable, Logger } from '@nestjs/common';
import { Transaction } from '../models/transaction.model';
import { v4 as uuidv4 } from 'uuid';
import { DocumentClient } from 'aws-sdk/clients/dynamodb';
import { Inject } from '@nestjs/common';

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(@Inject('DynamoDB') private readonly dynamoDB: DocumentClient) {}

  async getAllTransactions(): Promise<Transaction[]> {
    const params = {
      TableName: 'expense-tracker-multimodel-table',
      FilterExpression: 'entityType = :entityType',
      ExpressionAttributeValues: {
        ':entityType': 'transactions',
      },
    };

    try {
      const result = await this.dynamoDB.scan(params).promise();
      return result.Items as Transaction[];
    } catch (error) {
      this.logger.error('Error getting all transactions:', error);
      throw new Error('Unable to retrieve transactions');
    }
  }

  async getTransactionById(
    id: string,
    entityType: string = 'transactions',
  ): Promise<Transaction | null> {
    const params = {
      TableName: 'expense-tracker-multimodel-table',
      Key: { ID: id, entityType },
    };

    try {
      const result = await this.dynamoDB.get(params).promise();
      return result.Item as Transaction | null;
    } catch (error) {
      this.logger.error(`Error getting transaction by ID ${id}:`, error);
      throw new Error('Unable to retrieve transaction');
    }
  }

  async createTransaction(transaction: Transaction): Promise<Transaction> {
    const generatedTransaction: Transaction = {
      ...transaction,
      ID: uuidv4(),
      entityType: 'transactions',
    };

    const params = {
      TableName: 'expense-tracker-multimodel-table',
      Item: generatedTransaction,
    };

    try {
      await this.dynamoDB.put(params).promise();
      this.logger.log(
        `[createTransaction] Successfully written to DynamoDB with ID: ${generatedTransaction.ID}`,
      );
      return generatedTransaction;
    } catch (error) {
      this.logger.error('[createTransaction] DynamoDB put failed:', error);
      throw new Error('Unable to create transaction');
    }
  }

  async updateTransaction(
    id: string,
    newTransaction: Transaction,
  ): Promise<Transaction | null> {
    const params = {
      TableName: 'expense-tracker-multimodel-table',
      Item: {
        ID: id,
        entityType: 'transactions',
        ...newTransaction,
      },
    };

    try {
      await this.dynamoDB.put(params).promise();
      this.logger.log(
        `[updateTransaction] Successfully updated transaction ID: ${id}`,
      );
      return params.Item as Transaction;
    } catch (error) {
      this.logger.error(
        `[updateTransaction] DynamoDB put failed for ID ${id}:`,
        error,
      );
      throw new Error('Unable to replace transaction');
    }
  }

  async deleteTransaction(id: string): Promise<string> {
    const checkParams = {
      TableName: 'expense-tracker-multimodel-table',
      Key: { ID: id, entityType: 'transactions' },
    };

    try {
      const checkResult = await this.dynamoDB.get(checkParams).promise();
      if (!checkResult.Item) {
        this.logger.warn(
          `[deleteTransaction] Transaction not found for ID: ${id}`,
        );
        return 'Transaction not found.';
      }

      const deleteParams = {
        TableName: 'expense-tracker-multimodel-table',
        Key: { ID: id, entityType: 'transactions' },
      };

      await this.dynamoDB.delete(deleteParams).promise();
      this.logger.log(
        `[deleteTransaction] Successfully deleted transaction ID: ${id}`,
      );
      return 'Transaction deleted successfully!';
    } catch (error) {
      this.logger.error(`[deleteTransaction] Failed for ID ${id}:`, error);
      throw new Error('Unable to delete transaction');
    }
  }
}
