import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import Swal from "../../utils/swal";
import PaypalPayment from "../PaypalPayment/PaypalPayment";
import "./Premium.css";
import { Check, HeartFill, Sparkle } from "../ui/Icons";

const PRICE = "2,99 €";

export default function Premium() {
  const [isPremium, setIsPremium] = useState<boolean | null>(null);

  const initialOptions = {
    clientId: "AaPgqVFDb-rCqMTXaqGIrs_eX06bN_c6MpKe4QB6qc-5rU1Q7OXi6m5-UOuOV04TMH5d2oTIYBA-YJks",
    currency: "EUR",
    intent: "capture",
  };

  // Statut premium
  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/auth/user`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((response) => response.json())
      .then((data) => setIsPremium(!!data.isPremium))
      .catch((error) => {
        console.error("Error fetching user data:", error);
        setIsPremium(false);
      });
  }, []);

  // Désinscription
  const handleUnsubscribe = async () => {
    const result = await Swal.fire({
      title: "Quitter Premium ?",
      text: "Vous perdrez les likes illimités.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Me désinscrire",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#B3361B",
    });
    if (!result.isConfirmed) return;
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/auth/unsubscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setIsPremium(false);
      Swal.fire({ title: "C’est fait", text: "Vous avez été désinscrit de Premium.", icon: "success" });
    } catch (error) {
      console.error("Error unsubscribing from premium:", error);
      Swal.fire({ title: "Erreur", text: "La désinscription a échoué. Réessayez.", icon: "error" });
    }
  };

  if (isPremium === null) return <p className="tg-loading">Chargement…</p>;

  if (isPremium) {
    return (
      <div className="premium">
        <div className="premium-inner">
          <section className="premium-hero">
            <span className="pill pill-accent">
              <Sparkle size={16} />
              Premium actif
            </span>
            <h1 className="premium-title">Merci de soutenir Togeather.</h1>
            <p className="premium-lead">
              Votre abonnement aide à faire vivre le site. Vous pouvez l’arrêter ici à tout moment.
            </p>
          </section>

          <section aria-labelledby="abonnement" className="card premium-card">
            <h2 id="abonnement" className="tg-section-title">
              Votre abonnement
            </h2>
            <dl className="premium-dl">
              <div>
                <dt>Statut</dt>
                <dd className="is-active">Actif</dd>
              </div>
              <div>
                <dt>Montant</dt>
                <dd>{PRICE}</dd>
              </div>
              <div>
                <dt>Avantage</dt>
                <dd>Likes illimités</dd>
              </div>
            </dl>
            <div className="premium-actions">
              <Link to="/" className="btn btn-primary">
                Découvrir des profils
              </Link>
              <button type="button" className="btn btn-danger-text" onClick={handleUnsubscribe}>
                Se désinscrire
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <PayPalScriptProvider options={initialOptions}>
      <div className="premium">
        <div className="premium-inner">
          <section className="premium-hero">
            <span className="pill pill-accent">
              <Sparkle size={16} />
              Premium
            </span>
            <h1 className="premium-title">Likez sans compter.</h1>
            <p className="premium-lead">
              Sans Premium, vous pouvez liker une seule personne. Passez à Premium pour multiplier les rencontres.
            </p>
          </section>

          <section aria-labelledby="offre" className="card premium-card">
            <div className="premium-offer-head">
              <h2 id="offre" className="tg-section-title">
                Togeather Premium
              </h2>
              <p className="premium-price">
                {PRICE}
              </p>
            </div>
            <ul className="premium-features">
              <li>
                <span className="premium-feature-icon">
                  <HeartFill size={16} />
                </span>
                Likes illimités
              </li>
              <li>
                <span className="premium-feature-icon">
                  <Check size={16} />
                </span>
                Plus de matchs, plus de repas partagés
              </li>
              <li>
                <span className="premium-feature-icon">
                  <Sparkle size={16} />
                </span>
                Vous soutenez le développement du site
              </li>
            </ul>
            <div className="premium-paypal">
              <PaypalPayment onSuccess={() => setIsPremium(true)} />
            </div>
            <p className="premium-note">
              Paiement sécurisé par PayPal. En payant, vous acceptez nos <Link to="/cgv">conditions générales de vente</Link>.
            </p>
          </section>
        </div>
      </div>
    </PayPalScriptProvider>
  );
}
