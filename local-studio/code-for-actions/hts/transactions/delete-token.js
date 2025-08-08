const {
    AccountId,
    PrivateKey,
    Client,
    TokenDeleteTransaction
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
    
    // Create the transaction and freeze the unsigned transaction for manual signing
    const txDeleteToken = await new TokenDeleteTransaction()
      .setTokenId(tokenId)
      .freezeWith(client);

    // Sign with the admin private key of the token 
    const signTxDeleteToken = await txDeleteToken.sign(adminPrivateKey);

    // Submit the transaction to a Hedera network    
    const txDeleteTokenResponse = await signTxDeleteToken.execute(client);

    // Request the receipt of the transaction
    const receiptDeleteTokenTx = await txDeleteTokenResponse.getReceipt(client);
          
    // Get the transaction consensus status
    const statusDeleteTokenTx = receiptDeleteTokenTx.status;

    // Get the Transaction ID
    const txDeleteTokenId = txDeleteTokenResponse.transactionId.toString();

    const result = {
      status: statusDeleteTokenTx.toString(),
      transactionId: txDeleteTokenId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txDeleteTokenId}`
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
