import { Module } from '@nestjs/common';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import AWS from '../aws.config'; // Import AWS configuration

@Module({
  controllers: [TransactionsController],
  providers: [
    TransactionsService,
    {
      provide: 'DynamoDB', // Provide DynamoDB instance
      useValue: new AWS.DynamoDB.DocumentClient(),
    },
  ],
})
export class TransactionsModule {}
