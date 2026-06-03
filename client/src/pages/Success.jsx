import { useLocation, Link, Navigate } from 'react-router-dom';

function Success() {
    const location = useLocation();

    // If the user somehow navigated here directly without a payment state, redirect them.
    if (!location.state) {
        return <Navigate to="/" replace />;
    }

    // Extract our verified payment data from React Router's state.
    const { product, amount, walletAddress, txHash, distribution } = location.state;

    return (
        <div className="page-center">
            <h2 style={{ color: '#28a745' }}>✅ Payment Successful</h2>
            
            <div className="detail-row" style={{ marginTop: '30px' }}>
                <span>Product:</span>
                <strong>{product}</strong>
            </div>
            <div className="detail-row">
                <span>Amount:</span>
                <strong>{amount} XRP</strong>
            </div>
            <div className="detail-row">
                <span>Wallet Address:</span>
                <strong style={{ fontSize: '0.9rem', wordBreak: 'break-all' }}>{walletAddress}</strong>
            </div>
            <div className="detail-row">
                <span>Transaction Hash:</span>
                <strong style={{ fontSize: '0.85rem', color: '#007bff', wordBreak: 'break-all' }}>
                    {txHash}
                </strong>
            </div>

            {/* EDUCATIONAL SECTION: Visualizing Payment Distribution */}
            {distribution && (
                <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd', textAlign: 'left' }}>
                    <h3 style={{ marginTop: 0, paddingBottom: '10px', borderBottom: '1px solid #ccc', fontSize: '1.1rem' }}>
                        Payment Distribution
                    </h3>
                    
                    <div className="detail-row" style={{ border: 'none', paddingBottom: '5px' }}>
                        <span>Seller Wallet ({distribution.sellerWallet}):</span>
                        <strong style={{ color: '#28a745' }}>Receives {distribution.sellerShare} XRP</strong>
                    </div>
                    <div className="detail-row">
                        <span>Admin Wallet ({distribution.adminWallet}):</span>
                        <strong>Receives {distribution.adminShare} XRP</strong>
                    </div>

                    <div style={{ marginTop: '20px', fontSize: '0.85rem', color: '#444', lineHeight: '1.6' }}>
                        <strong>💡 Educational Concept:</strong> In this XRPL implementation, the blockchain processes the fast primary payment transaction securely, while the <em>backend application</em> handles the business logic for payment distribution splits.
                        <br /><br />
                        Unlike smart contract-based systems (e.g., Ethereum), the distribution rules are <strong>not</strong> enforced directly on-chain. Instead, the Application layer manages secondary distributions (like an 80/20 split) by firing independent followup transactions.
                    </div>
                </div>
            )}

            <div style={{ marginTop: '40px' }}>
                <Link to="/" style={{ background: '#000', color: 'white', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
                    Return to Shop
                </Link>
            </div>
        </div>
    );
}

export default Success;