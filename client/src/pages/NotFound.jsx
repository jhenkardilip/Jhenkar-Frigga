import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import useAuth from '../hooks/useAuth';

function NotFound() {
  const { user } = useAuth();

  return (
    <div className="not-found">
      <span className="not-found-code">404</span>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary">
        <ArrowLeft size={16} />
        {user ? 'Back to dashboard' : 'Go to login'}
      </Link>
    </div>
  );
}

export default NotFound;
