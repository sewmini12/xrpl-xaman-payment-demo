import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { createPaymentRequest, verifyPaymentRequest } from '../services/api';

/**
 * XRPL Payment Lifecycle (Frontend Polling):
 * 1. Payment Payload is created. User gets a QR code.
 * 2. `useEffect` interval begins checking our `verify` endpoint every 2 seconds.
 * 3. User scans with mobile -> UI shows "Waiting for approval".
 * 4. User hits "Confirm" physically in Xaman App on their phone.
 * 5. Next poll hits our server -> server hits Xaman -> Xaman returns `signed: true` and the `txid`.
 * 6. UI kills the polling loop and routes locally to `/success` displaying the returned data.
 */
function Payment() {
    const location = useLocation();
    const navigate = useNavigate();
    const { isConnected, walletAddress } = useWallet();
    
    const product = location.state?.product || { name: 'Unknown Product', price: 0 };

    // Payment UI states
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [qrUrl, setQrUrl] = useState(null);
    const [nextUrl, setNextUrl] = useState(null);
    const [uuid, setUuid] = useState(null);

    // Polling Effect for Payment Verification
    useEffect(() => {
        let intervalId;

        if (uuid) {
            intervalId = setInterval(async () => {
                try {
                    // Send product.price along to simulate backend knowing the transaction value
                    const result = await verifyPaymentRequest(uuid, product.price);
                    
                    if (result.success) {
                        if (result.signed) {
                            // User successfully approved the XRPL transaction!
                            clearInterval(intervalId); // Stop polling immediately
                            
                            // Navigate to the Success page mapping the required data
                            navigate('/success', {
                                state: {
                                    product: product.name,
                                    amount: product.price,
                                    walletAddress: result.walletAddress,
                                    txHash: result.txHash,
                                    distribution: result.distribution
                                }
                            });
                        } else if (result.message && result.message.includes('declined')) {
                            // User manually hit 'Decline' in the Xaman app
                            clearInterval(intervalId);
                            setError("Payment was declined by the user.");
                            setQrUrl(null);
                            setUuid(null);
                        }
                    }
                } catch (err) {
                    console.error("Polling verification error:", err);
                }
            }, 2000); // Check every 2 seconds
        }

        // Cleanup interval automatically
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [uuid, navigate, product]);

    const handlePayWithXaman = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // 1. Call your backend API requesting a Payment Payload
            const result = await createPaymentRequest(product.name, product.price);

            if (result && result.success && result.payload) {
                // 2. We received the XRPL Payment Payload! Update the UI with the QR Code.
                setQrUrl(result.payload.qrUrl);
                setNextUrl(result.payload.nextUrl);
                setUuid(result.payload.uuid); // This triggers the useEffect polling hook!
            } else {
                throw new Error("Invalid payload response from server");
            }
        } catch (err) {
            console.error("Payment creation failed:", err);
            setError("Failed to create payment payload.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setQrUrl(null);
        setUuid(null);
        setError(null);
    };

    return (
        <div className="page-center">
            <h2>XRPL Testnet Payment Demo</h2>
            
            <div className="detail-row">
                <span>Selected Product:</span>
                <strong>{product.name}</strong>
            </div>
            <div className="detail-row">
                <span>Price:</span>
                <strong>{product.price} XRP</strong>
            </div>
            <div className="detail-row">
                <span>Wallet Status:</span>
                {isConnected ? (
                    <span style={{ color: '#28a745', fontWeight: 'bold' }}>Connected: {walletAddress.substring(0,6)}...</span>
                ) : (
                    <span style={{ color: '#dc3545' }}>Not Connected</span>
                )}
            </div>

            <div className="payment-actions">
                {/* Show the Payment QR Code if it was successfully generated */}
                {qrUrl ? (
                    <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
                        <p style={{ margin: '0 0 10px', fontSize: '0.95rem' }}>Scan to Pay <strong>{product.price} XRP</strong></p>
                        <img src={qrUrl} alt="Xaman Payment QR" style={{ width: '180px', height: '180px' }} />
                        <div style={{ marginTop: '15px' }}>
                            <a 
                                href={nextUrl} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="xaman-btn" 
                                style={{ display: 'inline-block', textDecoration: 'none', padding: '10px 20px', fontSize: '1rem', marginBottom: '10px' }}
                            >
                                Open in Xaman
                            </a>
                        </div>
                        <div style={{ margin: '15px 0' }}>
                            <span style={{ fontSize: '0.9rem', color: '#007bff' }}>⏳ Verifying payment...</span>
                        </div>
                        <button 
                            onClick={handleCancel} 
                            style={{ fontSize: '0.85rem', background: 'none', border: 'none', color: '#888', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                            Cancel Payment
                        </button>
                    </div>
                ) : (
                    // Default State: Show Pay Button
                    <>
                        <button 
                            className="xaman-btn" 
                            onClick={handlePayWithXaman}
                            disabled={isLoading || !isConnected}
                            style={{ opacity: (!isConnected || isLoading) ? 0.6 : 1 }}
                        >
                            {isLoading ? 'Generating Payment...' : 'Pay with Xaman'}
                        </button>
                        {!isConnected && <span style={{ color: '#666', fontSize: '0.8rem', marginTop: '5px' }}>Please connect your wallet first.</span>}
                        {error && <span style={{ color: 'red', fontSize: '0.85rem', marginTop: '5px' }}>{error}</span>}
                    </>
                )}
            </div>
        </div>
    );
}

export default Payment;