import React, { useState } from "react";
import "./Login.css";
import { Link, useNavigate } from "react-router-dom";
import { errorMessages, translateBackendError } from "../../utils/errorMessages";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Logo from "../ui/Logo";
import { Eye, EyeOff } from "../ui/Icons";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Email non confirmé (par défaut: false)
  const [emailNotConfirmed, setEmailNotConfirmed] = useState(false);
  const navigate = useNavigate();

  // Renvoyer l'email de confirmation
  const handleResendConfirmation = async () => {
    try {
      await fetch(`${process.env.REACT_APP_API_URL}/resend-confirmation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch (err) {
      console.error("Error:", err);
    }
    navigate("/confirm-email", { state: { email } });
  };

  // Gérer la soumission du formulaire
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setEmailNotConfirmed(false);
    setSubmitting(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();

          // Compte suspendu : page dédiée
          if (response.status === 403) {
            const banEnd = errorData.banEnd ? new Date(errorData.banEnd) : null;
            if (banEnd && banEnd <= new Date()) {
              setError("Votre suspension vient de se terminer. Reconnectez-vous.");
              return;
            }
            navigate("/banned", {
              state: {
                banReason: errorData.banReason,
                banEnd: errorData.banEnd,
                bannedMessage: errorData.bannedMessage,
              },
            });
            return;
          }

          setError(translateBackendError(errorData.message || errorMessages.loginError));
          if (errorData.emailNotConfirmed) {
            setEmailNotConfirmed(true);
          }
        } else {
          // Réponse non JSON (ex. erreur serveur HTML)
          const text = await response.text();
          console.error("Erreur serveur:", text);
          setError(errorMessages.serverError);
        }
      } else {
        // Connexion réussie
        const successData = await response.json();
        if (successData.token) {
          localStorage.setItem("token", successData.token);
          localStorage.setItem("currentUserId", successData.userId);
          localStorage.setItem("firstname", successData.firstname);
          navigate("/");
        }
      }
    } catch (err) {
      console.error("Error:", err);
      setError(errorMessages.loginError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login">
      <section className="login-panel">
        <Logo to="/connection" inverted />
        <div className="login-panel-text">
          <p className="login-panel-title">La table est mise. Il ne manque plus que vous.</p>
          <p className="login-panel-lead">
            Retrouvez vos matchs et vos conversations là où vous les avez laissés.
          </p>
        </div>
        <div className="login-panel-chips" aria-hidden="true">
          <span>Asiatique</span>
          <span>Pizza</span>
          <span>Burger</span>
          <span className="is-accent">Mexicain</span>
          <span>Glaces</span>
        </div>
      </section>

      <section className="login-form-side">
        <form id="loginForm" className="login-form" onSubmit={handleSubmit}>
          <div className="login-head">
            <h1 className="login-title">Se connecter</h1>
            <p className="tg-muted">
              Pas encore de compte ? <Link to="/auth/register">Inscrivez-vous</Link>
            </p>
          </div>

          <div className="field">
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              className="input"
              type="email"
              id="email"
              name="email"
              placeholder="vous@exemple.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password" className="field-label">
              Mot de passe
            </label>
            <div className="input-wrap">
              <input
                className="input"
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-action"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          {error && <ErrorMessage error={error} onClose={() => setError("")} />}

          {emailNotConfirmed && (
            <button type="button" className="btn btn-outline btn-block" onClick={handleResendConfirmation}>
              Renvoyer l’email de confirmation
            </button>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? "Connexion…" : "Se connecter"}
          </button>
          <p className="login-terms">
            En vous connectant, vous acceptez nos <Link to="/cgu">conditions d’utilisation</Link>.
          </p>
        </form>
      </section>
    </div>
  );
};

export default Login;
