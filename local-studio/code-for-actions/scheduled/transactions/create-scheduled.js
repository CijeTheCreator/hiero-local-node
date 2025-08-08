const {
    AccountId,
    PrivateKey,
    Client,
    ScheduleCreateTransaction,
    TransferTransaction,
    Hbar
} = require("@hashgraph/sdk");

async function main() {
    let client;
    try {
        // Account credentials - will be replaced with active account
        const MY_ACCOUNT_ID = AccountId.fromString("{{ACCOUNT_ID}}");
        const MY_PRIVATE_KEY = PrivateKey.fromStringECDSA("{{PRIVATE_KEY}}");

        // Network configuration
        client = Client.forTestnet();
        client.setOperator(MY_ACCOUNT_ID, MY_PRIVATE_KEY);

        // Transaction parameters - will be replaced with form values
        const transferToAccount = "{{TRANSFER_TO_ACCOUNT}}";
        const transferAmount = {{TRANSFER_AMOUNT}};

        // Create a scheduled transaction
        const txScheduleResponse = await new ScheduleCreateTransaction()
            .setScheduledTransaction(new TransferTransaction()
                .addHbarTransfer(MY_ACCOUNT_ID, new Hbar(-transferAmount))
                .addHbarTransfer(transferToAccount, new Hbar(transferAmount)))
            .execute(client);

        // Get the receipt of the scheduled transaction
        const receiptScheduleTx = await txScheduleResponse.getReceipt(client);

        // Return results
        const result = {
            status: receiptScheduleTx.status.toString(),
            transactionId: txScheduleResponse.transactionId.toString(),
            scheduleId: receiptScheduleTx.scheduleId.toString(),
            hashscanUrl: `https://hashscan.io/testnet/tx/${txScheduleResponse.transactionId.toString()}`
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
