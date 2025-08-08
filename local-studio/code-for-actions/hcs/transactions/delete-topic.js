const {
    AccountId,
    PrivateKey,
    Client,
    TopicDeleteTransaction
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
    
    // Create the transaction
    const txTopicDelete = await new TopicDeleteTransaction()
      .setTopicId(topicId)
      .freezeWith(client);
              
    // Sign the transaction with the private admin key
    const signTxTopicDelete = await txTopicDelete.sign(adminPrivateKey);
          
    // Sign with the client operator private key and submit to a Hedera network
    const txTopicDeleteResponse = await signTxTopicDelete.execute(client);

    // Request the receipt of the transaction
    const receiptTopicDeleteTx = await txTopicDeleteResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusTopicDeleteTx = receiptTopicDeleteTx.status;

    // Get the Transaction ID
    const txTopicDeleteId = txTopicDeleteResponse.transactionId.toString();

    const result = {
      status: statusTopicDeleteTx.toString(),
      transactionId: txTopicDeleteId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTopicDeleteId}`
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
