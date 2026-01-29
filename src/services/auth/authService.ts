// WebAuthn authentication service for note locking

// Check if WebAuthn is available
export function isWebAuthnAvailable(): boolean {
  return !!(
    window.PublicKeyCredential &&
    typeof window.PublicKeyCredential === 'function'
  );
}

// Check if platform authenticator is available (Face ID, Touch ID, Windows Hello)
export async function isPlatformAuthenticatorAvailable(): Promise<boolean> {
  if (!isWebAuthnAvailable()) return false;

  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

// Generate a challenge for WebAuthn
function generateChallenge(): ArrayBuffer {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return array.buffer;
}

// Create a credential for the app
export async function createCredential(): Promise<string | null> {
  if (!isWebAuthnAvailable()) return null;

  try {
    const challenge = generateChallenge();

    const credential = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'Noodle Notes',
          id: window.location.hostname,
        },
        user: {
          id: new TextEncoder().encode('noodle-user'),
          name: 'Noodle User',
          displayName: 'Noodle Notes User',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 }, // ES256
          { type: 'public-key', alg: -257 }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
      },
    }) as PublicKeyCredential | null;

    if (!credential) return null;

    // Store the credential ID for later authentication
    const credentialId = btoa(
      String.fromCharCode(...new Uint8Array(credential.rawId))
    );

    localStorage.setItem('noodle-webauthn-credential', credentialId);
    return credentialId;
  } catch (error) {
    console.error('Failed to create WebAuthn credential:', error);
    return null;
  }
}

// Authenticate using WebAuthn
export async function authenticate(): Promise<boolean> {
  if (!isWebAuthnAvailable()) return false;

  const credentialId = localStorage.getItem('noodle-webauthn-credential');
  if (!credentialId) {
    // No credential stored, try to create one
    const newCredentialId = await createCredential();
    return newCredentialId !== null;
  }

  try {
    const challenge = generateChallenge();

    // Convert stored credential ID back to ArrayBuffer
    const credentialIdArray = Uint8Array.from(atob(credentialId), c => c.charCodeAt(0));

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: 'public-key',
            id: credentialIdArray.buffer,
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });

    return assertion !== null;
  } catch (error) {
    console.error('WebAuthn authentication failed:', error);
    return false;
  }
}

// Simple passcode-based authentication
const PASSCODE_KEY = 'noodle-passcode-hash';

// Hash a passcode using SubtleCrypto
async function hashPasscode(passcode: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(passcode + 'noodle-salt');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Set up passcode
export async function setupPasscode(passcode: string): Promise<void> {
  const hash = await hashPasscode(passcode);
  localStorage.setItem(PASSCODE_KEY, hash);
}

// Verify passcode
export async function verifyPasscode(passcode: string): Promise<boolean> {
  const storedHash = localStorage.getItem(PASSCODE_KEY);
  if (!storedHash) return false;

  const hash = await hashPasscode(passcode);
  return hash === storedHash;
}

// Check if passcode is set
export function isPasscodeSet(): boolean {
  return localStorage.getItem(PASSCODE_KEY) !== null;
}

// Remove passcode
export function removePasscode(): void {
  localStorage.removeItem(PASSCODE_KEY);
}

// Unified authentication - tries WebAuthn first, falls back to passcode
export async function authenticateUnified(): Promise<boolean> {
  // Try WebAuthn first if available
  if (await isPlatformAuthenticatorAvailable()) {
    const webauthnResult = await authenticate();
    if (webauthnResult) return true;
  }

  // If WebAuthn failed or not available, we need passcode
  // This will be handled by the UI component
  return false;
}
