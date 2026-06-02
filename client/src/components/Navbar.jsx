import { Link } from 'react-router-dom';
import WalletButton from './WalletButton';

function Navbar() {
  return (
    <div className="navbar">
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h1>XRPL Shop</h1>
      </Link>
      <WalletButton />
    </div>
  );
}

export default Navbar;