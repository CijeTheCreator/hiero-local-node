async function main() {
  try {
    const params = {
      idOrAliasOrEvmAddress: "{{ACCOUNT_ID}}",
      limit: {{LIMIT}},
      order: "{{ORDER}}"
    };
    
    const response = await fetch(
      `https://testnet.mirrornode.hedera.com/api/v1/accounts/${params.idOrAliasOrEvmAddress}/allowances/tokens?limit=${params.limit}&order=${params.order}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    console.log(data);
    return data;
        
  } catch (error) {
    console.error(error);
    throw error;
  }
}

main();
