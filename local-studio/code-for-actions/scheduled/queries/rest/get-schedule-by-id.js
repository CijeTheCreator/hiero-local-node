async function main() {
    try {
        // Query parameters - will be replaced with form values
        const scheduleId = "{{SCHEDULE_ID}}";

        const response = await fetch(
            `https://testnet.mirrornode.hedera.com/api/v1/schedules/${scheduleId}`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        const result = {
            responseStatus: response.status,
            scheduleInfo: data
        };

        console.log(result);
        return result;

    } catch (error) {
        console.error(error);
        throw error;
    }
}

main();
