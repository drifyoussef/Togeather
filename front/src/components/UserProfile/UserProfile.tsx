import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { UserModel } from "../../models/User.model";
import Swal from "../../utils/swal";
import "./UserProfile.css";
import Avatar from "../ui/Avatar";
import { ArrowLeft, CategoryIcon, Chat, Heart, HeartFill, Users } from "../ui/Icons";
import { passionsList, seekLabel } from "../../utils/display";
import { useMyMessages } from "../../hooks/useMyMessages";

type ProfileUser = UserModel & { likedBy?: string[]; mutualMatches?: string[] };

const UserProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(false);
  const me = localStorage.getItem("currentUserId");
  const { lastByUser } = useMyMessages();

  const isMatch = !!(user && me && (user.mutualMatches || []).map(String).includes(me));
  const last = id ? lastByUser[id] : undefined;

  // Liker / ne plus liker
  const sendLike = async (value: boolean) => {
    setBusy(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/auth/users/${id}/like`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ liked: value, currentUserId: me }),
      });
      if (response.status === 403) {
        const data = await response.json().catch(() => ({}));
        const result = await Swal.fire({
          icon: "info",
          title: "Limite de likes atteinte",
          text: data.message || "Passez à Premium pour liker sans limite.",
          showCancelButton: true,
          confirmButtonText: "Découvrir Premium",
          cancelButtonText: "Plus tard",
        });
        if (result.isConfirmed) navigate("/premium");
        return;
      }
      const data = await response.json();
      setLiked(!!data.liked);
      setReload((r) => !r);
      if (value && data.isMutual) {
        Swal.fire({
          icon: "success",
          title: "C’est un match !",
          text: `Vous et ${user?.firstname} vous êtes likés mutuellement.`,
          confirmButtonText: "Envoyer un message",
          showCancelButton: true,
          cancelButtonText: "Plus tard",
        }).then((r) => r.isConfirmed && navigate(`/messages/${id}`));
      }
    } catch (error) {
      console.error("Error updating like:", error);
    } finally {
      setBusy(false);
    }
  };

  // Profil affiché
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!id || !me) return;
    fetch(`${process.env.REACT_APP_API_URL}/auth/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      method: "GET",
    })
      .then((response) => response.json())
      .then((data) => {
        setUser(data);
        setLiked((data.likedBy || []).map(String).includes(me));
      })
      .catch((error) => console.error("Error fetching user details:", error));
  }, [id, me, reload]);

  // Conversation supprimée depuis la messagerie
  useEffect(() => {
    const handleForceUnlike = () => {
      setLiked(false);
      setReload((r) => !r);
    };
    window.addEventListener("forceUnlike", handleForceUnlike);
    return () => window.removeEventListener("forceUnlike", handleForceUnlike);
  }, []);

  if (!user) return <p className="tg-loading">Chargement du profil…</p>;

  const passions = passionsList(user.passions);
  const isMe = user._id === me;

  return (
    <div className="uprofile">
      <div className="uprofile-inner">
        <button type="button" className="uprofile-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          Retour
        </button>

        <div className="uprofile-layout">
          <section className="uprofile-id">
            <Avatar firstname={user.firstname} name={user.name} imageUrl={user.imageUrl} size={160} fontSize={56} />
            <div>
              <h1 className="uprofile-name">
                {user.firstname} {user.name}
              </h1>
              <p className="uprofile-sub">
                {user.age} ans{user.job ? ` · ${user.job}` : ""}
              </p>
            </div>
            {isMatch && (
              <span className="pill pill-match">
                <HeartFill size={16} />
                Vous avez matché
              </span>
            )}
            {!isMe && (
              <div className="uprofile-actions">
                {isMatch && (
                  <Link to={`/messages/${user._id}`} className="btn btn-primary btn-lg btn-block">
                    <Chat size={20} />
                    Envoyer un message
                  </Link>
                )}
                <button
                  type="button"
                  aria-pressed={liked}
                  className={`btn btn-lg btn-block ${liked ? "btn-outline" : isMatch ? "btn-outline" : "btn-primary"}`}
                  onClick={() => sendLike(!liked)}
                  disabled={busy}
                >
                  {liked ? <HeartFill size={20} /> : <Heart size={20} />}
                  {liked ? "Liké" : "Liker"}
                </button>
              </div>
            )}
          </section>

          <div className="uprofile-details">
            <section className="card uprofile-card">
              <h2 className="tg-section-title">À table</h2>
              <div className="uprofile-facts">
                <div className="uprofile-fact is-primary">
                  <span className="uprofile-fact-icon">
                    <CategoryIcon category={user.favoriteCategory} size={22} />
                  </span>
                  <div>
                    <p className="uprofile-fact-label">Cuisine préférée</p>
                    <p className="uprofile-fact-value">{user.favoriteCategory}</p>
                  </div>
                </div>
                <div className="uprofile-fact">
                  <span className="uprofile-fact-icon">
                    <Users size={22} />
                  </span>
                  <div>
                    <p className="uprofile-fact-label">Souhaite rencontrer</p>
                    <p className="uprofile-fact-value">{seekLabel(user.preferredGender)}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="card uprofile-card">
              <h2 className="tg-section-title">Passions</h2>
              {passions.length > 0 ? (
                <div className="uprofile-passions">
                  {passions.map((p) => (
                    <span key={p} className="pill pill-neutral">
                      {p}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="tg-muted">Pas encore de passions renseignées.</p>
              )}
            </section>

            {isMatch && (
              <section className="uprofile-conv">
                <div className="uprofile-conv-text">
                  <span className="uprofile-conv-icon">
                    <Chat size={22} />
                  </span>
                  <div>
                    <p className="uprofile-conv-title">{last ? "Dernier message" : "Nouveau match"}</p>
                    <p className="uprofile-conv-sub">
                      {last
                        ? `${last.sender?._id === me ? "Vous : " : ""}${last.content}`
                        : `Dites bonjour à ${user.firstname} et proposez un repas.`}
                    </p>
                  </div>
                </div>
                <Link to={`/messages/${user._id}`} className="btn btn-white btn-sm">
                  Voir la conversation
                </Link>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
