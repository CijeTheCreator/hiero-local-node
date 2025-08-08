const {
    AccountId,
    PrivateKey,
    Client,
    ScheduleDeleteTransaction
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
        const adminKey = PrivateKey.fromString("{{ADMIN_KEY}}");

        // Delete a scheduled transaction
        const txScheduleDeleteSign = await new ScheduleDeleteTransaction()
            .setScheduleId(scheduleId)
            .freezeWith(client)
            .sign(adminKey);

        // Sign with the operator key and submit to a Hedera network
        const txScheduleDeleteResponse = await txScheduleDeleteSign.execute(client);

        // Get the receipt of the scheduled transaction
        const receiptScheduleDeleteTx = await txScheduleDeleteResponse.getReceipt(client);

        // Return results
        const result = {
            status: receiptScheduleDeleteTx.status.toString(),
            transactionId: txScheduleDeleteResponse.transactionId.toString(),
            hashscanUrl: `https://hashscan.io/testnet/tx/${txScheduleDeleteResponse.transactionId.toString()}`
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
