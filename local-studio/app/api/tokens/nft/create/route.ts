import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  Hbar,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';
import { parsePrivateKey } from '@/app/lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const {
      accountId,
      privateKey,
      nftName,
      nftSymbol,
      maxSupply,
      adminKey,
      supplyKey,
      treasuryAccount,
      memo
    } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!nftName || !nftSymbol) {
      return NextResponse.json(
        { error: 'nftName and nftSymbol are required' },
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

    // Create the NFT collection creation transaction
    let txCreateNft = new TokenCreateTransaction()
      .setTokenName(nftName)
      .setTokenSymbol(nftSymbol)
      .setTokenType(TokenType.NonFungibleUnique)
      .setSupplyType(TokenSupplyType.Finite)
      .setTreasuryAccountId(treasuryAccountId)
      .setSupplyKey(supplyKey ? parsePrivateKey(supplyKey).publicKey : myPrivateKey.publicKey)
      .setMaxTransactionFee(new Hbar(30));

    // Set max supply if provided
    if (maxSupply && maxSupply > 0) {
      txCreateNft = txCreateNft.setMaxSupply(maxSupply);
    }

    // Add optional keys
    if (adminKey) {
      const adminPrivateKey = parsePrivateKey(adminKey);
      txCreateNft = txCreateNft.setAdminKey(adminPrivateKey.publicKey);
    }

    if (memo) {
      txCreateNft = txCreateNft.setTokenMemo(memo);
    }

    // Freeze and sign the transaction
    const frozenTx = await txCreateNft.freezeWith(client);
    const signedTx = await frozenTx.sign(myPrivateKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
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
    console.error('Error creating NFT collection:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create NFT collection' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
