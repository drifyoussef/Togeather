import React from "react";
import { Link } from "react-router-dom";
import StatusCard from "../ui/StatusCard";
import { CreditCard } from "../ui/Icons";

export default function Cancel() {
  return (
    <StatusCard
      icon={<CreditCard size={30} />}
      tone="danger"
      title="Paiement annulé"
      actions={
        <>
          <Link to="/premium" className="btn btn-primary">
            Réessayer
          </Link>
          <Link to="/" className="btn btn-link">
            Plus tard
          </Link>
        </>
      }
    >
      <p>Le paiement n’a pas abouti. Vous pouvez réessayer quand vous voulez.</p>
    </StatusCard>
  );
}
