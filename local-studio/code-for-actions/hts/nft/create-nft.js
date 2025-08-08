const {
    AccountId,
    PrivateKey,
    Client,
    TokenCreateTransaction,
    TokenType
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const nftName = "{{NFT_NAME}}";
    const nftSymbol = "{{NFT_SYMBOL}}";
    
    // Create the transaction and freeze for manual signing
    const txTokenCreate = await new TokenCreateTransaction()
      .setTokenName(nftName)
      .setTokenSymbol(nftSymbol)
      .setTokenType(TokenType.NonFungibleUnique)
      .setTreasuryAccountId(MY_ACCOUNT_ID)
      .setSupplyKey(MY_PRIVATE_KEY)
      .freezeWith(client);

    // Sign the transaction with the token treasury account private key
    const signTxTokenCreate = await txTokenCreate.sign(MY_PRIVATE_KEY);

    // Sign the transaction with the client operator private key and submit to a Hedera network
    const txTokenCreateResponse = await signTxTokenCreate.execute(client);

    // Get the receipt of the transaction
    const receiptTokenCreateTx = await txTokenCreateResponse.getReceipt(client);

    // Get the token ID from the receipt
    const tokenId = receiptTokenCreateTx.tokenId;

    // Get the transaction consensus status
    const statusTokenCreateTx = receiptTokenCreateTx.status;

    // Get the Transaction ID
    const txTokenCreateId = txTokenCreateResponse.transactionId.toString();

    const result = {
      status: statusTokenCreateTx.toString(),
      transactionId: txTokenCreateId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTokenCreateId}`,
      tokenId: tokenId.toString()
    };
    
    console.log(result);
    return result;
    
  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    if (client) client.close();
  }
}

main();
