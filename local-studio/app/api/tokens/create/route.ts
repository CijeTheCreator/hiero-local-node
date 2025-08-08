import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  Hbar,
  Client,
  PrivateKey,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const {
      accountId,
      privateKey,
      tokenName,
      tokenSymbol,
      initialSupply,
      decimals = 0,
      adminKey,
      supplyKey,
      freezeKey,
      wipeKey,
      kycKey,
      treasuryAccount
    } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenName || !tokenSymbol) {
      return NextResponse.json(
        { error: 'tokenName and tokenSymbol are required' },
        { status: 400 }
      );
    }

    if (initialSupply === undefined || initialSupply < 0) {
      return NextResponse.json(
        { error: 'initialSupply must be provided and non-negative' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);
    const treasuryAccountId = treasuryAccount ? AccountId.fromString(treasuryAccount) : myAccountId;

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the token creation transaction
    let txCreateToken = new TokenCreateTransaction()
      .setTokenName(tokenName)
      .setTokenSymbol(tokenSymbol)
      .setTokenType(TokenType.FungibleCommon)
      .setSupplyType(TokenSupplyType.Infinite)
      .setInitialSupply(initialSupply)
      .setDecimals(decimals)
      .setTreasuryAccountId(treasuryAccountId);

    // Add optional keys
    if (adminKey) {
      const adminPrivateKey = parsePrivateKey(adminKey);
      txCreateToken = txCreateToken.setAdminKey(adminPrivateKey.publicKey);
    }

    if (supplyKey) {
      const supplyPrivateKey = parsePrivateKey(supplyKey);
      txCreateToken = txCreateToken.setSupplyKey(supplyPrivateKey.publicKey);
    }

    if (freezeKey) {
      const freezePrivateKey = parsePrivateKey(freezeKey);
      txCreateToken = txCreateToken.setFreezeKey(freezePrivateKey.publicKey);
    }

    if (wipeKey) {
      const wipePrivateKey = parsePrivateKey(wipeKey);
      txCreateToken = txCreateToken.setWipeKey(wipePrivateKey.publicKey);
    }

    if (kycKey) {
      const kycPrivateKey = parsePrivateKey(kycKey);
      txCreateToken = txCreateToken.setKycKey(kycPrivateKey.publicKey);
    }

    // Set max transaction fee
    txCreateToken = txCreateToken.setMaxTransactionFee(new Hbar(30));

    // Submit the transaction to a Hedera network
    const txResponse = await txCreateToken.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const tokenId = receipt.tokenId;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      tokenId: tokenId?.toString(),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error creating token:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create token' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
