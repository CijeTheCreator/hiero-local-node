import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  AccountAllowanceDeleteTransaction,
  NftId,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { ownerAccountId, privateKey, tokenId, serialNumber, deleteType = 'nft' } = body;

    if (!ownerAccountId || !privateKey) {
      return NextResponse.json(
        { error: 'ownerAccountId and privateKey are required' },
        { status: 400 }
      );
    }

    // Set up client with owner account credentials
    const myAccountId = AccountId.fromString(ownerAccountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    let txDeleteAllowance: AccountAllowanceDeleteTransaction;

    if (deleteType === 'nft') {
      if (!tokenId || serialNumber === undefined) {
        return NextResponse.json(
          { error: 'tokenId and serialNumber are required for NFT allowance deletion' },
          { status: 400 }
        );
      }

      const nftId = new NftId(TokenId.fromString(tokenId), serialNumber);
      txDeleteAllowance = await new AccountAllowanceDeleteTransaction()
        .deleteAllTokenNftAllowances(nftId, myAccountId)
        .freezeWith(client);
    } else if (deleteType === 'hbar') {
      // Delete all HBAR allowances for this account
      txDeleteAllowance = await new AccountAllowanceDeleteTransaction()
        .deleteAllHbarAllowances(myAccountId)
        .freezeWith(client);
    } else if (deleteType === 'token') {
      if (!tokenId) {
        return NextResponse.json(
          { error: 'tokenId is required for token allowance deletion' },
          { status: 400 }
        );
      }

      txDeleteAllowance = await new AccountAllowanceDeleteTransaction()
        .deleteAllTokenAllowances(TokenId.fromString(tokenId), myAccountId)
        .freezeWith(client);
    } else {
      return NextResponse.json(
        { error: 'deleteType must be "hbar", "token", or "nft"' },
        { status: 400 }
      );
    }

    // Sign the transaction with the owner account key
    const signTxDeleteAllowance = await txDeleteAllowance.sign(myPrivateKey);

    // Submit to a Hedera network
    const txResponseDeleteAllowance = await signTxDeleteAllowance.execute(client);
    const receiptTxDeleteAllowance = await txResponseDeleteAllowance.getReceipt(client);

    const statusDeleteAllowanceTx = receiptTxDeleteAllowance.status;
    const txIdDeleteAllowance = txResponseDeleteAllowance.transactionId.toString();

    const result = {
      status: statusDeleteAllowanceTx.toString(),
      transactionId: txIdDeleteAllowance,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error deleting allowance:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete allowance' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
