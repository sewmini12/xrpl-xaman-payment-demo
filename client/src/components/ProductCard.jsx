import { useNavigate } from 'react-router-dom';

function ProductCard({ product }) {
    const navigate = useNavigate();

    const handleBuy = () => {
        // Navigate to payment page and pass product details in state
        navigate('/payment', { state: { product } });
    };

    return (
        <div className="product-card">
            <h3>{product.name}</h3>
            <div className="price">{product.price} XRP</div>
            <button className="buy-btn" onClick={handleBuy}>
                Buy
            </button>
        </div>
    );
}

export default ProductCard;