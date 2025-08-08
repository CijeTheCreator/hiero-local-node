export interface ApiError {
  error: string;
  message: string;
  status: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseUrl = '/api';

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Request failed',
          message: data.message || `HTTP ${response.status}`,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Account APIs
  accounts = {
    create: (data: { initialBalance: string; accountId: string; privateKey: string }) =>
      this.post('/accounts/create', data),
    
    update: (data: { accountId: string; memo?: string; key?: string }) =>
      this.post('/accounts/update', data),
    
    delete: (data: { accountId: string; transferAccountId: string }) =>
      this.post('/accounts/delete', data),
    
    transfer: (data: { fromAccountId: string; toAccountId: string; amount: string }) =>
      this.post('/accounts/transfer', data),
    
    getActive: () => this.get('/accounts/active'),
    setActive: (data: { accountId: string }) => this.post('/accounts/active', data),
    
    list: () => this.get('/accounts/list'),
    
    getById: (id: string) => this.get(`/accounts/${id}`),
    getAllowances: (id: string) => this.get(`/accounts/${id}/allowances`),
    getNfts: (id: string) => this.get(`/accounts/${id}/nfts`),
    getTokens: (id: string) => this.get(`/accounts/${id}/tokens`),
    getBalances: (id: string) => this.get(`/accounts/${id}/balances`),
    getRewards: (id: string) => this.get(`/accounts/${id}/rewards`),
    
    allowance: {
      approve: (data: { spenderAccountId: string; amount: string }) =>
        this.post('/accounts/allowance/approve', data),
      delete: (data: { spenderAccountId: string }) =>
        this.post('/accounts/allowance/delete', data),
    },
    
    grpc: {
      getInfo: (data: { accountId: string }) =>
        this.post('/accounts/grpc/info', data),
      getBalance: (data: { queryAccountId: string; operatorAccountId: string; operatorPrivateKey: string }) =>
        this.post('/accounts/grpc/balance', data),
    }
  };

  // Token APIs
  tokens = {
    create: (data: { name: string; symbol: string; decimals: number; initialSupply: string }) =>
      this.post('/tokens/create', data),
    
    update: (data: { tokenId: string; name?: string; symbol?: string; memo?: string }) =>
      this.post('/tokens/update', data),
    
    delete: (data: { tokenId: string }) =>
      this.post('/tokens/delete', data),
    
    mint: (data: { tokenId: string; amount: string }) =>
      this.post('/tokens/mint', data),
    
    burn: (data: { tokenId: string; amount: string }) =>
      this.post('/tokens/burn', data),
    
    transfer: (data: { tokenId: string; toAccountId: string; amount: string }) =>
      this.post('/tokens/transfer', data),
    
    associate: (data: { tokenId: string }) =>
      this.post('/tokens/associate', data),
    
    dissociate: (data: { tokenId: string }) =>
      this.post('/tokens/dissociate', data),
    
    freeze: (data: { tokenId: string; accountId: string }) =>
      this.post('/tokens/freeze', data),
    
    unfreeze: (data: { tokenId: string; accountId: string }) =>
      this.post('/tokens/unfreeze', data),
    
    pause: (data: { tokenId: string }) =>
      this.post('/tokens/pause', data),
    
    unpause: (data: { tokenId: string }) =>
      this.post('/tokens/unpause', data),
    
    wipe: (data: { tokenId: string; accountId: string; amount: string }) =>
      this.post('/tokens/wipe', data),
    
    list: () => this.get('/tokens'),
    getById: (id: string) => this.get(`/tokens/${id}`),
    getBalances: (id: string) => this.get(`/tokens/${id}/balances`),
    
    nft: {
      create: (data: { name: string; symbol: string; maxSupply: number }) =>
        this.post('/tokens/nft/create', data),
      mint: (data: { tokenId: string; metadata: string }) =>
        this.post('/tokens/nft/mint', data),
      transfer: (data: { tokenId: string; serialNumber: number; toAccountId: string }) =>
        this.post('/tokens/nft/transfer', data),
      list: () => this.get('/tokens/nfts'),
      getById: (id: string) => this.get(`/tokens/nfts/${id}`),
      getTransactions: (id: string) => this.get(`/tokens/nfts/${id}/transactions`),
    },
    
    airdrop: {
      create: (data: { tokenId: string; recipients: string[]; amount: string }) =>
        this.post('/tokens/airdrop', data),
      claim: (data: { pendingAirdropId: string }) =>
        this.post('/tokens/airdrop/claim', data),
      cancel: (data: { pendingAirdropId: string }) =>
        this.post('/tokens/airdrop/cancel', data),
      reject: (data: { pendingAirdropId: string }) =>
        this.post('/tokens/airdrop/reject', data),
      getOutstanding: () => this.get('/tokens/airdrops/outstanding'),
      getPending: () => this.get('/tokens/airdrops/pending'),
    },
    
    kyc: {
      enable: (data: { tokenId: string; accountId: string }) =>
        this.post('/tokens/kyc/enable', data),
      revoke: (data: { tokenId: string; accountId: string }) =>
        this.post('/tokens/kyc/revoke', data),
    },
    
    grpc: {
      getInfo: (data: { tokenId: string }) =>
        this.post('/tokens/grpc/info', data),
      getBalance: (data: { tokenId: string; accountId: string }) =>
        this.post('/tokens/grpc/balance', data),
    },
    
    atomicSwap: (data: { 
      tokenAId: string; 
      tokenBId: string; 
      amountA: string; 
      amountB: string; 
      counterpartyAccountId: string 
    }) => this.post('/tokens/atomic-swap', data),
  };

  // Topic APIs
  topics = {
    create: (data: { memo?: string; adminKey?: string }) =>
      this.post('/topics/create', data),
    
    update: (data: { topicId: string; memo?: string }) =>
      this.post('/topics/update', data),
    
    delete: (data: { topicId: string }) =>
      this.post('/topics/delete', data),
    
    submitMessage: (data: { topicId: string; message: string }) =>
      this.post('/topics/submit-message', data),
    
    getById: (id: string) => this.get(`/topics/${id}`),
    getMessages: (id: string, params?: string) => 
      this.get(`/topics/${id}/messages${params ? `?${params}` : ''}`),
    getMessageBySequence: (id: string, sequence: string) =>
      this.get(`/topics/${id}/messages/${sequence}`),
    getMessageByTimestamp: (timestamp: string) =>
      this.get(`/topics/messages/timestamp/${timestamp}`),
    
    grpc: {
      getInfo: (data: { topicId: string }) =>
        this.post('/topics/grpc/info', data),
    }
  };

  // Scheduled Transaction APIs
  scheduled = {
    create: (data: { 
      scheduledTransactionBody: unknown; 
      scheduledTime?: string;
      memo?: string;
    }) => this.post('/scheduled/create', data),
    delete: (data: { scheduleId: string }) =>
      this.post('/scheduled/delete', data),
    sign: (data: { scheduleId: string }) =>
      this.post('/scheduled/sign', data),
    
    list: () => this.get('/scheduled'),
    getById: (id: string) => this.get(`/scheduled/${id}`),
    
    grpc: {
      getInfo: (data: { scheduleId: string }) =>
        this.post('/scheduled/grpc/info', data),
    }
  };

  // Code Generation APIs
  generate = {
    code: (data: { actionType: string; parameters: unknown }) =>
      this.post('/generate/code', data),
  };

  // Export APIs
  export = {
    code: (data: { actionType: string; parameters: unknown }) =>
      this.get(`/export/code?${new URLSearchParams({ 
        actionType: data.actionType, 
        parameters: JSON.stringify(data.parameters) 
      })}`),
  };
}

export const api = new ApiClient();