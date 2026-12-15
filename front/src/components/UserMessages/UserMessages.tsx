import React, { useEffect, useMemo, useRef, useState } from "react";
import "./UserMessages.css";
import { Link, useNavigate, useParams } from "react-router-dom";
import io from "socket.io-client";
import Swal from "../../utils/swal";
import { useFetchUsers } from "../../hooks/useFetchUsers";
import { useMyMessages, ChatMessage } from "../../hooks/useMyMessages";
import { UserModel } from "../../models/User.model";
import Avatar from "../ui/Avatar";
import { ArrowLeft, Chat, Flag, Search, Send, Trash } from "../ui/Icons";
import { formatDayLabel, formatShortDate, formatTime } from "../../utils/display";

// Socket.io écoute à la racine du serveur, pas sous /api (sinon "/api" serait pris pour un namespace)
const socketUrl = (process.env.REACT_APP_API_URL || "http://localhost:4000").replace(/\/api\/?$/, "");
const socket = io(socketUrl, {
  withCredentials: true,
  autoConnect: true,
  transports: ["polling", "websocket"],
  forceNew: true,
  path: "/socket.io",
});

socket.on("connect_error", (error) => {
  console.error("Erreur de connexion Socket:", error.message);
});

const isBetween = (m: ChatMessage, a?: string | null, b?: string | null) =>
  (m.sender?._id === a && m.receiver?._id === b) || (m.sender?._id === b && m.receiver?._id === a);

const MOBILE_QUERY = "(max-width: 860px)";

export default function UserMessages() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { mutualMatches } = useFetchUsers();
  const { lastByUser, loaded: previewsLoaded } = useMyMessages();
  const me = localStorage.getItem("currentUserId");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [displayedMatches, setDisplayedMatches] = useState<UserModel[]>([]);
  const [matchesReady, setMatchesReady] = useState(false);
  const [isFetchingMessages, setIsFetchingMessages] = useState(true);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayedMatches(mutualMatches);
    if (mutualMatches.length > 0) setMatchesReady(true);
  }, [mutualMatches]);

  // Les matchs peuvent être vides pour de vrai : on arrête d'attendre après un court délai
  useEffect(() => {
    const t = window.setTimeout(() => setMatchesReady(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const selectedUser = displayedMatches.find((u) => u._id === id) || null;

  // Messages de la conversation ouverte + réception en temps réel
  useEffect(() => {
    if (!id) {
      setMessages([]);
      setIsFetchingMessages(false);
      return;
    }
    socket.connect();
    if (me) socket.emit("join", me);

    let cancelled = false;
    setMessages([]); // ne pas garder les messages de la conversation précédente
    setIsFetchingMessages(true);
    fetch(`${process.env.REACT_APP_API_URL}/messages/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((response) => response.json())
      .then((data: ChatMessage[]) => {
        if (!cancelled) setMessages(data.filter((m) => isBetween(m, id, me)));
      })
      .catch((error) => console.error("Error fetching messages:", error))
      .finally(() => !cancelled && setIsFetchingMessages(false));

    socket.on("receiveMessage", (message: ChatMessage) => {
      if (isBetween(message, id, me)) {
        setMessages((prev) => (prev.some((m) => m._id === message._id) ? prev : [...prev, message]));
      }
    });

    return () => {
      cancelled = true;
      socket.off("receiveMessage");
    };
  }, [id, me]);

  // Sur ordinateur, ouvrir directement la conversation la plus récente
  const sortedMatches = useMemo(() => {
    // Dernier message réel de chaque conversation : aperçu chargé au départ, ou message plus récent
    // échangé ici. On ne garde que les messages entre moi et cette personne, pour qu'un message
    // d'une autre conversation encore affichée ne fasse pas remonter un match au changement.
    const time = (m?: ChatMessage) => (m ? new Date(m.createdAt).getTime() : -Infinity);
    const lastFor = (userId: string) =>
      messages
        .filter((m) => isBetween(m, userId, me))
        .reduce<ChatMessage | undefined>((latest, m) => (time(m) > time(latest) ? m : latest), lastByUser[userId]);
    return displayedMatches
      .map((u) => ({ user: u, last: lastFor(u._id) }))
      .sort((a, b) => {
        if (!a.last && !b.last) return 0;
        if (!a.last) return 1;
        if (!b.last) return -1;
        return new Date(b.last.createdAt).getTime() - new Date(a.last.createdAt).getTime();
      });
  }, [displayedMatches, lastByUser, messages, me]);

  useEffect(() => {
    if (!id && !isMobile && previewsLoaded && sortedMatches.length > 0) {
      navigate(`/messages/${sortedMatches[0].user._id}`, { replace: true });
    }
  }, [id, isMobile, previewsLoaded, sortedMatches, navigate]);

  // Défilement vers le dernier message
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, id]);

  useEffect(() => setMenuOpen(false), [id]);

  // Envoyer un message
  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (newMessage.trim() === "" || !id) return;

    const messageData = {
      content: newMessage.trim(),
      senderId: me,
      sender: { _id: me },
      receiverId: id,
      receiver: { _id: id },
    };

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(messageData),
      });
      if (!response.ok) throw new Error("Failed to send message");
      const sentMessage = await response.json();
      const messageToAdd = { ...sentMessage, sender: { _id: me }, receiver: { _id: id } };
      setMessages((prev) => (prev.some((m) => m._id === messageToAdd._id) ? prev : [...prev, messageToAdd]));
      socket.emit("sendMessage", messageToAdd);
      setNewMessage("");
      inputRef.current?.focus();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // Supprimer la conversation (et le match)
  const handleDeleteConversation = async (userId: string) => {
    const target = displayedMatches.find((u) => u._id === userId);
    const result = await Swal.fire({
      title: target ? `Supprimer le match avec ${target.firstname} ?` : "Supprimer la conversation ?",
      text: "Tous les messages et votre match seront effacés. Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#B3361B",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/conversations/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        method: "DELETE",
      });
      if (!response.ok) throw new Error("delete failed");

      const remaining = displayedMatches.filter((u) => u._id !== userId);
      setDisplayedMatches(remaining);
      window.dispatchEvent(new CustomEvent("forceUnlike"));
      // On ne quitte la conversation ouverte que si c'est elle qui est supprimée
      if (userId === id) {
        setMessages([]);
        const nextUser = sortedMatches.find(({ user }) => user._id !== userId)?.user;
        navigate(nextUser && !isMobile ? `/messages/${nextUser._id}` : "/messages");
      }
      Swal.fire({ icon: "success", title: "Conversation supprimée", timer: 1600, showConfirmButton: false });
    } catch (error) {
      console.error("Erreur lors de la suppression de la conversation:", error);
      Swal.fire({ icon: "error", title: "Erreur", text: "La suppression a échoué. Veuillez réessayer." });
    }
  };

  // Signaler un message reçu
  const handleReportMessage = async (messageId: string) => {
    const { value: reason } = await Swal.fire({
      title: "Signaler ce message",
      input: "text",
      inputLabel: "Raison du signalement",
      inputPlaceholder: "Décrivez la raison…",
      showCancelButton: true,
      confirmButtonText: "Envoyer",
      cancelButtonText: "Annuler",
      icon: "warning",
    });
    if (!reason) return;
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/messages/${messageId}/report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ reason }),
      });
      Swal.fire(
        response.ok
          ? { title: "Signalement envoyé", text: "Merci, le message a été transmis à l’équipe de modération.", icon: "success" }
          : { title: "Erreur", text: "Impossible d’envoyer le signalement.", icon: "error" }
      );
    } catch (error) {
      Swal.fire({ title: "Erreur", text: "Une erreur est survenue.", icon: "error" });
    }
  };

  // Messages triés et regroupés par jour
  const grouped = useMemo(() => {
    const sorted = [...messages].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const groups: { day: string; items: ChatMessage[] }[] = [];
    for (const m of sorted) {
      const day = formatDayLabel(m.createdAt);
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.day === day) lastGroup.items.push(m);
      else groups.push({ day, items: [m] });
    }
    return groups;
  }, [messages]);

  const filtered = sortedMatches.filter(({ user }) =>
    `${user.firstname} ${user.name}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const showList = !isMobile || !id;
  const showChat = !isMobile || !!id;

  // Aucun match
  if (matchesReady && displayedMatches.length === 0) {
    return (
      <div className="msgs">
        <div className="tg-container msgs-inner">
          <h1 className="tg-page-title">Messages</h1>
          <div className="msgs-empty-page">
            <span className="msgs-empty-icon">
              <Chat size={32} />
            </span>
            <h2>Pas encore de conversation</h2>
            <p className="tg-muted">Quand vous matchez avec quelqu’un, la conversation s’ouvre ici.</p>
            <Link to="/" className="btn btn-primary">
              Découvrir des profils
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="msgs">
      <div className="tg-container msgs-inner">
        <h1 className="tg-page-title">Messages</h1>

        <div className="msgs-box">
          {showList && (
            <aside aria-label="Conversations" className="msgs-list">
              <div className="msgs-search">
                <label htmlFor="cherche-conv" className="sr-only">
                  Rechercher une conversation
                </label>
                <Search size={18} className="msgs-search-icon" />
                <input
                  id="cherche-conv"
                  type="search"
                  placeholder="Rechercher"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {!matchesReady ? (
                <p className="msgs-list-note">Chargement…</p>
              ) : filtered.length === 0 ? (
                <p className="msgs-list-note">Aucun résultat.</p>
              ) : (
                filtered.map(({ user, last }) => (
                  <div key={user._id} className={`msgs-row ${user._id === id ? "is-active" : ""}`}>
                    <Link
                      to={`/messages/${user._id}`}
                      aria-current={user._id === id ? "true" : undefined}
                      className="msgs-item"
                    >
                      <Avatar firstname={user.firstname} name={user.name} imageUrl={user.imageUrl} size={48} />
                      <span className="msgs-item-text">
                        <span className="msgs-item-top">
                          <span className="msgs-item-name">{user.firstname}</span>
                          {last ? (
                            <span className="msgs-item-time">{formatShortDate(last.createdAt)}</span>
                          ) : (
                            previewsLoaded && <span className="msgs-item-new">Nouveau</span>
                          )}
                        </span>
                        <span className="msgs-item-last">
                          {last
                            ? `${last.sender?._id === me ? "Vous : " : ""}${last.content}`
                            : "Nouveau match, dites bonjour"}
                        </span>
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="msgs-row-delete"
                      aria-label={`Supprimer le match avec ${user.firstname}`}
                      title="Supprimer le match"
                      onClick={() => handleDeleteConversation(user._id)}
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                ))
              )}
            </aside>
          )}

          {showChat && (
            <section
              aria-label={selectedUser ? `Conversation avec ${selectedUser.firstname}` : "Conversation"}
              className="msgs-chat"
            >
              {!selectedUser ? (
                <div className="msgs-chat-empty">
                  <span className="msgs-empty-icon">
                    <Chat size={28} />
                  </span>
                  <p>Choisissez une conversation</p>
                </div>
              ) : (
                <>
                  <div className="msgs-chat-head">
                    <div className="msgs-chat-who">
                      {isMobile && (
                        <Link to="/messages" className="icon-btn" aria-label="Retour aux conversations">
                          <ArrowLeft size={20} />
                        </Link>
                      )}
                      <Avatar
                        firstname={selectedUser.firstname}
                        name={selectedUser.name}
                        imageUrl={selectedUser.imageUrl}
                        size={48}
                      />
                      <div className="msgs-chat-who-text">
                        <h2>
                          {selectedUser.firstname} {selectedUser.name}
                        </h2>
                        <p>
                          {[selectedUser.job, selectedUser.favoriteCategory && `aime ${selectedUser.favoriteCategory.toLowerCase()}`]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </div>
                    <div className="msgs-chat-tools">
                      <Link to={`/profile/${selectedUser._id}`} className="btn btn-outline btn-sm msgs-profile-btn">
                        Voir le profil
                      </Link>
                      <div className="msgs-menu">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Plus d’options"
                          aria-expanded={menuOpen}
                          onClick={() => setMenuOpen((o) => !o)}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="5" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="19" cy="12" r="2" />
                          </svg>
                        </button>
                        {menuOpen && (
                          <div className="msgs-menu-pop" role="menu">
                            <Link to={`/profile/${selectedUser._id}`} role="menuitem" className="msgs-menu-item msgs-menu-profile">
                              Voir le profil
                            </Link>
                            <button
                              type="button"
                              role="menuitem"
                              className="msgs-menu-item is-danger"
                              onClick={() => {
                                setMenuOpen(false);
                                handleDeleteConversation(selectedUser._id);
                              }}
                            >
                              <Trash size={18} />
                              Supprimer la conversation
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="msgs-scroll" ref={scrollRef}>
                    {isFetchingMessages ? (
                      <p className="msgs-list-note">Chargement des messages…</p>
                    ) : messages.length === 0 ? (
                      <div className="msgs-chat-empty">
                        <span className="msgs-empty-icon">
                          <Chat size={28} />
                        </span>
                        <p>Vous avez matché avec {selectedUser.firstname} !</p>
                        <p className="tg-muted">Envoyez le premier message et proposez un repas.</p>
                      </div>
                    ) : (
                      <div className="msgs-thread">
                        {grouped.map((group) => (
                          <React.Fragment key={group.day}>
                            <p className="msgs-day">{group.day}</p>
                            {group.items.map((m, index) => {
                              const mine = m.sender?._id === me;
                              return (
                                <div key={`${m._id}-${index}`} className={`msgs-msg ${mine ? "is-mine" : "is-theirs"}`}>
                                  <div className="msgs-bubble-row">
                                    <p className="msgs-bubble">{m.content}</p>
                                    {!mine && (
                                      <button
                                        type="button"
                                        className="msgs-report"
                                        aria-label="Signaler ce message"
                                        title="Signaler"
                                        onClick={() => handleReportMessage(m._id)}
                                      >
                                        <Flag size={16} />
                                      </button>
                                    )}
                                  </div>
                                  <span className="msgs-time">{formatTime(m.createdAt)}</span>
                                </div>
                              );
                            })}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>

                  <form className="msgs-composer" onSubmit={handleSendMessage}>
                    <label htmlFor="message" className="sr-only">
                      Votre message
                    </label>
                    <input
                      id="message"
                      ref={inputRef}
                      type="text"
                      autoComplete="off"
                      placeholder="Écrivez votre message…"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button type="submit" className="msgs-send" aria-label="Envoyer" disabled={!newMessage.trim()}>
                      <Send size={20} />
                    </button>
                  </form>
                </>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
