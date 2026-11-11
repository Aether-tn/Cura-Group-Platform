import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  LayoutDashboard,
  Sparkles,
  Sprout,
  Waves,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const services = [
  {
    id: 'jardinage',
    number: '01',
    name: 'Jardinage',
    description: 'Un jardin soigné, vivant et prêt à profiter.',
    message: 'Très bon choix — parlons de votre jardin.',
    Icon: Sprout,
  },
  {
    id: 'piscine',
    number: '02',
    name: 'Piscine',
    description: 'Une eau limpide, une piscine sans souci.',
    message: 'Très bon choix — parlons de votre piscine.',
    Icon: Waves,
  },
  {
    id: 'nettoyage',
    number: '03',
    name: 'Nettoyage',
    description: 'Un intérieur propre, confortable et prêt à vivre.',
    message: 'Très bon choix — parlons de votre espace.',
    Icon: Sparkles,
  },
] as const;

export default function LandingPage() {
  const [selectedService, setSelectedService] = useState<(typeof services)[number]['id'] | null>(
    null
  );
  const selectedMessage = services.find((service) => service.id === selectedService)?.message;

  return (
    <main className="theme-jardin cura-landing">
      <div className="cura-landing__backdrop" aria-hidden="true" />
      <div className="cura-landing__shade" aria-hidden="true" />

      <div className="cura-landing__content">
        <header className="cura-header">
          <a className="cura-brand" href="/" aria-label="Cura Groupe, accueil">
            <span className="cura-brand__mark" aria-hidden="true">
              <img src="/cura-mark.png" alt="" />
            </span>
            <span className="cura-brand__wordmark">
              <strong>CURA</strong>
              <span>GROUPE</span>
            </span>
          </a>

          <nav className="cura-header__nav" aria-label="Navigation principale">
            <a className="cura-header__services" href="#services">
              Nos services <ArrowDownRight size={15} strokeWidth={1.7} aria-hidden="true" />
            </a>
            <Link className="cura-dashboard" to="/login">
              <LayoutDashboard size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>Tableau de bord</span>
              <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <Link className="cura-manager" to="/connexion/manager">
              <span>Espace manager</span>
              <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </nav>
        </header>

        <section className="cura-hero" aria-labelledby="cura-title">
          <div className="cura-hero__intro">
            <p className="cura-eyebrow">
              <span className="cura-eyebrow__dot" aria-hidden="true" />
              L’entretien extérieur, en toute sérénité
            </p>
            <h1 id="cura-title">
              Dehors,
              <br />
              tout est plus
              <br />
              <span>beau.</span>
            </h1>
            <p className="cura-hero__description">
              Jardin ou piscine, on en prend soin comme si c’était chez nous. Profitez de votre
              extérieur, on s’occupe du reste.
            </p>
          </div>

          <div className="cura-services" id="services">
            <p className="cura-services__label">Choisissez votre service</p>
            <div
              className="cura-services__choices"
              role="group"
              aria-label="Choisissez votre service"
            >
              {services.map(({ id, number, name, description, Icon }) => {
                const isSelected = selectedService === id;

                return (
                  <button
                    className={`cura-service${isSelected ? ' is-selected' : ''}`}
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedService(id)}
                  >
                    <span className="cura-service__top">
                      <span className="cura-service__icon" aria-hidden="true">
                        <Icon size={21} strokeWidth={1.45} />
                      </span>
                      <span className="cura-service__number">{number}</span>
                    </span>
                    <span className="cura-service__bottom">
                      <span>
                        <span className="cura-service__name">{name}</span>
                        <span className="cura-service__description">{description}</span>
                      </span>
                      <ArrowUpRight
                        className="cura-service__arrow"
                        size={18}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="cura-services__message" aria-live="polite" aria-atomic="true">
              {selectedMessage ?? 'Un espace impeccable, sans y penser.'}
            </p>
            {selectedService && (
              <Link className="cura-services__continue" to={`/connexion/${selectedService}`}>
                Continuer vers {services.find(({ id }) => id === selectedService)?.name}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        <footer className="cura-footer">
          <span>Le soin du détail, naturellement.</span>
          <span>À vos côtés, près de chez vous</span>
        </footer>
      </div>
    </main>
  );
}
