import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenUpdateTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const {
      accountId,
      privateKey,
      tokenId,
      adminPrivateKey,
      newTokenName,
      newTokenSymbol,
      newTreasuryAccount,
      newAdminKey,
      newSupplyKey,
      newFreezeKey,
      newWipeKey,
      newKycKey,
      newAutoRenewAccount,
      newAutoRenewPeriod,
      newMemo
    } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!adminPrivateKey) {
      return NextResponse.json(
        { error: 'adminPrivateKey is required for token updates' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);
    const adminKey = PrivateKey.fromStringDer(adminPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the token update transaction
    let txUpdateToken = new TokenUpdateTransaction()
      .setTokenId(TokenId.fromString(tokenId));

    // Add optional updates
    if (newTokenName !== undefined) {
      txUpdateToken = txUpdateToken.setTokenName(newTokenName);
    }

    if (newTokenSymbol !== undefined) {
      txUpdateToken = txUpdateToken.setTokenSymbol(newTokenSymbol);
    }

    if (newTreasuryAccount) {
      txUpdateToken = txUpdateToken.setTreasuryAccountId(AccountId.fromString(newTreasuryAccount));
    }

    if (newAdminKey) {
      const newAdminPrivateKey = parsePrivateKey(newAdminKey);
      txUpdateToken = txUpdateToken.setAdminKey(newAdminPrivateKey.publicKey);
    }

    if (newSupplyKey) {
      const newSupplyPrivateKey = parsePrivateKey(newSupplyKey);
      txUpdateToken = txUpdateToken.setSupplyKey(newSupplyPrivateKey.publicKey);
    }

    if (newFreezeKey) {
      const newFreezePrivateKey = parsePrivateKey(newFreezeKey);
      txUpdateToken = txUpdateToken.setFreezeKey(newFreezePrivateKey.publicKey);
    }

    if (newWipeKey) {
      const newWipePrivateKey = parsePrivateKey(newWipeKey);
      txUpdateToken = txUpdateToken.setWipeKey(newWipePrivateKey.publicKey);
    }

    if (newKycKey) {
      const newKycPrivateKey = parsePrivateKey(newKycKey);
      txUpdateToken = txUpdateToken.setKycKey(newKycPrivateKey.publicKey);
    }

    if (newAutoRenewAccount) {
      txUpdateToken = txUpdateToken.setAutoRenewAccountId(AccountId.fromString(newAutoRenewAccount));
    }

    if (newAutoRenewPeriod) {
      txUpdateToken = txUpdateToken.setAutoRenewPeriod(newAutoRenewPeriod);
    }

    if (newMemo !== undefined) {
      txUpdateToken = txUpdateToken.setTokenMemo(newMemo);
    }

    // Freeze the transaction and sign with admin key
    const frozenTx = await txUpdateToken.freezeWith(client);
    const signedTx = await frozenTx.sign(adminKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error updating token:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update token' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
