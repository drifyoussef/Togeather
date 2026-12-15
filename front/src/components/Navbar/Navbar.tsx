import React, { useMemo } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./Navbar.css";
import Logo from "../ui/Logo";
import Avatar from "../ui/Avatar";
import { useFetchUsers } from "../../hooks/useFetchUsers";
import { useMyMessages } from "../../hooks/useMyMessages";

// Pages sans en-tête applicatif
const VISITOR_PATHS = ["/connection", "/confirm-email"];

const Navbar: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;
  const hasToken = !!localStorage.getItem("token");

  // La page de connexion a son propre logo dans le panneau de gauche
  if (path === "/auth/login") return null;

  if (path === "/auth/register") {
    return (
      <header className="tg-header is-plain">
        <div className="tg-container tg-header-inner">
          <Logo to="/connection" />
          <p className="tg-header-note">
            Déjà inscrit ? <Link to="/auth/login">Se connecter</Link>
          </p>
        </div>
      </header>
    );
  }

  const isVisitor =
    VISITOR_PATHS.includes(path) ||
    (!hasToken && (path === "/cgu" || path === "/cgv"));

  if (isVisitor) {
    return (
      <header className="tg-header">
        <nav aria-label="Navigation principale" className="tg-container tg-header-inner">
          <Logo to="/connection" />
          <div className="tg-header-actions">
            <Link to="/auth/login" className="btn btn-sm tg-header-link">
              Se connecter
            </Link>
            <Link to="/auth/register" className="btn btn-sm btn-primary">
              Créer un compte
            </Link>
          </div>
        </nav>
      </header>
    );
  }

  return <AppHeader />;
};

// En-tête des pages connectées
const AppHeader: React.FC = () => {
  const { mutualMatches, currentUser } = useFetchUsers();
  const { lastByUser, loaded } = useMyMessages();

  // Nouveaux matchs : personnes avec qui aucun message n'a encore été échangé
  const newMatches = useMemo(
    () => (loaded ? mutualMatches.filter((u) => !lastByUser[u._id]).length : 0),
    [mutualMatches, lastByUser, loaded]
  );

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `tg-tab ${isActive ? "is-active" : ""}`;

  return (
    <header className="tg-header">
      <nav aria-label="Navigation principale" className="tg-container tg-header-inner">
        <Logo to="/" />
        <div className="tg-tabs">
          <NavLink to="/" end className={tabClass}>
            Découvrir
          </NavLink>
          <NavLink to="/browse" className={tabClass}>
            Parcourir
          </NavLink>
          <NavLink to="/messages" className={tabClass}>
            Messages
            {newMatches > 0 && (
              <span className="tg-tab-badge" aria-label={`${newMatches} nouveaux matchs`}>
                {newMatches}
              </span>
            )}
          </NavLink>
          <NavLink to="/premium" className={tabClass}>
            Premium
          </NavLink>
        </div>
        <NavLink
          to="/profile"
          aria-label="Mon profil"
          className={({ isActive }) => `tg-header-avatar ${isActive ? "is-active" : ""}`}
        >
          <Avatar
            firstname={currentUser?.firstname}
            name={currentUser?.name}
            imageUrl={currentUser?.imageUrl}
            size={44}
          />
        </NavLink>
      </nav>
    </header>
  );
};

export default Navbar;
