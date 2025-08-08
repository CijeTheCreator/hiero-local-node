const {
    AccountId,
    PrivateKey,
    Client,
    TopicMessageSubmitTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const topicId = "{{TOPIC_ID}}";
    const message = "{{MESSAGE}}";
    
    // Create the transaction
    const txTopicMessageSubmit = await new TopicMessageSubmitTransaction()
      .setTopicId(topicId)
      .setMessage(message);

    // Sign with the client operator private key and submit to a Hedera network
    const txTopicMessageSubmitResponse = await txTopicMessageSubmit.execute(client);

    // Request the receipt of the transaction
    const receiptTopicMessageSubmitTx = await txTopicMessageSubmitResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusTopicMessageSubmitTx = receiptTopicMessageSubmitTx.status;

    // Get the transaction ID
    const txTopicMessageSubmitId = txTopicMessageSubmitResponse.transactionId.toString();

    const result = {
      status: statusTopicMessageSubmitTx.toString(),
      transactionId: txTopicMessageSubmitId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTopicMessageSubmitId}`,
      message: message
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
