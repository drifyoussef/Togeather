import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "../../utils/swal";
import StatusCard from "../ui/StatusCard";
import { Mail } from "../ui/Icons";

const ConfirmEmail: React.FC<{ data?: { message: string } }> = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = (location.state as { email?: string } | null)?.email || "";
  const [resent, setResent] = useState(false);

  // Lien reçu par email : /confirm-email?token=...
  useEffect(() => {
    const token = new URLSearchParams(location.search).get("token");
    if (!token) return;

    fetch(`${process.env.REACT_APP_API_URL}/account/verify/${token}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message === "Email confirmed successfully") {
          Swal.fire({ icon: "success", title: "Email confirmé", text: "Votre compte est activé, vous pouvez vous connecter." });
          navigate("/auth/login");
        } else {
          Swal.fire({ icon: "error", title: "Erreur", text: data.message });
        }
      })
      .catch((error) => {
        console.error("Error during fetch:", error);
        Swal.fire({
          icon: "error",
          title: "Erreur",
          text: "Une erreur est survenue lors de la confirmation de l’email.",
        });
      });
  }, [location, navigate]);

  const handleResend = async () => {
    if (!email) return;
    try {
      await fetch(`${process.env.REACT_APP_API_URL}/resend-confirmation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResent(true);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  return (
    <StatusCard
      icon={<Mail size={30} />}
      tone="soft"
      title="Vérifiez votre boîte mail"
      actions={
        <>
          {email && (
            <button type="button" className="btn btn-outline" onClick={handleResend} disabled={resent}>
              {resent ? "Email renvoyé" : "Renvoyer l’email"}
            </button>
          )}
          <Link to="/auth/login" className="btn btn-link">
            {email ? "Modifier l’adresse" : "Retour à la connexion"}
          </Link>
        </>
      }
    >
      <p>
        Nous avons envoyé un lien{" "}
        {email ? (
          <>
            à <strong>{email}</strong>
          </>
        ) : (
          "à votre adresse"
        )}
        . Cliquez dessus pour activer votre compte. Rien reçu ? Regardez dans vos spams.
      </p>
    </StatusCard>
  );
};

export default ConfirmEmail;
