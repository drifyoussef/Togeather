import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./Browse.css";
import { useFetchUsers } from "../../hooks/useFetchUsers";
import Avatar from "../ui/Avatar";
import { CATEGORIES, MapPin, Search, Star } from "../ui/Icons";
import { passionsList } from "../../utils/display";
import asianImage from "../../images/restaurants/asian.jpg";
import pizzaImage from "../../images/restaurants/pizza.jpg";
import chickenImage from "../../images/restaurants/chicken.jpg";
import sandwichImage from "../../images/restaurants/sandwich.jpg";
import mexicanImage from "../../images/restaurants/mexican.jpg";
import burgerImage from "../../images/restaurants/burger.jpg";
import iceCreamImage from "../../images/restaurants/icecream.jpg";
import coffeeImage from "../../images/restaurants/coffee.jpg";

interface Restaurant {
  place_id: string;
  name: string;
  rating: number;
  vicinity?: string;
}

const CATEGORY_IMAGES: Record<string, string> = {
  Asiatique: asianImage,
  Pizza: pizzaImage,
  Poulet: chickenImage,
  Sandwich: sandwichImage,
  Mexicain: mexicanImage,
  Burger: burgerImage,
  Glaces: iceCreamImage,
  Boissons: coffeeImage,
};

const KEYWORDS: Record<string, string> = {
  Asiatique: "chinese",
  Pizza: "pizza",
  Poulet: "chicken",
  Sandwich: "sandwich",
  Mexicain: "mexican",
  Burger: "burger",
  Glaces: "ice cream",
  Boissons: "cafe",
};

// « d’asiatique », « de pizza »…
const deCategory = (category: string) => {
  const c = category.toLowerCase();
  return /^[aeiouyéèêh]/.test(c) ? `d’${c}` : `de ${c}`;
};

const PLURAL: Record<string, string> = {
  Asiatique: "asiatiques",
  Pizza: "pizza",
  Poulet: "poulet",
  Sandwich: "sandwich",
  Mexicain: "mexicains",
  Burger: "burger",
  Glaces: "glaciers",
  Boissons: "cafés et bars",
};

const restaurantsTitle = (category: string) =>
  category === "Glaces"
    ? "Glaciers populaires"
    : category === "Boissons"
    ? "Cafés et bars populaires"
    : ["Asiatique", "Mexicain"].includes(category)
    ? `Restaurants ${PLURAL[category]} populaires`
    : `Restaurants ${category.toLowerCase()} populaires`;

const Browse: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const { users, currentUser } = useFetchUsers();
  const me = localStorage.getItem("currentUserId");
  const active = category || currentUser?.favoriteCategory || "Asiatique";

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantsState, setRestaurantsState] = useState<"loading" | "ok" | "error">("loading");
  const [query, setQuery] = useState("");

  // Restaurants de la catégorie (Google Places via le backend)
  useEffect(() => {
    let cancelled = false;
    const location = "48.8566,2.3522"; // Paris
    const radius = 3000;
    setRestaurantsState("loading");
    fetch(
      `${process.env.REACT_APP_API_URL}/restaurants?location=${location}&radius=${radius}&keyword=${encodeURIComponent(KEYWORDS[active] || active)}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    )
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
      })
      .then((data: { results: Restaurant[] }) => {
        if (cancelled) return;
        setRestaurants([...(data.results || [])].sort((a, b) => b.rating - a.rating).slice(0, 6));
        setRestaurantsState("ok");
      })
      .catch((error) => {
        console.error("Error fetching restaurants: ", error);
        if (!cancelled) {
          setRestaurants([]);
          setRestaurantsState("error");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [active]);

  const q = query.trim().toLowerCase();
  const matchedIds = useMemo(
    () => new Set<string>((currentUser?.mutualMatches || []).map(String)),
    [currentUser]
  );

  // Profils qui ont la même envie
  const people = useMemo(() => {
    const pref = currentUser?.preferredGender;
    return users
      .filter(
        (u) =>
          u._id !== me &&
          !u.isBanned &&
          u.favoriteCategory === active &&
          (!pref || pref === "both" || u.userGender === pref)
      )
      .filter((u) =>
        q
          ? `${u.firstname} ${u.job} ${passionsList(u.passions).join(" ")}`.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => Number(matchedIds.has(b._id)) - Number(matchedIds.has(a._id)));
  }, [users, currentUser, me, active, q, matchedIds]);

  const shownRestaurants = q
    ? restaurants.filter((r) => `${r.name} ${r.vicinity || ""}`.toLowerCase().includes(q))
    : restaurants;

  return (
    <div className="browse">
      <div className="tg-container browse-inner">
        <section className="browse-hero">
          <div className="browse-hero-top">
            <div className="browse-hero-text">
              <h1 className="browse-title">Parcourir</h1>
              <p className="browse-lead">Choisissez une cuisine, voyez qui partage la même envie.</p>
            </div>
            <div className="browse-search">
              <label htmlFor="recherche" className="sr-only">
                Rechercher un profil ou un restaurant
              </label>
              <Search size={18} className="browse-search-icon" />
              <input
                id="recherche"
                type="search"
                placeholder="Un prénom, un restaurant…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <nav aria-label="Cuisines" className="browse-cats">
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                to={`/browse/${c}`}
                aria-current={c === active ? "true" : undefined}
                className={`browse-cat ${c === active ? "is-active" : ""}`}
              >
                {c}
              </Link>
            ))}
          </nav>
        </section>

        <section aria-labelledby="profils" className="browse-section">
          <h2 id="profils" className="browse-h2">
            Ils ont envie {deCategory(active)} <span className="browse-h2-count">· {people.length}</span>
          </h2>
          {people.length === 0 ? (
            <p className="browse-empty">
              {q ? "Aucun profil ne correspond à votre recherche." : "Personne pour cette cuisine pour l’instant."}
            </p>
          ) : (
            <div className="browse-people">
              {people.map((u) => (
                <article key={u._id} className="browse-person">
                  <Link
                    to={`/profile/${u._id}`}
                    className="browse-person-photo"
                    aria-label={`Voir le profil de ${u.firstname}`}
                  >
                    <Avatar firstname={u.firstname} name={u.name} imageUrl={u.imageUrl} shape="fill" fontSize={76} />
                    {matchedIds.has(u._id) && <span className="browse-person-badge">Votre match</span>}
                  </Link>
                  <div>
                    <h3 className="browse-person-name">
                      {u.firstname}, {u.age}
                    </h3>
                    <p className="browse-person-meta">
                      {[u.job, passionsList(u.passions).slice(0, 3).join(", ").toLowerCase()]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="restos" className="browse-section">
          <div className="browse-section-head">
            <h2 id="restos" className="browse-h2">
              {restaurantsTitle(active)}
            </h2>
            <p className="browse-section-note">Pour proposer un lieu à votre match</p>
          </div>
          {restaurantsState === "loading" ? (
            <p className="browse-empty">Chargement des restaurants…</p>
          ) : restaurantsState === "error" ? (
            <p className="browse-empty">Impossible de charger les restaurants pour le moment.</p>
          ) : shownRestaurants.length === 0 ? (
            <p className="browse-empty">Aucun restaurant trouvé.</p>
          ) : (
            <div className="browse-restos">
              {shownRestaurants.map((r) => (
                <Link key={r.place_id} to={`/browse/${active}/${r.place_id}`} className="browse-resto">
                  <img src={CATEGORY_IMAGES[active]} alt="" className="browse-resto-img" />
                  <div className="browse-resto-body">
                    <div className="browse-resto-top">
                      <h3>{r.name}</h3>
                      {r.rating > 0 && (
                        <span className="browse-resto-rating" aria-label={`Note ${r.rating} sur 5`}>
                          <Star size={14} />
                          {r.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    {r.vicinity && (
                      <p className="browse-resto-address">
                        <MapPin size={14} />
                        {r.vicinity}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Browse;
