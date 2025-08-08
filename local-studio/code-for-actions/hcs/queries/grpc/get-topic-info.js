const {
    AccountId,
    PrivateKey,
    Client,
    TopicInfoQuery
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const topicId = "{{TOPIC_ID}}";
    
    // Create the account info query
    const topicInfoQuery = new TopicInfoQuery()
      .setTopicId(topicId);

    // Submit the query to a Hedera network
    const topicInfoResponse = await topicInfoQuery.execute(client);

    const result = {
      topicId: topicInfoResponse.topicId.toString(),
      runningHash: topicInfoResponse.runningHash.toString(),
      sequenceNumber: topicInfoResponse.sequenceNumber.toString(),
      adminKey: topicInfoResponse.adminKey ? topicInfoResponse.adminKey.toString() : null,
      submitKey: topicInfoResponse.submitKey ? topicInfoResponse.submitKey.toString() : null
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
