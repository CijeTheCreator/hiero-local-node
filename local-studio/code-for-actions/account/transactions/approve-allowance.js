const {
    AccountId,
    PrivateKey,
    Client,
    AccountAllowanceApproveTransaction,
    Hbar
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const spenderAccount = "{{SPENDER_ACCOUNT}}";
    const amount = {{AMOUNT}};
    
    // Create the transaction
    const txApproveAllowance = await new AccountAllowanceApproveTransaction()
      .approveHbarAllowance(MY_ACCOUNT_ID, spenderAccount, Hbar.from(amount))
      .freezeWith(client);
          
    // Sign the transaction with the owner account key
    const signTxApproveAllowance = await txApproveAllowance.sign(MY_PRIVATE_KEY); 

    // Sign the transaction with the client operator private key and submit to a Hedera network
    const txResponseApproveAllowance = await signTxApproveAllowance.execute(client);

    // Request the receipt of the transaction
    const receiptApproveAllowanceTx = await txResponseApproveAllowance.getReceipt(client);

    // Get the transaction consensus status
    const statusApproveAllowanceTx = receiptApproveAllowanceTx.status;

    // Get the Transaction ID
    const txIdApproveAllowance = txResponseApproveAllowance.transactionId.toString();

    const result = {
      status: statusApproveAllowanceTx.toString(),
      transactionId: txIdApproveAllowance,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdApproveAllowance}`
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
