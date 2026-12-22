import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

/**
 * Displays uploaded website logo from Admin Settings if configured,
 * otherwise renders the refined geometric Sawahel Masr | سواحل مصر emblem + wordmark.
 */
export default function BrandLogo({ variant = 'dark', subtitle, size = 'md', customHeight, placement }) {
  const { isAr } = useLanguage();
  const { settings } = useSiteSettings();
  const [imgFailed, setImgFailed] = useState(false);

  const isLight = variant === 'light';
  const strokeColor = isLight ? '#FFFFFF' : 'var(--color-primary)';
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 30 : 24;

  const savedHeaderH = Number(settings?.themeColors?.logoHeightHeader);
  const savedFooterH = Number(settings?.themeColors?.logoHeightFooter);
  const imgHeight =
    customHeight ||
    (placement === 'header' && savedHeaderH > 0
      ? savedHeaderH
      : placement === 'footer' && savedFooterH > 0
        ? savedFooterH
        : size === 'sm'
          ? 42
          : size === 'lg'
            ? 76
            : 58);

  const customLogo = settings?.logoUrl && !imgFailed ? settings.logoUrl : null;

  return (
    <span className="d-inline-flex align-items-center gap-2" style={{ lineHeight: 1 }}>
      {customLogo ? (
        <img
          src={customLogo}
          alt={isAr ? settings.siteNameAr || 'سواحل مصر' : settings.siteNameEn || 'Sawahel Masr'}
          style={{
            height: imgHeight,
            width: 'auto',
            maxWidth: placement === 'footer' ? 380 : placement === 'header' ? 300 : size === 'sm' ? 180 : 320,
            objectFit: 'contain',
          }}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <>
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M4 18.5C7 16 10.5 16 13.5 18.5C16.5 21 20 21 24 18"
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M5 13.5C8.5 10.5 12 10.5 15 13.5C17.5 15.8 20.5 15.8 23.5 13.5"
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="14" cy="7.5" r="2" fill={strokeColor} />
          </svg>

          <span className="d-flex flex-column">
            <span
              className="font-display"
              style={{
                color: strokeColor,
                fontSize: size === 'sm' ? '1.15rem' : size === 'lg' ? '1.65rem' : '1.38rem',
                fontWeight: isAr ? 700 : 500,
                letterSpacing: isAr ? '0' : '0.01em',
              }}
            >
              {isAr ? settings?.siteNameAr || 'سواحل مصر' : settings?.siteNameEn || 'Sawahel Masr'}
            </span>
            {subtitle && (
              <span
                style={{
                  fontSize: '0.58rem',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: isLight ? 'rgba(255,255,255,0.68)' : 'var(--color-muted)',
                  fontWeight: 600,
                  marginTop: 2,
                }}
              >
                {subtitle}
              </span>
            )}
          </span>
        </>
      )}
    </span>
  );
}
