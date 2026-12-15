import React from "react";
import { Link } from "react-router-dom";
import "./Connection.css";
import { ArrowRight, CATEGORIES, CategoryIcon, Close, HeartFill } from "../ui/Icons";

const STEPS = [
  {
    title: "Choisissez votre cuisine",
    text: "Asiatique, pizza, burger… Indiquez ce qui vous fait envie et ce qui vous passionne.",
  },
  {
    title: "Matchez",
    text: "Likez les profils qui partagent vos goûts. Quand c’est réciproque, la conversation s’ouvre.",
  },
  {
    title: "Partagez un repas",
    text: "Fixez un jour et un lieu, puis retrouvez-vous à table.",
  },
];

// Accueil visiteur
export default function Connexion() {
  return (
    <div className="landing">
      <div className="tg-container">
        <section className="landing-hero">
          <div className="landing-hero-text">
            <span className="pill pill-soft">Mangeons ensemble</span>
            <h1 className="landing-title">Rencontrez des gens autour d’un bon repas.</h1>
            <p className="landing-lead">
              Dites-nous ce qui vous fait envie, matchez avec des personnes qui ont les mêmes goûts
              et organisez votre prochain repas à deux.
            </p>
            <div className="landing-ctas">
              <Link to="/auth/register" className="btn btn-primary btn-lg">
                Commencer
                <ArrowRight size={18} />
              </Link>
              <Link to="/auth/login" className="btn btn-outline btn-lg">
                J’ai déjà un compte
              </Link>
            </div>
          </div>

          {/* Illustration : exemple de carte profil */}
          <div className="landing-visual" aria-hidden="true">
            <div className="landing-back is-left" />
            <div className="landing-back is-right" />
            <div className="landing-card">
              <div className="landing-card-photo">
                ED
                <span className="landing-card-tag">Envie d’asiatique</span>
              </div>
              <div className="landing-card-body">
                <div>
                  <p className="landing-card-name">Emma, 25 ans</p>
                  <p className="tg-muted">Graphiste</p>
                </div>
                <div className="landing-card-actions">
                  <span className="landing-pass">
                    <Close size={22} />
                  </span>
                  <span className="landing-like">
                    <HeartFill size={28} />
                  </span>
                </div>
              </div>
            </div>
            <div className="landing-toast">
              <div className="landing-toast-faces">
                <span className="face is-lm">LM</span>
                <span className="face is-ed">ED</span>
              </div>
              <div>
                <p className="landing-toast-title">C’est un match !</p>
                <p className="landing-toast-sub">Samedi · 12h30 · Ramen</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="etapes" className="landing-section">
          <h2 id="etapes" className="landing-h2">
            Comment ça marche
          </h2>
          <div className="landing-steps">
            {STEPS.map((step, i) => (
              <div key={step.title} className="landing-step">
                <span className="landing-step-num">{i + 1}</span>
                <h3>{step.title}</h3>
                <p className="tg-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="envies" className="landing-section">
          <h2 id="envies" className="landing-h2">
            Une envie ? Commencez par là.
          </h2>
          <div className="landing-cravings">
            {CATEGORIES.map((c) => (
              <Link key={c} to="/auth/register" className="landing-craving">
                <span className="landing-craving-icon">
                  <CategoryIcon category={c} size={18} />
                </span>
                {c}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
