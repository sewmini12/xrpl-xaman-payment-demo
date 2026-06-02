import { Link } from 'react-router-dom';

function Success() {
    return (
        <div className="page-center">
            <h2 style={{ color: '#28a745' }}>Payment Successful!</h2>
            
            <div className="detail-row">
                <span>Transaction Hash:</span>
                <strong>MOCK_TX_HASH_XYZ123</strong>
            </div>
            <div className="detail-row">
                <span>Wallet Address:</span>
                <strong>rMockAddress123456789</strong>
            </div>
            <div className="detail-row">
                <span>Amount:</span>
                <strong>XRP Paid</strong>
            </div>

            <div style={{ marginTop: '30px' }}>
                <Link to="/" style={{ color: '#007bff', textDecoration: 'none', fontWeight: 'bold' }}>
                    Return to Shop
                </Link>
            </div>
        </div>
    );
}

export default Success;