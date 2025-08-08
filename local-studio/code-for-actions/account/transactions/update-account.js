const {
    AccountId,
    PrivateKey,
    Client,
    AccountUpdateTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    // Account to update
    const accountId = "{{ACCOUNT_TO_UPDATE}}";
    const accountPrivateKey = PrivateKey.fromStringECDSA("{{ACCOUNT_PRIVATE_KEY}}");
    
    // Generate a new key for the account
    const newAccountPrivateKey = PrivateKey.generateECDSA();
    const newAccountPublicKey = newAccountPrivateKey.publicKey;

    // Create the transaction to update the key on the account
    const txUpdate = await new AccountUpdateTransaction()
      .setAccountId(accountId)
      .setKey(newAccountPublicKey)
      .freezeWith(client);

    // Sign the transaction with the old key and new key
    const signTxUpdate = await (await txUpdate.sign(accountPrivateKey)).sign(newAccountPrivateKey);

    // Submit to a Hedera network
    const txUpdateResponse = await signTxUpdate.execute(client);

    // Request the receipt of the transaction
    const receiptUpdateTx = await txUpdateResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusUpdateTx = receiptUpdateTx.status;

    // Get the Transaction ID
    const txIdAccountUpdated = txUpdateResponse.transactionId.toString();

    const result = {
      status: statusUpdateTx.toString(),
      transactionId: txIdAccountUpdated,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdAccountUpdated}`,
      newPrivateKey: newAccountPrivateKey.toString(),
      newPublicKey: newAccountPublicKey.toString()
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
