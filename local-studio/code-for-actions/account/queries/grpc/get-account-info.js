const {
    AccountId,
    PrivateKey,
    Client,
    AccountInfoQuery
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const accountId = "{{QUERY_ACCOUNT_ID}}";
    
    // Create the account info query
    const accountInfoQuery = new AccountInfoQuery()
      .setAccountId(accountId);

    // Sign with client operator private key and submit the query to a Hedera network
    const accountInfoQueryResponse = await accountInfoQuery.execute(client);

    const result = {
      accountId: accountInfoQueryResponse.accountId.toString(),
      balance: accountInfoQueryResponse.balance.toString(),
      key: accountInfoQueryResponse.key.toString(),
      isDeleted: accountInfoQueryResponse.isDeleted,
      tokenRelationships: accountInfoQueryResponse.tokenRelationships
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
