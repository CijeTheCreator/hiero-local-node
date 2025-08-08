const {
    AccountId,
    PrivateKey,
    Client,
    AccountDeleteTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const accountId = "{{ACCOUNT_TO_DELETE}}";
    const accountPrivateKey = PrivateKey.fromStringECDSA("{{ACCOUNT_PRIVATE_KEY}}");
    const receiverAccount = "{{RECEIVER_ACCOUNT}}";
    
    // Create the transaction to delete an account
    const txDelete = await new AccountDeleteTransaction()
      .setAccountId(accountId)
      .setTransferAccountId(receiverAccount)
      .freezeWith(client);

    // Sign the transaction with the actual account private key
    const signTxDelete = await txDelete.sign(accountPrivateKey);

    // Sign with the client operator private key and submit to a Hedera network
    const txDeleteResponse = await signTxDelete.execute(client);

    // Request the receipt of the transaction
    const receiptDeleteTx = await txDeleteResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusDeleteTx = receiptDeleteTx.status;

    // Get the Transaction ID
    const txIdAccountDeleted = txDeleteResponse.transactionId.toString();

    const result = {
      status: statusDeleteTx.toString(),
      transactionId: txIdAccountDeleted,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdAccountDeleted}`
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
