const {
    AccountId,
    PrivateKey,
    Client,
    TokenAirdropTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    const receiverAccount1 = "{{RECEIVER_ACCOUNT_1}}";
    const receiverAccount2 = "{{RECEIVER_ACCOUNT_2}}";
    const amount = {{AMOUNT}};
    
    // Create the token airdrop transaction for fungible token
    const txTokenAirdrop = await new TokenAirdropTransaction()
      .addTokenTransfer(tokenId, MY_ACCOUNT_ID, -amount)
      .addTokenTransfer(tokenId, receiverAccount1, amount/2)
      .addTokenTransfer(tokenId, MY_ACCOUNT_ID, -amount)
      .addTokenTransfer(tokenId, receiverAccount2, amount/2)
      .freezeWith(client);
            
    // Sign with the sender account key 
    const signTxTokenAirdrop = await txTokenAirdrop.sign(MY_PRIVATE_KEY);

    // Submit the transaction to a Hedera network
    const txTokenAirdropResponse = await signTxTokenAirdrop.execute(client);

    // Request the receipt of the transaction
    const receiptTokenAirdropTx = await txTokenAirdropResponse.getReceipt(client);
          
    // Get the transaction consensus status
    const statusTokenAirdropTx = receiptTokenAirdropTx.status;

    // Get the Transaction ID
    const txTokenAirdropId = txTokenAirdropResponse.transactionId.toString();

    const result = {
      status: statusTokenAirdropTx.toString(),
      transactionId: txTokenAirdropId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTokenAirdropId}`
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
