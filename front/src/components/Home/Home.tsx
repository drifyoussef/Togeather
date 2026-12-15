import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Home.css";
import Swal from "../../utils/swal";
import { useFetchUsers } from "../../hooks/useFetchUsers";
import { useMyMessages } from "../../hooks/useMyMessages";
import { UserModel } from "../../models/User.model";
import Avatar from "../ui/Avatar";
import { CategoryIcon, Close, HeartFill, cravingLabel } from "../ui/Icons";
import { seekLabel } from "../../utils/display";

const SKIPPED_KEY = "tg-skipped";
const SWIPE_THRESHOLD = 110;
const EXIT_MS = 280;

const readSkipped = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(SKIPPED_KEY) || "[]");
  } catch {
    return [];
  }
};

// Découvrir : une suggestion à la fois
export default function Home() {
  const navigate = useNavigate();
  const { users, currentUser, mutualMatches } = useFetchUsers();
  const { lastByUser, loaded: messagesLoaded } = useMyMessages();
  const me = localStorage.getItem("currentUserId");

  const [skipped, setSkipped] = useState<string[]>(readSkipped);
  const [liked, setLiked] = useState<string[]>([]);
  const [toast, setToast] = useState<{ text: string; matchId?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [leaving, setLeaving] = useState<"left" | "right" | null>(null);
  const dragStart = useRef<number | null>(null);

  const loading = !currentUser || users.length === 0;

  // Profils à proposer, ceux qui partagent la même cuisine d'abord
  const candidates = useMemo(() => {
    if (!currentUser || !me) return [];
    const pref = currentUser.preferredGender;
    const matched = new Set<string>((currentUser.mutualMatches || []).map(String));
    return users
      .filter(
        (u) =>
          u._id !== me &&
          !u.isBanned &&
          (pref === "both" || u.userGender === pref) &&
          !matched.has(u._id) &&
          !((u as any).likedBy || []).map(String).includes(me) &&
          !liked.includes(u._id)
      )
      .sort(
        (a, b) =>
          Number(b.favoriteCategory === currentUser.favoriteCategory) -
          Number(a.favoriteCategory === currentUser.favoriteCategory)
      );
  }, [users, currentUser, me, liked]);

  const queue = candidates.filter((u) => !skipped.includes(u._id));
  const current: UserModel | undefined = queue[0];
  const next: UserModel | undefined = queue[1];
  const seen = candidates.length - queue.length;

  // La carte part hors de l'écran ; la suivante est une nouvelle carte (key), elle ne revient pas du bord
  const animateOut = (direction: "left" | "right") =>
    new Promise<void>((resolve) => {
      setLeaving(direction);
      window.setTimeout(resolve, EXIT_MS);
    });

  const resetCard = () => {
    setLeaving(null);
    setDragX(0);
    setBusy(false);
  };

  const pass = async () => {
    if (!current || busy) return;
    const id = current._id;
    setBusy(true);
    setToast(null);
    await animateOut("left");
    setSkipped((prev) => {
      const updated = [...prev, id];
      sessionStorage.setItem(SKIPPED_KEY, JSON.stringify(updated));
      return updated;
    });
    resetCard();
  };

  const like = async () => {
    if (!current || busy) return;
    const target = current;
    const unlike = () => setLiked((prev) => prev.filter((id) => id !== target._id));
    setBusy(true);
    setToast(null);

    // La requête part pendant que la carte s'en va : pas d'attente avant l'animation
    const request = fetch(`${process.env.REACT_APP_API_URL}/auth/users/${target._id}/like`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ liked: true, currentUserId: me }),
    }).then(
      async (response) => ({ response, data: await response.json().catch(() => ({})) }),
      (error) => ({ error })
    );

    await animateOut("right");
    setLiked((prev) => [...prev, target._id]);
    resetCard();

    const result = await request;
    if ("error" in result || (!result.response.ok && result.response.status !== 403)) {
      console.error("Error liking user:", "error" in result ? result.error : result.response.status);
      unlike(); // le profil revient pour pouvoir réessayer
      setToast({ text: "Le like n’a pas pu être envoyé. Réessayez." });
      return;
    }
    const { response, data } = result;

    if (response.status === 403) {
      unlike();
      const choice = await Swal.fire({
        icon: "info",
        title: "Limite de likes atteinte",
        text: data.message || "Passez à Premium pour liker sans limite.",
        showCancelButton: true,
        confirmButtonText: "Découvrir Premium",
        cancelButtonText: "Plus tard",
      });
      if (choice.isConfirmed) navigate("/premium");
      return;
    }

    setToast(
      data.isMutual
        ? { text: `C’est un match avec ${target.firstname} !`, matchId: target._id }
        : { text: `Vous avez liké ${target.firstname}. Si c’est réciproque, la conversation s’ouvrira.` }
    );
  };

  const restart = () => {
    setSkipped([]);
    sessionStorage.removeItem(SKIPPED_KEY);
    setToast(null);
  };

  // Glisser la carte (souris ou doigt)
  const onPointerDown = (e: React.PointerEvent) => {
    if (busy || (e.target as HTMLElement).closest("a, button")) return;
    dragStart.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    setDragX(e.clientX - dragStart.current);
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (dragX > SWIPE_THRESHOLD) like();
    else if (dragX < -SWIPE_THRESHOLD) pass();
    else setDragX(0);
  };

  const cardStyle: React.CSSProperties = leaving
    ? {
        transform: `translateX(${leaving === "right" ? 150 : -150}%) rotate(${leaving === "right" ? 18 : -18}deg)`,
        opacity: 0,
        transition: `transform ${EXIT_MS}ms ease-in, opacity ${EXIT_MS}ms ease-in`,
      }
    : {
        transform: `translateX(${dragX}px) rotate(${dragX / 22}deg)`,
        transition: dragStart.current === null ? "transform 0.2s ease" : "none",
      };

  // Colonne de droite
  const conversations = mutualMatches
    .map((u) => ({ user: u, last: lastByUser[u._id] }))
    .sort((a, b) => {
      if (!a.last && !b.last) return 0;
      if (!a.last) return -1; // nouveaux matchs en premier
      if (!b.last) return 1;
      return new Date(b.last.createdAt).getTime() - new Date(a.last.createdAt).getTime();
    });
  const latest = conversations.find((c) => c.last);

  return (
    <div className="discover">
      <div className="tg-container discover-layout">
        <section aria-label="Profil suggéré" className="discover-main">
          {loading ? (
            <p className="tg-loading">Chargement des suggestions…</p>
          ) : current ? (
            <>
              <p className="discover-count">
                Suggestion {seen + 1} sur {candidates.length} · selon vos goûts
              </p>
              <div className="discover-stack">
                {next && <div aria-hidden="true" className="discover-next" />}
                <article
                  key={current._id}
                  className="discover-card"
                  style={cardStyle}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  <div className="discover-photo">
                    <Avatar
                      firstname={current.firstname}
                      name={current.name}
                      imageUrl={current.imageUrl}
                      shape="fill"
                      fontSize={120}
                    />
                    <span className="discover-craving">
                      <CategoryIcon category={current.favoriteCategory} size={16} />
                      {cravingLabel(current.favoriteCategory)}
                    </span>
                    {(leaving === "right" || (!leaving && dragX > 40)) && (
                      <span className="discover-stamp is-like">J’aime</span>
                    )}
                    {(leaving === "left" || (!leaving && dragX < -40)) && (
                      <span className="discover-stamp is-pass">Passer</span>
                    )}
                  </div>
                  <div className="discover-body">
                    <div>
                      <h1 className="discover-name">
                        {current.firstname}, {current.age} ans
                      </h1>
                      <p className="discover-job">{current.job}</p>
                    </div>
                    <div className="discover-tags">
                      <span className="pill pill-soft">Cherche : {seekLabel(current.preferredGender).toLowerCase()}</span>
                      <Link to={`/profile/${current._id}`} className="discover-more">
                        Voir le profil
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
              <div className="discover-actions">
                <button type="button" className="discover-pass" onClick={pass} aria-label={`Passer ${current.firstname}`} disabled={busy}>
                  <Close size={26} />
                </button>
                <button type="button" className="discover-like" onClick={like} aria-label={`Liker ${current.firstname}`} disabled={busy}>
                  <HeartFill size={34} />
                </button>
              </div>
              <p className="discover-hint">Glissez la carte ou utilisez les boutons</p>
            </>
          ) : (
            <div className="discover-done">
              <span className="discover-done-icon">
                <CategoryIcon category={currentUser?.favoriteCategory || "Asiatique"} size={34} />
              </span>
              <h1 className="discover-done-title">Vous avez vu tout le monde</h1>
              <p className="tg-muted">
                Revenez plus tard pour de nouvelles suggestions, ou parcourez les profils par cuisine.
              </p>
              <div className="discover-done-actions">
                <Link to="/browse" className="btn btn-primary">
                  Parcourir
                </Link>
                {skipped.length > 0 && (
                  <button type="button" className="btn btn-outline" onClick={restart}>
                    Revoir les suggestions
                  </button>
                )}
              </div>
            </div>
          )}

          {toast && (
            <p role="status" className="discover-toast">
              {toast.text}
              {toast.matchId && (
                <Link to={`/messages/${toast.matchId}`} className="discover-toast-link">
                  Écrire
                </Link>
              )}
            </p>
          )}
        </section>

        <aside className="discover-aside">
          {latest ? (
            <section aria-labelledby="derniere" className="discover-latest">
              <p id="derniere" className="discover-latest-label">
                Dernière conversation
              </p>
              <p className="discover-latest-title">Avec {latest.user.firstname}</p>
              <p className="discover-latest-text">
                {latest.last!.sender?._id === me ? "Vous : " : ""}
                {latest.last!.content}
              </p>
              <Link to={`/messages/${latest.user._id}`} className="btn btn-white btn-sm">
                Ouvrir la conversation
              </Link>
            </section>
          ) : (
            <section className="discover-latest">
              <p className="discover-latest-label">Votre prochain repas</p>
              <p className="discover-latest-title">Likez un profil pour commencer</p>
              <p className="discover-latest-text">Quand c’est réciproque, la conversation s’ouvre ici.</p>
            </section>
          )}

          <section aria-labelledby="matchs" className="discover-matches">
            <div className="discover-matches-head">
              <h2 id="matchs">Vos matchs</h2>
              {conversations.length > 0 && <Link to="/messages">Tout voir</Link>}
            </div>
            {conversations.length === 0 ? (
              <p className="tg-muted discover-empty">Pas encore de match. Continuez à découvrir des profils.</p>
            ) : (
              conversations.slice(0, 5).map(({ user, last }) => (
                <Link key={user._id} to={`/messages/${user._id}`} className="discover-match">
                  <Avatar firstname={user.firstname} name={user.name} imageUrl={user.imageUrl} size={44} />
                  <span className="discover-match-text">
                    <span className="discover-match-name">{user.firstname}</span>
                    <span className="discover-match-last">
                      {last
                        ? `${last.sender?._id === me ? "Vous : " : ""}${last.content}`
                        : messagesLoaded
                        ? "Nouveau match"
                        : "…"}
                    </span>
                  </span>
                  {!last && messagesLoaded && <span className="dot-new" aria-label="Nouveau" />}
                </Link>
              ))
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
