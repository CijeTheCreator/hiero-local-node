import { PrivateKey } from '@hashgraph/sdk';

/**
 * Parse a private key string that could be either ED25519 or ECDSA format
 * @param privateKeyString The private key as a hex string
 * @returns The parsed PrivateKey object
 */
export function parsePrivateKey(privateKeyString: string): PrivateKey {
  // Handle case where privateKeyString might be an object or undefined
  if (!privateKeyString || typeof privateKeyString !== 'string') {
    throw new Error(
      `Invalid private key: expected string, got ${typeof privateKeyString}`
    );
  }

  // Remove any whitespace
  const cleanKey = privateKeyString.trim();
  
  try {
    // Try ECDSA first (preferred format)
    return PrivateKey.fromStringECDSA(cleanKey);
  } catch (ecdsaError) {
    try {
      // If ECDSA fails, try ED25519 (used by default local node accounts)
      return PrivateKey.fromStringED25519(cleanKey);
    } catch (ed25519Error) {
      // If both fail, throw a more informative error
      console.error('Failed to parse private key:', {
        keyLength: cleanKey.length,
        keyPrefix: cleanKey.substring(0, 20) + '...',
        ecdsaError: ecdsaError instanceof Error ? ecdsaError.message : 'Unknown error',
        ed25519Error: ed25519Error instanceof Error ? ed25519Error.message : 'Unknown error'
      });
      throw new Error(
        'Invalid private key format. Key must be either ECDSA or ED25519 format.'
      );
    }
  }
}

/**
 * Derive public key from a private key string
 * @param privateKeyString The private key as a hex string
 * @returns The public key as a raw string
 */
export async function derivePublicKey(privateKeyString: string): Promise<string> {
  try {
    const privateKey = parsePrivateKey(privateKeyString);
    return privateKey.publicKey.toStringRaw();
  } catch (error) {
    console.error('Failed to derive public key:', error);
    // Return a placeholder if derivation fails
    return '0x' + '0'.repeat(64);
  }
}