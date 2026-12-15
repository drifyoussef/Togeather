import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Footer.css";

const Footer: React.FC = () => {
  const { pathname } = useLocation();
  // La page de connexion occupe tout l'écran
  if (pathname === "/auth/login") return null;

  return (
    <footer className="tg-footer">
      <div className="tg-container tg-footer-inner">
        <p>© {new Date().getFullYear()} Togeather. Tous droits réservés.</p>
        <nav aria-label="Informations légales" className="tg-footer-links">
          <Link to="/cgv">Conditions générales de vente</Link>
          <Link to="/cgu">Conditions générales d’utilisation</Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
