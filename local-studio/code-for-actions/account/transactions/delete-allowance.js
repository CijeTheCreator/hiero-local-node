const {
    AccountId,
    PrivateKey,
    Client,
    AccountAllowanceDeleteTransaction,
    NftId,
    TokenId
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    const serialNumber = {{SERIAL_NUMBER}};
    const nftId = new NftId(TokenId.fromString(tokenId), serialNumber);
    
    // Create the transaction
    const txDeleteAllowance = await new AccountAllowanceDeleteTransaction()
      .deleteAllTokenNftAllowances(nftId, MY_ACCOUNT_ID)
      .freezeWith(client);

    // Sign the transaction with the owner account key
    const signTxDeleteAllowance = await txDeleteAllowance.sign(MY_PRIVATE_KEY); 

    // Sign the transaction with the client operator private key and submit to a Hedera network
    const txResponseDeleteAllowance = await signTxDeleteAllowance.execute(client);

    // Request the receipt of the transaction
    const receiptTxDeleteAllowance = await txResponseDeleteAllowance.getReceipt(client);

    // Get the transaction consensus status
    const statusDeleteAllowanceTx = receiptTxDeleteAllowance.status;

    // Get the Transaction ID
    const txIdDeleteAllowance = txResponseDeleteAllowance.transactionId.toString();

    const result = {
      status: statusDeleteAllowanceTx.toString(),
      transactionId: txIdDeleteAllowance,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdDeleteAllowance}`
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
