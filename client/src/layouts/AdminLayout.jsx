import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: 'bi-grid-1x2', end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: 'bi-calendar2-check' },
  { to: '/admin/tours', label: 'Tours', icon: 'bi-compass' },
  { to: '/admin/categories', label: 'Tour Types', icon: 'bi-tags' },
  { to: '/admin/destinations', label: 'Destinations', icon: 'bi-geo-alt' },
  { to: '/admin/customers', label: 'Customers', icon: 'bi-people' },
  { to: '/admin/reviews', label: 'Reviews', icon: 'bi-star' },
  { to: '/admin/content', label: 'Content & Blog', icon: 'bi-journal-richtext' },
  { to: '/admin/settings', label: 'Settings', icon: 'bi-gear' },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    notify('Signed out of Sawahel Masr Admin.', 'info');
    navigate('/login-admin');
  };

  return (
    <div className="sm-admin-shell" dir="ltr">
      <aside className="sm-admin-sidebar">
        <div className="px-2 pb-3 mb-3 border-bottom border-secondary border-opacity-25">
          <Link to="/admin">
            <BrandLogo variant="light" size="sm" subtitle="ADMIN PORTAL" />
          </Link>
        </div>

        <nav className="flex-grow-1">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sm-admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-2">
          <Link to="/" target="_blank" className="sm-admin-nav-link mb-0">
            <i className="bi bi-box-arrow-up-right" />
            <span>View Live Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sm-admin-nav-link mb-0 border-0 bg-transparent text-start w-100 text-warning"
          >
            <i className="bi bi-box-arrow-right" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="sm-admin-main">
        <header className="sm-admin-topbar">
          <div>
            <span className="fw-semibold" style={{ color: 'var(--color-primary)' }}>
              Sawahel Masr Admin
            </span>
            <span className="text-muted small ms-2 d-none d-sm-inline">
              | سواحل مصر
            </span>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="text-end d-none sm-block d-md-block">
              <div className="small fw-semibold lh-1">{admin?.name}</div>
              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                {admin?.email}
              </div>
            </div>
            <span className="badge rounded-pill text-bg-dark px-3 py-2">{admin?.role}</span>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
