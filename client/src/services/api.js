// Placeholder API service for calling the backend
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Initiates the wallet login flow by requesting a SignIn payload from the backend.
 * Returns the payload details including the redirect URL for Xaman approval.
 */
export const initiateWalletLogin = async () => {
    try {
        const response = await fetch(`${API_URL}/auth/login`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data; 
    } catch (error) {
        console.error("Error during wallet login API call:", error);
        throw error;
    }
};

/**
 * Checks the current resolution status of the payload (by its UUID).
 */
export const checkWalletStatus = async (uuid) => {
    try {
        const response = await fetch(`${API_URL}/auth/status/${uuid}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error checking wallet status:", error);
        throw error;
    }
};

/**
 * Initiates an XRPL Payment by requesting a Payment payload from the backend.
 */
export const createPaymentRequest = async (productName, amount) => {
    try {
        const response = await fetch(`${API_URL}/payment/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ productName, amount })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error creating payment request:", error);
        throw error;
    }
};

/**
 * Checks the status of an active Payment payload to see if the user approved the XRPL transaction.
 * 
 * @param {string} uuid The unique ID of the payment 
 * @param {number} amount Passed here to simulate the backend doing distribution calculations 
 *                        since we aren't using a real database to look up the order.
 */
export const verifyPaymentRequest = async (uuid, amount = 0) => {
    try {
        const response = await fetch(`${API_URL}/payment/verify/${uuid}?amount=${amount}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error verifying payment:", error);
        throw error;
    }
};