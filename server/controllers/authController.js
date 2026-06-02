import * as xamanService from '../services/xamanService.js';

/**
 * Wallet login flow / Authentication
 * 
 * Why Wallet Auth?
 * In Web3, users authenticate by proving ownership of a wallet rather than 
 * using a traditional username and password. This is more secure and 
 * doesn't require a database to store user passwords.
 * 
 * Expected Flow:
 * 1. User clicks "Connect Wallet" on frontend.
 * 2. Frontend calls GET /api/auth/login.
 * 3. Backend (this controller) creates a Xaman SignIn payload via Xaman API.
 * 4. Backend returns the payload (which contains a QR code / deep link).
 * 5. Frontend displays the QR code or deep link to the user.
 * 6. User scans/clicks and approves the login in their Xaman app.
 * 7. (Future) Backend verifies the payload status via a webhook or polling.
 */

export const login = async (req, res) => {
    try {
        // Step 1: Call the service to create a sign-in payload
        const payload = await xamanService.createSignInPayload();

        // Step 2: Return the payload details to the frontend
        res.status(200).json({
            success: true,
            message: 'Sign-in payload created successfully',
            payload: {
                uuid: payload.uuid,
                qrUrl: payload.refs.qr_png, // URL for the QR code image
                nextUrl: payload.next.always, // Deep link for mobile users
                wsUrl: payload.refs.websocket_status, // WebSocket to listen for payload resolution
            }
        });
    } catch (error) {
         res.status(500).json({
            success: false,
            message: 'Failed to create sign-in payload',
            error: error.message
        });
    }
};

/**
 * Checks the status of a specific login payload.
 * 
 * Why polling?
 * Web3 payments usually happen on a parallel platform (the mobile wallet app). 
 * The frontend must continually "poll" (ask repeatedly) the backend to 
 * see if the user finally clicked "Approve" inside their mobile app.
 * 
 * Payload Resolution:
 * "Resolved" means the user interacted with the payload. If they approved it,
 * it is both resolved AND signed. If they declined, it is resolved but NOT signed.
 */
export const checkStatus = async (req, res) => {
    try {
        const { uuid } = req.params;

        if (!uuid) {
            return res.status(400).json({ success: false, message: 'UUID is required' });
        }

        // Fetch payload status from Xaman Service
        const payloadStatus = await xamanService.getPayloadStatus(uuid);

        // Check if the user has concluded the payload request (either signed or rejected)
        if (payloadStatus.meta.resolved) {
            if (payloadStatus.meta.signed) {
                // User approved the sign-in!
                return res.status(200).json({
                    success: true,
                    signed: true,
                    walletAddress: payloadStatus.response.account,
                    account: payloadStatus.response.account,
                });
            } else {
                // User rejected the sign-in
                return res.status(200).json({
                    success: true,
                    signed: false,
                    message: 'User rejected the sign in request'
                });
            }
        }

        // Payload is still open. User hasn't acted yet.
        return res.status(200).json({
            success: true,
            signed: false,
            message: 'Waiting for user to sign'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to check payload status',
            error: error.message
        });
    }
};