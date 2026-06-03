import { products } from '../data/products';
import ProductCard from '../components/ProductCard';
import { useWallet } from '../context/WalletContext';

function Home() {
    const { isConnected, walletAddress } = useWallet();

    return (
        <div>
            {/* Global UI adjustment acknowledging the user login state */}
            {isConnected && (
                <div style={{ background: '#e3f2fd', color: '#0056b3', padding: '16px', borderRadius: '8px', marginBottom: '24px', border: '1px solid #b8daff', textAlign: 'center' }}>
                    🎉 <strong>Welcome back!</strong> Wallet connected: {walletAddress}
                </div>
            )}

            <div className="products-grid">
                {products.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    );
}

export default Home;