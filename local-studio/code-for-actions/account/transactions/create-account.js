const {
    AccountId,
    PrivateKey,
    Client,
    AccountCreateTransaction,
    Hbar
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    // Your account ID and private key from string value
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    // Pre-configured client for test network (testnet)
    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    // Generate a new key for the account
    const accountPrivateKey = PrivateKey.generateECDSA();
    const accountPublicKey = accountPrivateKey.publicKey;
    
    const txCreateAccount = new AccountCreateTransaction()
      .setKey(accountPublicKey)
      .setInitialBalance(new Hbar({{INITIAL_BALANCE}}));
    
    // Sign the transaction with the client operator private key and submit to a Hedera network
    const txCreateAccountResponse = await txCreateAccount.execute(client);

    // Request the receipt of the transaction
    const receiptCreateAccountTx = await txCreateAccountResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusCreateAccountTx = receiptCreateAccountTx.status;

    // Get the Account ID
    const accountId = receiptCreateAccountTx.accountId;

    // Get the Transaction ID 
    const txIdAccountCreated = txCreateAccountResponse.transactionId.toString();

    const result = {
      status: statusCreateAccountTx.toString(),
      transactionId: txIdAccountCreated,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdAccountCreated}`,
      accountId: accountId.toString(),
      privateKey: accountPrivateKey.toString(),
      publicKey: accountPublicKey.toString()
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
