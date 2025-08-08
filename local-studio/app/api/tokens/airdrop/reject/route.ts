import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenRejectTransaction,
  TokenId,
  NftId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { rejectingAccountId, rejectingPrivateKey, tokenIds, nftIds } = body;

    if (!rejectingAccountId || !rejectingPrivateKey) {
      return NextResponse.json(
        { error: 'rejectingAccountId and rejectingPrivateKey are required' },
        { status: 400 }
      );
    }

    if ((!tokenIds || tokenIds.length === 0) && (!nftIds || nftIds.length === 0)) {
      return NextResponse.json(
        { error: 'Either tokenIds or nftIds must be provided' },
        { status: 400 }
      );
    }

    // Set up client with rejecting account credentials
    const rejectingAccount = AccountId.fromString(rejectingAccountId);
    const rejectingKey = parsePrivateKey(rejectingPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(rejectingAccount, rejectingKey);

    // Create the token reject transaction
    let txRejectToken = new TokenRejectTransaction()
      .setOwner(rejectingAccount);

    // Add fungible tokens to reject
    if (tokenIds && Array.isArray(tokenIds)) {
      tokenIds.forEach((tokenIdStr: string) => {
        const tokenId = TokenId.fromString(tokenIdStr);
        txRejectToken = txRejectToken.addTokenId(tokenId);
      });
    }

    // Add NFTs to reject
    if (nftIds && Array.isArray(nftIds)) {
      nftIds.forEach((nftData: { tokenId: string; serialNumber: number }) => {
        if (nftData.tokenId && nftData.serialNumber !== undefined) {
          const nftId = new NftId(TokenId.fromString(nftData.tokenId), nftData.serialNumber);
          txRejectToken = txRejectToken.addNftId(nftId);
        }
      });
    }

    // Sign and submit the transaction
    const txResponse = await txRejectToken.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      rejectedTokens: tokenIds || [],
      rejectedNfts: nftIds || [],
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error rejecting tokens:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to reject tokens' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
