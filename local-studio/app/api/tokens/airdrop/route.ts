import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenAirdropTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { senderAccountId, senderPrivateKey, tokenId, recipients, amounts, nftSerials } = body;

    if (!senderAccountId || !senderPrivateKey) {
      return NextResponse.json(
        { error: 'senderAccountId and senderPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json(
        { error: 'recipients must be a non-empty array' },
        { status: 400 }
      );
    }

    // Set up client with sender account credentials
    const senderAccount = AccountId.fromString(senderAccountId);
    const senderKey = parsePrivateKey(senderPrivateKey);
    const token = TokenId.fromString(tokenId);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(senderAccount, senderKey);

    // Create the token airdrop transaction
    let txTokenAirdrop = new TokenAirdropTransaction();

    if (amounts && Array.isArray(amounts)) {
      // Fungible token airdrop
      if (amounts.length !== recipients.length) {
        return NextResponse.json(
          { error: 'amounts array length must match recipients array length' },
          { status: 400 }
        );
      }

      recipients.forEach((recipientId: string, index: number) => {
        const amount = amounts[index];
        const recipient = AccountId.fromString(recipientId);

        txTokenAirdrop = txTokenAirdrop
          .addTokenTransfer(token, senderAccount, -amount)
          .addTokenTransfer(token, recipient, amount);
      });
    } else if (nftSerials && Array.isArray(nftSerials)) {
      // NFT airdrop
      if (nftSerials.length !== recipients.length) {
        return NextResponse.json(
          { error: 'nftSerials array length must match recipients array length' },
          { status: 400 }
        );
      }

      recipients.forEach((recipientId: string, index: number) => {
        const serial = nftSerials[index];
        const recipient = AccountId.fromString(recipientId);

        txTokenAirdrop = txTokenAirdrop
          .addNftTransfer(token, serial, senderAccount, recipient);
      });
    } else {
      return NextResponse.json(
        { error: 'Either amounts (for fungible tokens) or nftSerials (for NFTs) must be provided' },
        { status: 400 }
      );
    }

    // Freeze and sign the transaction
    const frozenTx = await txTokenAirdrop.freezeWith(client);
    const signedTx = await frozenTx.sign(senderKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      recipients,
      amounts: amounts || null,
      nftSerials: nftSerials || null,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error executing token airdrop:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to execute token airdrop' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
