const {
    AccountId,
    PrivateKey,
    Client,
    TokenUpdateTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    const adminPrivateKey = PrivateKey.fromStringECDSA("{{ADMIN_PRIVATE_KEY}}");
    const newTokenName = "{{NEW_TOKEN_NAME}}";
    
    // Create the transaction and freeze for manual signing
    const txTokenUpdate = await new TokenUpdateTransaction()
      .setTokenId(tokenId)
      .setTokenName(newTokenName)
      .freezeWith(client);

    // Sign the transaction with the admin key
    const signTxTokenUpdate = await txTokenUpdate.sign(adminPrivateKey);

    // Submit the signed transaction to a Hedera network
    const txTokenUpdateResponse = await signTxTokenUpdate.execute(client);

    // Request the receipt of the transaction
    const receiptTokenUpdateTx = await txTokenUpdateResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusTxTokenUpdate = receiptTokenUpdateTx.status.toString();

    // Get the Transaction ID
    const txTokenUpdateId = txTokenUpdateResponse.transactionId.toString();

    const result = {
      status: statusTxTokenUpdate,
      transactionId: txTokenUpdateId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTokenUpdateId}`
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
