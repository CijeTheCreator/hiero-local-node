const {
    AccountId,
    PrivateKey,
    Client,
    TokenMintTransaction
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
    
    // Mint tokens and freeze the unsigned transaction for manual signing
    const txTokenMint = await new TokenMintTransaction()
      .setTokenId(tokenId)
      .setAmount(amount)
      .freezeWith(client);

    // Sign with the supply private key of the token 
    const signTxTokenMint = await txTokenMint.sign(supplyPrivateKey);

    // Submit the transaction to a Hedera network    
    const txTokenMintResponse = await signTxTokenMint.execute(client);

    // Request the receipt of the transaction
    const receiptTokenMintTx = await txTokenMintResponse.getReceipt(client);
          
    // Get the transaction consensus status
    const statusTokenMintTx = receiptTokenMintTx.status;

    // Get the Transaction ID
    const txTokenMintId = txTokenMintResponse.transactionId.toString();

    const result = {
      status: statusTokenMintTx.toString(),
      transactionId: txTokenMintId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTokenMintId}`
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
