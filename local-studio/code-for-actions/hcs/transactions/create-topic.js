const {
    AccountId,
    PrivateKey,
    Client,
    TopicCreateTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    // Create the transaction
    const txCreateTopic = new TopicCreateTransaction();

    // Sign with the client operator private key and submit the transaction to a Hedera network
    const txCreateTopicResponse = await txCreateTopic.execute(client);

    // Request the receipt of the transaction
    const receiptCreateTopicTx = await txCreateTopicResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusCreateTopicTx = receiptCreateTopicTx.status;

    // Get the Transaction ID
    const txCreateTopicId = txCreateTopicResponse.transactionId.toString();

    // Get the topic ID
    const topicId = receiptCreateTopicTx.topicId.toString();

    const result = {
      status: statusCreateTopicTx.toString(),
      transactionId: txCreateTopicId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txCreateTopicId}`,
      topicId: topicId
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
