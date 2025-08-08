const {
    AccountId,
    PrivateKey,
    Client,
    TokenInfoQuery
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    
    // Create the query
    const tokenInfoQuery = new TokenInfoQuery()
      .setTokenId(tokenId);

    // Sign with the client operator private key, submit the query to the network and get the token supply
    const tokenInfoQueryResponse = await tokenInfoQuery.execute(client);

    const result = {
      tokenId: tokenInfoQueryResponse.tokenId.toString(),
      name: tokenInfoQueryResponse.name,
      symbol: tokenInfoQueryResponse.symbol,
      totalSupply: tokenInfoQueryResponse.totalSupply.toString(),
      treasuryAccountId: tokenInfoQueryResponse.treasuryAccountId.toString()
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
