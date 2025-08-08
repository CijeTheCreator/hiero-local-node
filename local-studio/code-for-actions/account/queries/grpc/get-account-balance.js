const {
  AccountId,
  PrivateKey,
  Client,
  AccountBalanceQuery
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);

    const accountId = "{{QUERY_ACCOUNT_ID}}";

    // Create the account balance query
    const accountBalanceQuery = new AccountBalanceQuery()
      .setAccountId(accountId);

    // Submit the query to a Hedera network
    const accountBalance = await accountBalanceQuery.execute(client);

    const result = {
      hbars: accountBalance.hbars.toString(),
      tokens: accountBalance.tokens.toString()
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
