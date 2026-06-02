import { useLocation, useNavigate } from 'react-router-dom';

function Payment() {
    const location = useLocation();
    const navigate = useNavigate();
    const product = location.state?.product || { name: 'Unknown Product', price: 0 };

    const handleConnectWallet = () => {
        alert("Connect Wallet mock action");
    };

    const handlePayWithXaman = () => {
        alert("Pay with Xaman mock action. Pre-creating payload...");
        // Mock successful payment after a small delay
        setTimeout(() => {
            navigate('/success');
        }, 1000);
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
                <span style={{ color: '#888' }}>Not Connected</span>
            </div>

            <div className="payment-actions">
                <button className="wallet-btn" onClick={handleConnectWallet}>
                    Connect Wallet
                </button>
                <button className="xaman-btn" onClick={handlePayWithXaman}>
                    Pay with Xaman
                </button>
            </div>
        </div>
    );
}

export default Payment;