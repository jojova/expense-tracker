import { Injectable } from '@nestjs/common';
import { Transaction } from '../models/transaction.model';
import { v4 as uuidv4 } from 'uuid';
import { DocumentClient } from 'aws-sdk/clients/dynamodb'; // Import DynamoDB DocumentClient
import { Inject } from '@nestjs/common';

@Injectable()
export class TransactionsService {
  constructor(@Inject('DynamoDB') private readonly dynamoDB: DocumentClient) {}

  async getAllTransactions(): Promise<Transaction[]> {
    const params = {
      TableName: 'expense-tracker-multimodel-table', // Replace with your actual table name
      FilterExpression: 'entityType = :entityType',
      ExpressionAttributeValues: {
        ':entityType': 'transactions',
      },
    };

    try {
      const result = await this.dynamoDB.scan(params).promise();
      return result.Items as Transaction[];
    } catch (error) {
      console.error('Error getting all transactions:', error);
      throw new Error('Unable to retrieve transactions');
    }
  }

  async getTransactionById(
    id: string,
    entityType: string = 'transactions',
  ): Promise<Transaction | null> {
    const params = {
      TableName: 'expense-tracker-multimodel-table', // Replace with your actual table name
      Key: {
        ID: id,
        entityType: entityType, // Set entityType to the provided or default value
      },
    };

    try {
      const result = await this.dynamoDB.get(params).promise();
      return result.Item as Transaction | null;
    } catch (error) {
      console.error('Error getting transaction by ID:', error);
      throw new Error('Unable to retrieve transaction');
    }
  }

  async createTransaction(transaction: Transaction): Promise<Transaction> {
    const generatedTransaction: Transaction = {
      ...transaction,
      ID: uuidv4(), // Generate ID using uuidv4()
    };

    // Set the entityType property to 'transactions'
    generatedTransaction.entityType = 'transactions';

    const params = {
      TableName: 'expense-tracker-multimodel-table', // Replace with your actual table name
      Item: generatedTransaction,
    };

    try {
      await this.dynamoDB.put(params).promise();
      return generatedTransaction;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw new Error('Unable to create transaction');
    }
  }

  async updateTransaction(
    id: string,
    newTransaction: Transaction,
  ): Promise<Transaction | null> {
    const params = {
      TableName: 'expense-tracker-multimodel-table', // Replace with your actual table name
      Item: {
        transactionID: id,
        ...newTransaction, // This will entirely replace the existing item with the new object
      },
    };

    try {
      await this.dynamoDB.put(params).promise();
      return newTransaction; // Return the new object
    } catch (error) {
      console.error('Error replacing transaction:', error);
      throw new Error('Unable to replace transaction');
    }
  }

  async deleteTransaction(id: string): Promise<string> {
    const checkParams = {
      TableName: 'expense-tracker-multimodel-table', // Replace with your actual table name
      Key: {
        ID: id,
        entityType: 'transactions', // Specify the entityType as 'transactions'
      },
    };

    try {
      const checkResult = await this.dynamoDB.get(checkParams).promise();

      if (!checkResult.Item) {
        // The transaction does not exist
        return 'Transaction not found.';
      }

      const deleteParams = {
        TableName: 'expense-tracker-multimodel-table', // Replace with your actual table name
        Key: {
          ID: id,
          entityType: 'transactions', // Specify the entityType as 'transactions'
        },
      };

      await this.dynamoDB.delete(deleteParams).promise();

      // Transaction was deleted successfully
      return 'Transaction deleted successfully!';
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw new Error('Unable to delete transaction');
    }
  }
}
