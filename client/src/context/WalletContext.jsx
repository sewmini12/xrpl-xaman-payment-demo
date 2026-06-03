import { createContext, useContext, useState, useEffect } from 'react';

// Create the Context
const WalletContext = createContext();

export const useWallet = () => useContext(WalletContext);

/**
 * Wallet Provider
 * Manages the global state of the user's wallet connection.
 * Persists the session across page reloads using browser localStorage.
 */
export const WalletProvider = ({ children }) => {
    const [walletAddress, setWalletAddress] = useState(null);
    const [isConnected, setIsConnected] = useState(false);

    // 1. On App Startup: Check if a user was previously logged in
    useEffect(() => {
        const savedAddress = localStorage.getItem('walletAddress');
        if (savedAddress) {
            setWalletAddress(savedAddress);
            setIsConnected(true);
        }
    }, []);

    // 2. Connect Wallet: Save to state AND localStorage
    const connectWallet = (address) => {
        setWalletAddress(address);
        setIsConnected(true);
        localStorage.setItem('walletAddress', address);
    };

    // 3. Disconnect Wallet: Clear state AND remove from localStorage
    const disconnectWallet = () => {
        setWalletAddress(null);
        setIsConnected(false);
        localStorage.removeItem('walletAddress');
    };

    return (
        <WalletContext.Provider value={{ walletAddress, isConnected, connectWallet, disconnectWallet }}>
            {children}
        </WalletContext.Provider>
    );
};