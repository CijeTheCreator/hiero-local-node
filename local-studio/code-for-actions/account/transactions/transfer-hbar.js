const {
    AccountId,
    PrivateKey,
    Client,
    TransferTransaction,
    Hbar
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const receiverAccount = "{{RECEIVER_ACCOUNT}}";
    const amount = {{AMOUNT}};
    
    // Create a transaction to transfer HBAR
    const txTransfer = new TransferTransaction()
      .addHbarTransfer(MY_ACCOUNT_ID, new Hbar(-amount))
      .addHbarTransfer(receiverAccount, new Hbar(amount));
          
    // Submit the transaction to a Hedera network
    const txTransferResponse = await txTransfer.execute(client);

    // Request the receipt of the transaction
    const receiptTransferTx = await txTransferResponse.getReceipt(client);

    // Get the transaction consensus status
    const statusTransferTx = receiptTransferTx.status;

    // Get the Transaction ID
    const txIdTransfer = txTransferResponse.transactionId.toString();

    const result = {
      status: statusTransferTx.toString(),
      transactionId: txIdTransfer,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdTransfer}`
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
