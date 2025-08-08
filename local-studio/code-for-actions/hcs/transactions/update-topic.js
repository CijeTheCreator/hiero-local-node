const {
    AccountId,
    PrivateKey,
    Client,
    TopicUpdateTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const topicId = "{{TOPIC_ID}}";
    const adminPrivateKey = PrivateKey.fromStringECDSA("{{ADMIN_PRIVATE_KEY}}");
    const submitPrivateKey = PrivateKey.generateECDSA();
    
    // Create a transaction to add a submit key
    const txTopicUpdate = await new TopicUpdateTransaction()
      .setTopicId(topicId)
      .setSubmitKey(submitPrivateKey.publicKey)
      .freezeWith(client);

    // Sign the transaction with the admin key to authorize the update
    const signTxTopicUpdate = await txTopicUpdate.sign(adminPrivateKey);
          
    // Sign with the client operator private key and submit to a Hedera network
    const txTopicUpdateResponse = await signTxTopicUpdate.execute(client);

    // Request the receipt of the transaction
    const receiptTopicUpdateTx = await txTopicUpdateResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusTopicUpdateTx = receiptTopicUpdateTx.status;

    // Get the Transaction ID
    const txTopicUpdateId = txTopicUpdateResponse.transactionId.toString();

    const result = {
      status: statusTopicUpdateTx.toString(),
      transactionId: txTopicUpdateId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTopicUpdateId}`,
      submitKey: submitPrivateKey.publicKey.toString()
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
