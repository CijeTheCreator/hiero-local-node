import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  AccountAllowanceApproveTransaction,
  Hbar,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { ownerAccountId, spenderAccountId, amount, privateKey } = body;

    if (!ownerAccountId || !privateKey) {
      return NextResponse.json(
        { error: 'ownerAccountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!spenderAccountId) {
      return NextResponse.json(
        { error: 'spenderAccountId is required' },
        { status: 400 }
      );
    }

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'amount must be a positive number' },
        { status: 400 }
      );
    }

    // Set up client with owner account credentials
    const myAccountId = AccountId.fromString(ownerAccountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(privateKey);
    const spenderAccount = AccountId.fromString(spenderAccountId);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the transaction
    const txApproveAllowance = await new AccountAllowanceApproveTransaction()
      .approveHbarAllowance(myAccountId, spenderAccount, Hbar.from(amount))
      .freezeWith(client);

    // Sign the transaction with the owner account key
    const signTxApproveAllowance = await txApproveAllowance.sign(myPrivateKey);

    // Submit to a Hedera network
    const txResponseApproveAllowance = await signTxApproveAllowance.execute(client);
    const receiptApproveAllowanceTx = await txResponseApproveAllowance.getReceipt(client);

    const statusApproveAllowanceTx = receiptApproveAllowanceTx.status;
    const txIdApproveAllowance = txResponseApproveAllowance.transactionId.toString();

    const result = {
      status: statusApproveAllowanceTx.toString(),
      transactionId: txIdApproveAllowance,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error approving allowance:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to approve allowance' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
