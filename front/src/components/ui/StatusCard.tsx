import React from "react";
import "./ui.css";

interface StatusCardProps {
  icon: React.ReactNode;
  tone?: "soft" | "primary" | "danger" | "neutral";
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}

// Carte centrée des écrans système (email, paiement, suspension)
const StatusCard: React.FC<StatusCardProps> = ({ icon, tone = "soft", title, children, actions }) => (
  <div className="status-page">
    <section className="status-card" aria-labelledby="status-title">
      <span className={`status-icon tone-${tone}`}>{icon}</span>
      <h1 id="status-title" className="status-title">
        {title}
      </h1>
      {children && <div className="status-text">{children}</div>}
      {actions && <div className="status-actions">{actions}</div>}
    </section>
  </div>
);

export default StatusCard;
