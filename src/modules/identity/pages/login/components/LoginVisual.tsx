import { useTranslation } from 'react-i18next';

export default function LoginVisual() {
  const { t } = useTranslation();

  return (
    <section
      className="cura-login__visual"
      style={{ backgroundImage: 'url("/jardinage-login.png")' }}
    >
      <div className="cura-login__visual-shade" aria-hidden="true" />
      <svg
        className="cura-login__wave"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 62C190 18 370 10 650 31C930 52 1160 76 1440 62V100H0V62Z" />
      </svg>
      <svg
        className="cura-login__desktop-wave"
        viewBox="0 0 100 800"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M70 0C58 95 48 195 47 310C45 430 51 535 57 625C61 700 64 760 64 800H100V0Z" />
      </svg>
      <div className="cura-login__copy">
        <p className="cura-login__desktop-eyebrow">{t('identity.login.desktopTagline')}</p>
        <p className="cura-login__tagline">{t('identity.login.tagline')}</p>
        <p className="cura-login__visual-caption">{t('identity.login.gardenVisualCaption')}</p>
      </div>
    </section>
  );
}
