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

export const mockCreatePayment = async (productId, amount) => {
    // Simulated API call
    console.log(`Creating payment for product ${productId} amount ${amount}`);
    return { success: true, paymentId: 'mock-12345' };
};