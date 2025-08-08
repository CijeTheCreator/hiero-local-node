const {
    AccountId,
    PrivateKey,
    Client,
    TransferTransaction
} = require("@hashgraph/sdk");

async function main() {
  let client;
  try {
    const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
    const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

    client = Client.forTestnet();
    client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);
    
    const tokenId = "{{TOKEN_ID}}";
    const receiverAccount = "{{RECEIVER_ACCOUNT}}";
    const amount = {{AMOUNT}};
    
    // Create the transfer transaction
    const txTransfer = await new TransferTransaction()
      .addTokenTransfer(tokenId, MY_ACCOUNT_ID, -amount)
      .addTokenTransfer(tokenId, receiverAccount, amount)
      .freezeWith(client);

    // Sign with the sender account private key
    const signTxTransfer = await txTransfer.sign(MY_PRIVATE_KEY);

    // Sign with the client operator private key and submit to a Hedera network
    const txTransferResponse = await signTxTransfer.execute(client);

    // Request the receipt of the transaction
    const receiptTransferTx = await txTransferResponse.getReceipt(client);

    // Obtain the transaction consensus status
    const statusTransferTx = receiptTransferTx.status;

    // Get the Transaction ID
    const txTransferId = txTransferResponse.transactionId.toString();

    const result = {
      status: statusTransferTx.toString(),
      transactionId: txTransferId,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txTransferId}`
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
