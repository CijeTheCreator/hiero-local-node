const {
    AccountId,
    PrivateKey,
    Client,
    ScheduleInfoQuery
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

        // Query parameters - will be replaced with form values
        const scheduleId = "{{SCHEDULE_ID}}";

        // Get schedule info
        const scheduleInfoQuery = await new ScheduleInfoQuery()
            .setScheduleId(scheduleId)
            .execute(client);

        // Format the result for better readability
        const result = {
            scheduleId: scheduleInfoQuery.scheduleId ? scheduleInfoQuery.scheduleId.toString() : null,
            creatorAccountId: scheduleInfoQuery.creatorAccountId ? scheduleInfoQuery.creatorAccountId.toString() : null,
            payerAccountId: scheduleInfoQuery.payerAccountId ? scheduleInfoQuery.payerAccountId.toString() : null,
            adminKey: scheduleInfoQuery.adminKey ? scheduleInfoQuery.adminKey.toString() : null,
            submitKey: scheduleInfoQuery.submitKey ? scheduleInfoQuery.submitKey.toString() : null,
            memo: scheduleInfoQuery.memo,
            expirationTime: scheduleInfoQuery.expirationTime ? scheduleInfoQuery.expirationTime.toString() : null,
            executed: scheduleInfoQuery.executed,
            deleted: scheduleInfoQuery.deleted,
            signatories: scheduleInfoQuery.signatories ? scheduleInfoQuery.signatories.map(s => s.toString()) : []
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
