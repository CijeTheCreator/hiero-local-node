import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenInfoQuery,
  TokenId,
  Client,
  PrivateKey,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';
import { parsePrivateKey } from '../../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { tokenId, accountId, privateKey } = body;

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'privateKey account credentials (accountId, privateKey) are required' },
        { status: 400 }
      );
    }

    // Set up client with privateKey account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the token info query
    const tokenInfoQuery = new TokenInfoQuery()
      .setTokenId(TokenId.fromString(tokenId));

    // Submit the query to a Hedera network
    const tokenInfoQueryResponse = await tokenInfoQuery.execute(client);

    const result = {
      tokenId: tokenInfoQueryResponse.tokenId.toString(),
      name: tokenInfoQueryResponse.name,
      symbol: tokenInfoQueryResponse.symbol,
      decimals: tokenInfoQueryResponse.decimals,
      totalSupply: tokenInfoQueryResponse.totalSupply.toString(),
      treasuryAccountId: tokenInfoQueryResponse.treasuryAccountId?.toString(),
      adminKey: tokenInfoQueryResponse.adminKey?.toString() || null,
      kycKey: tokenInfoQueryResponse.kycKey?.toString() || null,
      freezeKey: tokenInfoQueryResponse.freezeKey?.toString() || null,
      wipeKey: tokenInfoQueryResponse.wipeKey?.toString() || null,
      supplyKey: tokenInfoQueryResponse.supplyKey?.toString() || null,
      defaultFreezeStatus: tokenInfoQueryResponse.defaultFreezeStatus,
      defaultKycStatus: tokenInfoQueryResponse.defaultKycStatus,
      isDeleted: tokenInfoQueryResponse.isDeleted,
      autoRenewAccountId: tokenInfoQueryResponse.autoRenewAccountId?.toString() || null,
      autoRenewPeriod: tokenInfoQueryResponse.autoRenewPeriod?.toString(),
      expirationTime: tokenInfoQueryResponse.expirationTime?.toString(),
      tokenMemo: tokenInfoQueryResponse.tokenMemo || '',
      tokenType: tokenInfoQueryResponse.tokenType.toString(),
      supplyType: tokenInfoQueryResponse.supplyType.toString(),
      maxSupply: tokenInfoQueryResponse.maxSupply?.toString() || null,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error querying token info via gRPC:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to query token info' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
