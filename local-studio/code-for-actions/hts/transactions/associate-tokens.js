const {
    AccountId,
    PrivateKey,
    Client,
    TokenAssociateTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    
    // Associate a token to an account and freeze the unsigned transaction for signing
    const txTokenAssociate = await new TokenAssociateTransaction()
      .setAccountId(MY_ACCOUNT_ID)
      .setTokenIds([tokenId])
      .freezeWith(client);

    // Sign with the private key of the account that is being associated to a token 
    const signTxTokenAssociate = await txTokenAssociate.sign(MY_PRIVATE_KEY);

    // Submit the transaction to a Hedera network    
    const txTokenAssociateResponse = await signTxTokenAssociate.execute(client);

    // Request the receipt of the transaction
    const receiptTokenAssociateTx = await txTokenAssociateResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusTokenAssociateTx = receiptTokenAssociateTx.status;

    // Get the Transaction ID
    const txTokenAssociateId = txTokenAssociateResponse.transactionId.toString();

    const result = {
      status: statusTokenAssociateTx.toString(),
      transactionId: txTokenAssociateId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTokenAssociateId}`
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
