import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

export default function Navbar() {
  const { isAr, toggleLang, t, pick } = useLanguage();
  const { pathname } = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'destinations' | 'tourTypes' | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(null);

  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);

  const headerRef = useRef(null);

  // Load dynamic Destinations & Tour Categories from TiDB Cloud MySQL
  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/destinations').catch(() => ({ destinations: [] })),
      api.get('/categories').catch(() => ({ categories: [] })),
    ]).then(([dRes, cRes]) => {
      if (!active) return;
      setDestinations(dRes.destinations || []);
      setCategories(cRes.categories || []);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sticky shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
    setMobileAccordion(null);
  }, [pathname]);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const onClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const toggleDropdown = (key) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const isDestActive = pathname.startsWith('/destinations');
  const isToursActive = pathname.startsWith('/tours');

  return (
    <header ref={headerRef} className={`sm-lux-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {/* Logo (Left in LTR, Right in RTL) */}
          <Link to="/" className="text-decoration-none flex-shrink-0">
            <BrandLogo variant="dark" size="md" placement="header" />
          </Link>

          {/* Desktop Navigation — Exact required order */}
          <nav className="d-none d-lg-flex align-items-center gap-1" aria-label="Primary navigation">
            {/* 1. Home */}
            <NavLink
              to="/"
              end
              className={({ isActive }) => `sm-lux-nav-link ${isActive ? 'active' : ''}`}
            >
              {t('Home', 'الرئيسية')}
            </NavLink>

            {/* 2. Destinations (Dropdown) */}
            <div className="sm-lux-dropdown">
              <button
                type="button"
                className={`sm-lux-nav-link ${isDestActive ? 'active' : ''}`}
                aria-expanded={openDropdown === 'destinations'}
                onClick={() => toggleDropdown('destinations')}
              >
                <span>{t('Destinations', 'الوجهات')}</span>
                <i className="bi bi-chevron-down sm-lux-chevron" />
              </button>
              <div className={`sm-lux-menu ${openDropdown === 'destinations' ? 'is-open' : ''}`} role="menu">
                {destinations.length > 0 ? (
                  destinations.map((dest) => (
                    <Link
                      key={dest.id}
                      to={`/destinations/${dest.slug}`}
                      className="sm-lux-menu-item"
                      role="menuitem"
                      onClick={() => setOpenDropdown(null)}
                    >
                      <span>{pick(dest, 'name')}</span>
                      <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'} small text-muted`} />
                    </Link>
                  ))
                ) : (
                  <div className="small text-muted px-3 py-2">{t('Loading destinations...', 'جاري التحميل...')}</div>
                )}
                <div className="sm-lux-menu-footer">
                  <Link
                    to="/destinations"
                    className="sm-lux-menu-item fw-semibold"
                    onClick={() => setOpenDropdown(null)}
                  >
                    <span>{t('View All Destinations', 'جميع الوجهات')}</span>
                    <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                  </Link>
                </div>
              </div>
            </div>

            {/* 3. Tour Types (Dynamic Dropdown from Tour Categories DB) */}
            <div className="sm-lux-dropdown">
              <button
                type="button"
                className={`sm-lux-nav-link ${isToursActive ? 'active' : ''}`}
                aria-expanded={openDropdown === 'tourTypes'}
                onClick={() => toggleDropdown('tourTypes')}
              >
                <span>{t('Tour Types', 'أنواع الرحلات')}</span>
                <i className="bi bi-chevron-down sm-lux-chevron" />
              </button>
              <div className={`sm-lux-menu ${openDropdown === 'tourTypes' ? 'is-open' : ''}`} role="menu">
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/tours?category=${cat.slug}`}
                      className="sm-lux-menu-item"
                      role="menuitem"
                      onClick={() => setOpenDropdown(null)}
                    >
                      <span className="d-inline-flex align-items-center gap-2">
                        <i className={`bi ${cat.icon || 'bi-compass'}`} style={{ color: 'var(--color-gold-dark)' }} />
                        {pick(cat, 'name')}
                      </span>
                      <span className="badge rounded-pill bg-light text-muted border fw-normal">
                        {cat._count?.tours ?? 0}
                      </span>
                    </Link>
                  ))
                ) : (
                  <div className="small text-muted px-3 py-2">{t('Loading categories...', 'جاري التحميل...')}</div>
                )}
                <div className="sm-lux-menu-footer">
                  <Link
                    to="/tours"
                    className="sm-lux-menu-item fw-semibold"
                    onClick={() => setOpenDropdown(null)}
                  >
                    <span>{t('Explore All Tours', 'جميع الرحلات')}</span>
                    <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                  </Link>
                </div>
              </div>
            </div>

            {/* 4. About */}
            <NavLink
              to="/about"
              className={({ isActive }) => `sm-lux-nav-link ${isActive ? 'active' : ''}`}
            >
              {t('About', 'عن سواحل مصر')}
            </NavLink>

            {/* 5. Contact */}
            <NavLink
              to="/contact"
              className={({ isActive }) => `sm-lux-nav-link ${isActive ? 'active' : ''}`}
            >
              {t('Contact', 'تواصل معنا')}
            </NavLink>

            {/* Language Toggle */}
            <button type="button" className="sm-lux-lang mx-2" onClick={toggleLang} aria-label="Switch language">
              {isAr ? 'EN' : 'عربي'}
            </button>

            {/* 6. Plan Your Trip (Primary Gold CTA) */}
            <Link to="/plan-your-trip" className="btn-sm-gold">
              <span>{t('Plan Your Trip', 'خطط لرحلتك')}</span>
              <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
            </Link>
          </nav>

          {/* Mobile Controls */}
          <div className="d-flex d-lg-none align-items-center gap-2">
            <button type="button" className="sm-lux-lang" onClick={toggleLang}>
              {isAr ? 'EN' : 'عربي'}
            </button>
            <button
              type="button"
              className="btn border-0 p-1 shadow-none"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <i className={`bi ${mobileOpen ? 'bi-x-lg' : 'bi-list'} fs-2`} style={{ color: 'var(--color-primary)' }} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Responsive Drawer with Expandable Accordions */}
      {mobileOpen && (
        <div className="sm-lux-mobile-drawer d-lg-none mt-2">
          <div className="container">
            {/* 1. Home */}
            <NavLink to="/" end className={({ isActive }) => `sm-lux-mobile-link ${isActive ? 'active' : ''}`}>
              {t('Home', 'الرئيسية')}
            </NavLink>

            {/* 2. Destinations Accordion */}
            <div>
              <button
                type="button"
                className={`sm-lux-mobile-link ${isDestActive ? 'active' : ''}`}
                aria-expanded={mobileAccordion === 'destinations'}
                onClick={() => setMobileAccordion((prev) => (prev === 'destinations' ? null : 'destinations'))}
              >
                <span>{t('Destinations', 'الوجهات')}</span>
                <i className={`bi ${mobileAccordion === 'destinations' ? 'bi-chevron-up' : 'bi-chevron-down'}`} />
              </button>
              {mobileAccordion === 'destinations' && (
                <div className="sm-lux-mobile-sub">
                  {destinations.map((dest) => (
                    <Link key={dest.id} to={`/destinations/${dest.slug}`}>
                      {pick(dest, 'name')}
                    </Link>
                  ))}
                  <Link to="/destinations" className="fw-semibold">
                    {t('View All Destinations', 'جميع الوجهات')}
                  </Link>
                </div>
              )}
            </div>

            {/* 3. Tour Types Accordion */}
            <div>
              <button
                type="button"
                className={`sm-lux-mobile-link ${isToursActive ? 'active' : ''}`}
                aria-expanded={mobileAccordion === 'tourTypes'}
                onClick={() => setMobileAccordion((prev) => (prev === 'tourTypes' ? null : 'tourTypes'))}
              >
                <span>{t('Tour Types', 'أنواع الرحلات')}</span>
                <i className={`bi ${mobileAccordion === 'tourTypes' ? 'bi-chevron-up' : 'bi-chevron-down'}`} />
              </button>
              {mobileAccordion === 'tourTypes' && (
                <div className="sm-lux-mobile-sub">
                  {categories.map((cat) => (
                    <Link key={cat.id} to={`/tours?category=${cat.slug}`}>
                      {pick(cat, 'name')}
                    </Link>
                  ))}
                  <Link to="/tours" className="fw-semibold">
                    {t('Explore All Tours', 'جميع الرحلات')}
                  </Link>
                </div>
              )}
            </div>

            {/* 4. About */}
            <NavLink to="/about" className={({ isActive }) => `sm-lux-mobile-link ${isActive ? 'active' : ''}`}>
              {t('About', 'عن سواحل مصر')}
            </NavLink>

            {/* 5. Contact */}
            <NavLink to="/contact" className={({ isActive }) => `sm-lux-mobile-link ${isActive ? 'active' : ''}`}>
              {t('Contact', 'تواصل معنا')}
            </NavLink>

            {/* 6. Plan Your Trip CTA */}
            <Link to="/plan-your-trip" className="btn-sm-gold w-100 mt-3 py-2">
              <span>{t('Plan Your Trip', 'خطط لرحلتك')}</span>
              <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
