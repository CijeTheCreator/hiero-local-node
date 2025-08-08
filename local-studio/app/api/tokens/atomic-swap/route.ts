import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TransferTransaction,
  TokenId,
  Hbar,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const {
      party1AccountId,
      party1PrivateKey,
      party2AccountId,
      party2PrivateKey,
      party1Offers,
      party2Offers,
      operatorAccountId,
      operatorPrivateKey
    } = body;

    // Validation
    if (!party1AccountId || !party1PrivateKey || !party2AccountId || !party2PrivateKey) {
      return NextResponse.json(
        { error: 'Both party account IDs and private keys are required' },
        { status: 400 }
      );
    }

    if (!party1Offers || !party2Offers) {
      return NextResponse.json(
        { error: 'Both party offers are required (party1Offers, party2Offers)' },
        { status: 400 }
      );
    }

    if (!operatorAccountId || !operatorPrivateKey) {
      return NextResponse.json(
        { error: 'Operator account credentials are required for transaction execution' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = parsePrivateKey(operatorPrivateKey);
    const party1Account = AccountId.fromString(party1AccountId);
    const party1Key = parsePrivateKey(party1PrivateKey);
    const party2Account = AccountId.fromString(party2AccountId);
    const party2Key = parsePrivateKey(party2PrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create atomic swap transaction
    let txSwap = new TransferTransaction();

    // Process party 1 offers (what party 1 is giving up)
    if (Array.isArray(party1Offers)) {
      party1Offers.forEach((offer: { type: string; tokenId?: string; amount: number; serialNumber?: number }) => {
        if (offer.type === 'HBAR') {
          txSwap = txSwap
            .addHbarTransfer(party1Account, new Hbar(-offer.amount))
            .addHbarTransfer(party2Account, new Hbar(offer.amount));
        } else if (offer.type === 'TOKEN' && offer.tokenId) {
          const tokenId = TokenId.fromString(offer.tokenId);
          txSwap = txSwap
            .addTokenTransfer(tokenId, party1Account, -offer.amount)
            .addTokenTransfer(tokenId, party2Account, offer.amount);
        } else if (offer.type === 'NFT' && offer.tokenId && offer.serialNumber !== undefined) {
          const tokenId = TokenId.fromString(offer.tokenId);
          txSwap = txSwap
            .addNftTransfer(tokenId, offer.serialNumber, party1Account, party2Account);
        }
      });
    }

    // Process party 2 offers (what party 2 is giving up)
    if (Array.isArray(party2Offers)) {
      party2Offers.forEach((offer: { type: string; tokenId?: string; amount: number; serialNumber?: number }) => {
        if (offer.type === 'HBAR') {
          txSwap = txSwap
            .addHbarTransfer(party2Account, new Hbar(-offer.amount))
            .addHbarTransfer(party1Account, new Hbar(offer.amount));
        } else if (offer.type === 'TOKEN' && offer.tokenId) {
          const tokenId = TokenId.fromString(offer.tokenId);
          txSwap = txSwap
            .addTokenTransfer(tokenId, party2Account, -offer.amount)
            .addTokenTransfer(tokenId, party1Account, offer.amount);
        } else if (offer.type === 'NFT' && offer.tokenId && offer.serialNumber !== undefined) {
          const tokenId = TokenId.fromString(offer.tokenId);
          txSwap = txSwap
            .addNftTransfer(tokenId, offer.serialNumber, party2Account, party1Account);
        }
      });
    }

    // Freeze the transaction for signing
    const frozenTx = await txSwap.freezeWith(client);

    // Sign with both parties' keys
    const party1SignedTx = await frozenTx.sign(party1Key);
    const party2SignedTx = await party1SignedTx.sign(party2Key);

    // Execute the atomic swap
    const txResponse = await party2SignedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      party1: party1AccountId,
      party2: party2AccountId,
      party1Offers,
      party2Offers,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error executing atomic swap:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to execute atomic swap' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
