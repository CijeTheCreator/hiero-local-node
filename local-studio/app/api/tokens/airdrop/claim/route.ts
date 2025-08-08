import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenClaimAirdropTransaction,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { claimantAccountId, claimantPrivateKey, pendingAirdrops } = body;

    if (!claimantAccountId || !claimantPrivateKey) {
      return NextResponse.json(
        { error: 'claimantAccountId and claimantPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!pendingAirdrops || !Array.isArray(pendingAirdrops) || pendingAirdrops.length === 0) {
      return NextResponse.json(
        { error: 'pendingAirdrops must be a non-empty array of airdrop IDs' },
        { status: 400 }
      );
    }

    // Set up client with claimant account credentials
    const claimantAccount = AccountId.fromString(claimantAccountId);
    const claimantKey = parsePrivateKey(claimantPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(claimantAccount, claimantKey);

    // Create the token claim airdrop transaction
    let txClaimAirdrop = new TokenClaimAirdropTransaction();

    // Add each pending airdrop to claim
    pendingAirdrops.forEach((airdropData: { tokenId: string; serialNumber?: number; sender: string }) => {
      if (airdropData.tokenId && airdropData.sender) {
        if (airdropData.serialNumber !== undefined) {
          // NFT airdrop claim
          txClaimAirdrop = txClaimAirdrop.addPendingAirdropId(
            airdropData.tokenId,
            airdropData.serialNumber,
            airdropData.sender,
            claimantAccountId
          );
        } else {
          // Fungible token airdrop claim  
          txClaimAirdrop = txClaimAirdrop.addPendingAirdropId(
            airdropData.tokenId,
            null,
            airdropData.sender,
            claimantAccountId
          );
        }
      }
    });

    // Sign and submit the transaction
    const txResponse = await txClaimAirdrop.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      claimedAirdrops: pendingAirdrops.length,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error claiming airdrop:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to claim airdrop' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
