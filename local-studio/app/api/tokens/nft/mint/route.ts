import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenMintTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, tokenId, supplyPrivateKey, metadata } = body;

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

    if (!supplyPrivateKey) {
      return NextResponse.json(
        { error: 'supplyPrivateKey is required for minting NFTs' },
        { status: 400 }
      );
    }

    if (!metadata || metadata.length === 0) {
      return NextResponse.json(
        { error: 'metadata array is required and must not be empty' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);
    const supplyKey = PrivateKey.fromStringDer(supplyPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Convert metadata to Uint8Array format if it's strings
    const metadataArray = metadata.map((meta: string | Uint8Array) => {
      if (typeof meta === 'string') {
        return new TextEncoder().encode(meta);
      }
      return meta;
    });

    // Create the NFT mint transaction
    const txMintNft = await new TokenMintTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .setMetadata(metadataArray)
      .freezeWith(client);

    // Sign with supply key
    const signedTx = await txMintNft.sign(supplyKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();
    const serialNumbers = receipt.serials || [];

    const result = {
      status: status.toString(),
      transactionId,
      mintedCount: metadata.length,
      serialNumbers: serialNumbers.map(serial => serial.toString()),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error minting NFT:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to mint NFT' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
