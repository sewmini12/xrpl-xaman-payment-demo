import { useState, useEffect } from 'react';
import { initiateWalletLogin, checkWalletStatus } from '../services/api';

/**
 * Wallet Login Flow (Frontend with Polling):
 * 1. User clicks the "Connect Wallet" button.
 * 2. Backend generates a Xaman SignIn payload -> Returns QR Code URL and UUID.
 * 3. Frontend displays the QR Code for the user to scan.
 * 4. Frontend automatically begins "polling" the backend every 2 seconds.
 * 
 * Why polling?
 * Because the user interaction happens on their mobile device inside the 
 * Xaman app, the browser doesn't naturally know when they have finished. 
 * We have to repeatedly check (poll) the server: "Are they done yet?"
 * 
 * What happens after user approves:
 * - The poll receives `{ signed: true, walletAddress: '...' }`
 * - Polling abruptly stops to save network resources.
 * - The user's wallet address is set into React state as our user's identity!
 */
function WalletButton() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    
    // Auth Payload Data
    const [qrUrl, setQrUrl] = useState(null);
    const [nextUrl, setNextUrl] = useState(null);
    const [uuid, setUuid] = useState(null);
    
    // Final Authenticated Identity
    const [walletAddress, setWalletAddress] = useState(null);

    // Polling Effect
    useEffect(() => {
        let intervalId;

        // If we have a payload uuid but NO logged-in address yet, let's poll!
        if (uuid && !walletAddress) {
            intervalId = setInterval(async () => {
                try {
                    const statusResult = await checkWalletStatus(uuid);
                    if (statusResult.success) {
                        if (statusResult.signed) {
                            // User successfully logged in!
                            setWalletAddress(statusResult.walletAddress);
                            setQrUrl(null); // Hide QR Code
                            setUuid(null);  // Stop Polling
                            clearInterval(intervalId);
                        } else if (statusResult.message === 'User rejected the sign in request') {
                            // User deliberately rejected it
                            setError("Login request was rejected.");
                            setQrUrl(null);
                            setUuid(null);
                            clearInterval(intervalId);
                        }
                    }
                } catch (err) {
                    console.error("Polling error:", err);
                }
            }, 2000); // Check every 2 seconds
        }

        // Cleanup interval automatically when component unmounts or state changes
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [uuid, walletAddress]);

    const handleConnect = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Initiate login request
            const result = await initiateWalletLogin();

            if (result && result.success && result.payload?.uuid) {
                // Store the payload details to display QR and start the polling!
                setQrUrl(result.payload.qrUrl);
                setNextUrl(result.payload.nextUrl);
                setUuid(result.payload.uuid);
            } else {
                throw new Error("Invalid payload response from server");
            }
        } catch (err) {
            console.error("Login failed:", err);
            setError("Failed to connect wallet.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setQrUrl(null);
        setUuid(null);
        setError(null);
    };

    // Case 1: User is Logged In
    if (walletAddress) {
        return (
            <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', color: '#666' }}>Connected Wallet:</div>
                <div style={{ fontWeight: 'bold', color: '#28a745' }}>
                    {walletAddress.substring(0, 8)}...{walletAddress.slice(-4)}
                </div>
            </div>
        );
    }

    // Case 2: QR Code is Displayed (Waiting for scan/polling)
    if (qrUrl) {
        return (
            <div style={{ textAlign: 'center', background: '#fff', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
                <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>Scan with Xaman</p>
                <img src={qrUrl} alt="Xaman Login QR" style={{ width: '150px', height: '150px' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '10px' }}>
                    <a href={nextUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: '#007bff' }}>
                        Open in App (Mobile)
                    </a>
                    <button onClick={handleCancel} style={{ fontSize: '0.8rem', background: 'transparent', border: 'none', color: '#888', cursor: 'pointer' }}>
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    // Case 3: Initial "Connect Wallet" state
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <button className="wallet-btn" onClick={handleConnect} disabled={isLoading}>
                {isLoading ? 'Generating QR...' : 'Connect Wallet'}
            </button>
            {error && <span style={{ color: 'red', fontSize: '0.8rem', marginTop: '5px' }}>{error}</span>}
        </div>
    );
}

export default WalletButton;