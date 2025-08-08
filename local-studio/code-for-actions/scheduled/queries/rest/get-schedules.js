async function main() {
    try {
        // Query parameters - will be replaced with form values
        const params = {
            limit: {{LIMIT}},
            order: "{{ORDER}}"
        };

        const response = await fetch(
            `https://testnet.mirrornode.hedera.com/api/v1/schedules?limit=${params.limit}&order=${params.order}`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        const result = {
            responseStatus: response.status,
            schedules: data.schedules
        };

        console.log(result);
        return result;

    } catch (error) {
        console.error(error);
        throw error;
    }
}

main();
