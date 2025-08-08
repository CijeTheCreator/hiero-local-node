const {
    AccountId,
    PrivateKey,
    Client,
    TokenBurnTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    const supplyPrivateKey = PrivateKey.fromStringECDSA("{{SUPPLY_PRIVATE_KEY}}");
    const amount = {{AMOUNT}};
    
    // Burn tokens and freeze the unsigned transaction for manual signing
    const txBurnToken = await new TokenBurnTransaction()
      .setTokenId(tokenId)
      .setAmount(amount)
      .freezeWith(client);

    // Sign with the supply private key of the token 
    const signTxBurnToken = await txBurnToken.sign(supplyPrivateKey);

    // Submit the transaction to a Hedera network    
    const txBurnTokenResponse = await signTxBurnToken.execute(client);

    // Request the receipt of the transaction
    const receiptBurnTokenTx = await txBurnTokenResponse.getReceipt(client);
          
    // Get the transaction consensus status
    const statusBurnTokenTx = receiptBurnTokenTx.status;

    // Get the Transaction ID
    const txBurnTokenId = txBurnTokenResponse.transactionId.toString();

    const result = {
      status: statusBurnTokenTx.toString(),
      transactionId: txBurnTokenId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txBurnTokenId}`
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
