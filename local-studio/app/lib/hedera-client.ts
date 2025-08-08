import { Client, AccountId } from '@hashgraph/sdk';

export function createLocalClient(): Client {
  // Configure for local node
  const client = Client.forNetwork({
    "127.0.0.1:50211": new AccountId(3)
  });
  
  return client;
}