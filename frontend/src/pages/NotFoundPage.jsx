// frontend/src/pages/NotFoundPage.jsx
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Branded 404 page for unknown frontend routes
export default function NotFoundPage() {
  const { token, role } = useAuth();
  const homePath = token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/';

  return (
    <section className="page-container not-found-wrap">
      <div className="not-found-card">
        <div className="not-found-icon" aria-hidden="true">
          <Compass size={42} />
        </div>
        <span className="not-found-code">404</span>
        <h1>Route Off the Map</h1>
        <p>The page you are looking for doesn&apos;t exist or has been moved.</p>
        <Link to={homePath} className="btn btn-primary btn-md">
          Return to SwiftParcel
        </Link>
      </div>
    </section>
  );
}
