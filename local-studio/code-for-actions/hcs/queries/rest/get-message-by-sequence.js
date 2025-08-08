async function main() {
  try {
    const params = {
      topicId: "{{TOPIC_ID}}",
      sequenceNumber: "{{SEQUENCE_NUMBER}}"
    };
    
    const response = await fetch(
      `https://testnet.mirrornode.hedera.com/api/v1/topics/${params.topicId}/messages/${params.sequenceNumber}`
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
