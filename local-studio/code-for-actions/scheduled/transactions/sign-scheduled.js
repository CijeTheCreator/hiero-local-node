const {
    AccountId,
    PrivateKey,
    Client,
    ScheduleSignTransaction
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
        const scheduleId = "{{SCHEDULE_ID}}";

        // Sign a scheduled transaction
        const txScheduleSign = await new ScheduleSignTransaction()
            .setScheduleId(scheduleId)
            .freezeWith(client)
            .sign(MY_PRIVATE_KEY);

        // Sign with the client operator key to pay for the transaction and submit to a Hedera network
        const txScheduleSignResponse = await txScheduleSign.execute(client);

        // Get the receipt of the scheduled transaction
        const receiptScheduleSignTx = await txScheduleSignResponse.getReceipt(client);

        // Return results
        const result = {
            status: receiptScheduleSignTx.status.toString(),
            transactionId: txScheduleSignResponse.transactionId.toString(),
            hashscanUrl: `https://hashscan.io/testnet/tx/${txScheduleSignResponse.transactionId.toString()}`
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
