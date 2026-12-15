import React from "react";
import { Link } from "react-router-dom";
import StatusCard from "../ui/StatusCard";
import { Check } from "../ui/Icons";

export default function Success() {
  return (
    <StatusCard
      icon={<Check size={30} />}
      tone="primary"
      title="Bienvenue dans Premium"
      actions={
        <>
          <Link to="/" className="btn btn-primary">
            Retour à l’accueil
          </Link>
          <Link to="/premium" className="btn btn-link">
            Voir mon abonnement
          </Link>
        </>
      }
    >
      <p>Paiement confirmé, merci pour votre soutien. Votre abonnement est actif dès maintenant.</p>
    </StatusCard>
  );
}
