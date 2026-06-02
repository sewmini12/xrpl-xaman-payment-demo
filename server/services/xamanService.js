/**
 * Xaman Service
 * Handles interactions with the Xaman (formerly Xumm) API.
 */

const XAMAN_API_URL = 'https://xumm.app/api/v1/platform';

/**
 * Creates a SignIn payload.
 * A SignIn payload is a special type of XRPL transaction used for authentication.
 * It proves that the user owns the secret keys to a specific XRPL wallet address
 * without actually moving any funds or making on-chain changes.
 */
export const createSignInPayload = async () => {
    const apiKey = process.env.XAMAN_API_KEY;
    const apiSecret = process.env.XAMAN_API_SECRET;

    if (!apiKey || !apiSecret) {
        throw new Error('Xaman API credentials are missing in the environment variables.');
    }

    try {
        const response = await fetch(`${XAMAN_API_URL}/payload`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-API-Key': apiKey,
                'X-API-Secret': apiSecret,
            },
            body: JSON.stringify({
                txjson: {
                    TransactionType: 'SignIn',
                },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to create Xaman payload');
        }

        const data = await response.json();
        return data; // Returns the payload details including the QR code URL and payload UUID
    } catch (error) {
        console.error('Error in Xaman Service [createSignInPayload]:', error.message);
        throw error;
    }
};

/**
 * Checks the status of an existing payload.
 * Retrieves whether the user has signed, rejected, or ignored the login payload.
 */
export const getPayloadStatus = async (uuid) => {
    const apiKey = process.env.XAMAN_API_KEY;
    const apiSecret = process.env.XAMAN_API_SECRET;

    if (!apiKey || !apiSecret) {
        throw new Error('Xaman API credentials are missing in the environment variables.');
    }

    try {
        const response = await fetch(`${XAMAN_API_URL}/payload/${uuid}`, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'X-API-Key': apiKey,
                'X-API-Secret': apiSecret,
            },
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to fetch payload status');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error in Xaman Service [getPayloadStatus]:', error.message);
        throw error;
    }
};