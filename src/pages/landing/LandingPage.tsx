import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <main className="theme-jardin cura-landing">
      <div className="cura-landing__backdrop" aria-hidden="true" />
      <div className="cura-landing__shade" aria-hidden="true" />

      <div className="cura-landing__content">
        <header className="cura-header">
          <div className="cura-brand" aria-label="CURA Groupe">
            <span className="cura-brand__mark" aria-hidden="true">
              <img src="/cura-mark.png" alt="" />
            </span>
            <span className="cura-brand__wordmark">
              <strong>CURA</strong>
              <span>GROUPE</span>
            </span>
          </div>
          <p className="cura-header__signature">LE SOIN DU DÉTAIL, NATURELLEMENT</p>
        </header>

        <section className="cura-hero" aria-labelledby="cura-title">
          <div className="cura-hero__intro">
            <p className="cura-eyebrow">
              <span className="cura-eyebrow__dot" aria-hidden="true" />
              SERVICES DE PROXIMITÉ · DEPUIS 2012
            </p>
            <h1 id="cura-title">
              <span className="cura-hero__headline-line">Votre lieu de vie,</span>
              <span className="cura-hero__headline-line cura-hero__headline-line--accent">
                notre attention.
              </span>
            </h1>
            <p className="cura-hero__description">
              Jardin, piscine et intérieur : nous prenons soin de chaque espace pour vous offrir
              plus de temps, de confort et de sérénité.
            </p>
            <Link className="cura-login-cta" to="/login">
              <span>Connexion temporaire</span>
              <span className="cura-login-cta__icon" aria-hidden="true">
                <ArrowUpRight size={19} strokeWidth={1.7} />
              </span>
            </Link>
            <p className="cura-hero__note">Accédez à votre espace personnel</p>
          </div>

          <div className="cura-hero__visual" aria-hidden="true">
            <span className="cura-hero__visual-kicker">L’ART DE PRENDRE SOIN</span>
            <span className="cura-hero__visual-title">
              Un quotidien
              <br />
              plus serein.
            </span>
            <span className="cura-hero__visual-index">CURA GROUPE · 01 / 01</span>
          </div>
        </section>

        <footer className="cura-footer">
          <span>JARDIN · PISCINE · INTÉRIEUR</span>
          <span>À vos côtés, près de chez vous</span>
        </footer>
      </div>
    </main>
  );
}
