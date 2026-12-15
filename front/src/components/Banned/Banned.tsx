import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import StatusCard from "../ui/StatusCard";
import { Lock } from "../ui/Icons";
import { logout } from "../../utils/session";

interface BanInfo {
  banReason?: string;
  banEnd?: string;
  bannedMessage?: string;
}

const formatBanEnd = (value?: string) => {
  if (!value) return "";
  const d = new Date(value);
  return `${d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
};

// Compte suspendu
const Banned: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [info, setInfo] = useState<BanInfo | null>((location.state as BanInfo) || null);

  // Arrivée depuis l'application (et non depuis la connexion) : on relit les infos
  useEffect(() => {
    if (info) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${process.env.REACT_APP_API_URL}/auth/user`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => (response.status === 403 ? response.json() : null))
      .then((data) => data && setInfo(data))
      .catch((error) => console.error("Error fetching ban info:", error));
  }, [info]);

  return (
    <StatusCard
      icon={<Lock size={30} />}
      tone="neutral"
      title="Votre compte est suspendu"
      actions={
        <>
          <a href="mailto:togeathercontact@gmail.com" className="btn btn-dark">
            Contacter le support
          </a>
          <button type="button" className="btn btn-link" onClick={() => logout(navigate)}>
            Se déconnecter
          </button>
        </>
      }
    >
      <p>
        L’équipe de modération a suspendu votre accès à Togeather. Si vous pensez qu’il s’agit d’une erreur,
        écrivez-nous.
      </p>
      {info?.banReason && (
        <p>
          <strong>Raison :</strong> {info.banReason}
        </p>
      )}
      {info?.bannedMessage && (
        <p>
          <strong>Message signalé :</strong> « {info.bannedMessage} »
        </p>
      )}
      {info?.banEnd && (
        <p>
          <strong>Fin de la suspension :</strong> {formatBanEnd(info.banEnd)}
        </p>
      )}
    </StatusCard>
  );
};

export default Banned;
