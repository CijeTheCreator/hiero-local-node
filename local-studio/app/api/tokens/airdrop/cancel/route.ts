import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenCancelAirdropTransaction,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';
import { parsePrivateKey } from '../../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { senderAccountId, senderPrivateKey, pendingAirdrops } = body;

    if (!senderAccountId || !senderPrivateKey) {
      return NextResponse.json(
        { error: 'senderAccountId and senderPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!pendingAirdrops || !Array.isArray(pendingAirdrops) || pendingAirdrops.length === 0) {
      return NextResponse.json(
        { error: 'pendingAirdrops must be a non-empty array of airdrop IDs' },
        { status: 400 }
      );
    }

    // Set up client with sender account credentials
    const senderAccount = AccountId.fromString(senderAccountId);
    const senderKey = parsePrivateKey(senderPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(senderAccount, senderKey);

    // Create the token cancel airdrop transaction
    let txCancelAirdrop = new TokenCancelAirdropTransaction();

    // Add each pending airdrop to cancel
    pendingAirdrops.forEach((airdropData: { tokenId: string; serialNumber?: number; recipient: string }) => {
      if (airdropData.tokenId && airdropData.recipient) {
        if (airdropData.serialNumber !== undefined) {
          // NFT airdrop cancellation
          txCancelAirdrop = txCancelAirdrop.addPendingAirdropId(
            airdropData.tokenId,
            airdropData.serialNumber,
            senderAccountId,
            airdropData.recipient
          );
        } else {
          // Fungible token airdrop cancellation
          txCancelAirdrop = txCancelAirdrop.addPendingAirdropId(
            airdropData.tokenId,
            null,
            senderAccountId,
            airdropData.recipient
          );
        }
      }
    });

    // Sign and submit the transaction
    const txResponse = await txCancelAirdrop.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      cancelledAirdrops: pendingAirdrops.length,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error cancelling airdrop:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to cancel airdrop' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
