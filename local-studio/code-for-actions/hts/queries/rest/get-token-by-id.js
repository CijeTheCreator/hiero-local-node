async function main() {
  try {
    const params = {
      tokenId: "{{TOKEN_ID}}"
    };
    
    const response = await fetch(
      `https://testnet.mirrornode.hedera.com/api/v1/tokens/${params.tokenId}`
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
