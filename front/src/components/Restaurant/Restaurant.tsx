import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./Restaurant.css";
import { ArrowLeft, Clock, Globe, MapPin, Phone, Star } from "../ui/Icons";
import asianImage from "../../images/restaurants/asian.jpg";
import pizzaImage from "../../images/restaurants/pizza.jpg";
import chickenImage from "../../images/restaurants/chicken.jpg";
import sandwichImage from "../../images/restaurants/sandwich.jpg";
import mexicanImage from "../../images/restaurants/mexican.jpg";
import burgerImage from "../../images/restaurants/burger.jpg";
import iceCreamImage from "../../images/restaurants/icecream.jpg";
import coffeeImage from "../../images/restaurants/coffee.jpg";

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

// Propriétés du composant RestaurantDetails - Mis à jour pour la nouvelle API Places
interface RestaurantDetailsProps {
  opening_hours?: {
    openNow?: boolean; // Format réel de l'API
    open_now?: boolean; // Format legacy pour compatibilité
    weekday_text?: string[];
    weekdayDescriptions?: string[]; // Format réel de l'API
    periods?: Array<{
      open: { day: number; time: string };
      close?: { day: number; time: string };
    }>;
  };
  name: string;
  rating: number;
  formatted_address: string;
  formatted_phone_number?: string;
  website?: string;
  user_ratings_total?: number;
  reviews?: Array<{
    rating: number;
    text: any;
    author_name?: string;
    authorAttribution?: any;
    time?: number;
    publishTime?: string;
  }>;
}

const Restaurant: React.FC = () => {
  // Récupérer l'ID du restaurant à partir des paramètres de l'URL
  const { place_id, category } = useParams<{ place_id: string; category: string }>();
  // Définir l'état du restaurant et des images
  const [restaurant, setRestaurant] = useState<RestaurantDetailsProps | null>(
    null
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    // Récupérer les détails du restaurant
    const fetchRestaurantDetails = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/restaurant/${place_id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          }
        );
        if (!response.ok) {
          throw new Error("Failed to fetch restaurant details");
        }
        const data = await response.json();
        setRestaurant(data.result);

        console.log("Restaurant data:", data.result); // Debug pour voir la structure
        console.log("User rating count:", data.result.user_ratings_total); // Debug spécifique pour les avis
        console.log("Opening hours:", data.result.opening_hours); // Debug pour les horaires
      } catch (error) {
        console.error("Error fetching restaurant details:", error);
      }
    };

    fetchRestaurantDetails();
  }, [place_id]);

  if (!restaurant) {
    return <p className="tg-loading">Chargement du restaurant…</p>;
  }

  const isOpen = restaurant.opening_hours?.openNow || restaurant.opening_hours?.open_now;
  const hours = restaurant.opening_hours?.weekdayDescriptions || restaurant.opening_hours?.weekday_text || [];

  return (
    <div className="resto">
      <div className="tg-container resto-inner">
        <Link to={`/browse/${category || ""}`} className="resto-back">
          <ArrowLeft size={18} />
          Retour
        </Link>

        <div className="resto-layout">
          <section className="resto-main">
            {category && CATEGORY_IMAGES[category] && (
              <img src={CATEGORY_IMAGES[category]} alt="" className="resto-photo" />
            )}
            <div className="resto-head">
              <div className="resto-pills">
                {category && <span className="pill pill-soft">{category}</span>}
                {restaurant.opening_hours && (
                  <span className={`pill ${isOpen ? "resto-open" : "resto-closed"}`}>
                    {isOpen ? "Ouvert" : "Fermé"}
                  </span>
                )}
              </div>
              <h1 className="resto-name">{restaurant.name}</h1>
              {restaurant.rating > 0 && (
                <p className="resto-rating">
                  <Star size={18} />
                  <strong>{restaurant.rating.toFixed(1)}</strong>
                  {restaurant.user_ratings_total ? (
                    <span className="tg-muted">· {restaurant.user_ratings_total} avis</span>
                  ) : null}
                </p>
              )}
            </div>
          </section>

          <aside className="resto-aside">
            <section className="card resto-card">
              <h2 className="tg-section-title">Infos pratiques</h2>
              <ul className="resto-infos">
                <li>
                  <span className="resto-info-icon"><MapPin size={18} /></span>
                  {restaurant.formatted_address}
                </li>
                {restaurant.formatted_phone_number && (
                  <li>
                    <span className="resto-info-icon"><Phone size={18} /></span>
                    <a href={`tel:${restaurant.formatted_phone_number}`}>{restaurant.formatted_phone_number}</a>
                  </li>
                )}
              </ul>
              {restaurant.website && (
                <a href={restaurant.website} target="_blank" rel="noreferrer" className="btn btn-primary btn-block">
                  <Globe size={18} />
                  Voir le site du restaurant
                </a>
              )}
            </section>

            {hours.length > 0 && (
              <section className="card resto-card">
                <h2 className="tg-section-title resto-hours-title">
                  <Clock size={20} />
                  Horaires
                </h2>
                <ul className="resto-hours">
                  {hours.map((text, index) => {
                    const [day, ...rest] = text.split(": ");
                    return (
                      <li key={index}>
                        <span>{day}</span>
                        <span className="tg-muted">{rest.join(": ")}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Restaurant;
