import * as xamanService from '../services/xamanService.js';

// Placeholder Testnet Wallet Address (this receives the funds)
const DESTINATION_WALLET = "rPT1Sjq2YGrBMTttX4GZHjKu9dyfzbpAYe";

export const createPayment = async (req, res) => {
    try {
        const { productName, amount } = req.body;

        if (!amount) {
            return res.status(400).json({ success: false, message: 'Amount is required' });
        }

        // Call the service to create a Payment payload
        const payload = await xamanService.createPaymentPayload(amount, DESTINATION_WALLET);

        res.status(200).json({
            success: true,
            message: `XRPL Payment requested for ${productName} (${amount} XRP)`,
            payload: {
                uuid: payload.uuid,
                qrUrl: payload.refs.qr_png,
                nextUrl: payload.next.always,
                wsUrl: payload.refs.websocket_status
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create payment payload',
            error: error.message
        });
    }
};

/**
 * Payment Verification Flow
 * 
 * Why polling?
 * Because the XRPL transaction originates on the user's mobile device (Xaman Wallet),
 * the web frontend needs to constantly check (poll) the backend to see if the user 
 * has completed the transaction inside their phone yet.
 * 
 * Payload Resolution:
 * "Resolved" means the payload lifecycle is done (either signed OR rejected).
 * 
 * Transaction Confirmation:
 * If it is signed, the wallet automatically submits the constructed XRPL Payment
 * directly to the XRPL Testnet.
 * 
 * Transaction Hash (txid):
 * All successful XRPL transactions are given a permanent, unique "hash".
 * This string (txHash/txid) is mathematical proof of the submitted transaction
 * directly on the public decentralized ledger.
 */
export const verifyPayment = async (req, res) => {
    try {
        const { uuid } = req.params;
        // In a real database app, we would look up the order by UUID to find the amount.
        // For this demo, we accept it from query parameters to simulate the flow.
        const amount = parseFloat(req.query.amount) || 0;

        if (!uuid) {
            return res.status(400).json({ success: false, message: 'UUID is required' });
        }

        // 1. Check payment payload status via Xaman SDK
        const payloadStatus = await xamanService.getPayloadStatus(uuid);

        // 2. Detect whether the transaction flow has concluded (resolved)
        if (payloadStatus.meta.resolved) {
            // 3. Detect whether payment was successfully signed/approved
            if (payloadStatus.meta.signed) {
                
                // --- EDUCATIONAL CONCEPT: Application Layer Business Logic ---
                // In XRPL apps, smart contracts are generally not used for routing plain payments.
                // The blockchain handles the primary transfer of XRP, and the Application Layer (Backend)
                // manages subsequent business rules like seller/admin splits.
                // Here we calculate the share, and typically queue a secondary payment to the seller's wallet!
                const sellerShare = amount * 0.8; // 80% to Seller
                const adminShare = amount * 0.2;  // 20% to Admin

                // 4. Extract required on-chain details and add distribution computation
                return res.status(200).json({
                    success: true,
                    signed: true,
                    walletAddress: payloadStatus.response.account,
                    txHash: payloadStatus.response.txid, // The verified XRPL transaction hash!
                    distribution: {
                        total: amount,
                        sellerShare: sellerShare,
                        adminShare: adminShare,
                        sellerWallet: "rSELLERM0ckAddr3ssxyz123",
                        adminWallet: "rADMINM0ckAddr3ssabc789"
                    }
                });
            } else {
                // The user explicitly rejected the payment request
                return res.status(200).json({
                    success: true,
                    signed: false,
                    message: 'Payment request was declined by the user.'
                });
            }
        }

        // If not resolved, it means it is still pending/user hasn't opened app yet.
        return res.status(200).json({
            success: true,
            signed: false,
            message: 'Waiting for payment approval'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to verify payment',
            error: error.message
        });
    }
};