import React, { useState, useCallback, KeyboardEvent } from "react";
import { registerUser } from "../../services/userService";
import "./Register.css";
import { useNavigate } from "react-router-dom";
import Modal from "react-modal";
import { errorMessages, translateBackendError } from "../../utils/errorMessages";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import { CATEGORIES, CategoryIcon, Close, Eye, EyeOff, UserIcon } from "../ui/Icons";

Modal.setAppElement("#root");

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [firstname, setFirstname] = useState("");
  const [email, setEmail] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [password, setPassword] = useState("");
  const [userGender, setUserGender] = useState("");
  const [preferredGender, setPreferredGender] = useState("");
  const [error, setError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [favoriteCategory, setFavoriteCategory] = useState("");
  const [job, setJob] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [passions, setPassions] = useState<string[]>([]);
  // Aperçu local de la photo et URL renvoyée par le serveur
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Âge à partir de la date de naissance
  const calcAge = useCallback((value: string): number => {
    const today = new Date();
    const birthDate = new Date(value);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, []);

  // Upload de la photo de profil
  const handleImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const imageResponse = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
        method: "POST",
        body: formData,
      });
      if (!imageResponse.ok) {
        const errorData = await imageResponse.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${imageResponse.status}`);
      }
      const result = await imageResponse.json();
      setImageUrl(result.imageUrl);
    } catch (err) {
      console.error("Error uploading image:", err);
      setError(errorMessages.imageUploadError);
      setPreview("");
      setImageUrl("");
    } finally {
      setUploading(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    handleImageUpload(file);
    e.target.value = "";
  };

  // Soumission du formulaire
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!favoriteCategory) {
      setError("Choisissez votre cuisine préférée.");
      return;
    }
    if (!userGender || !preferredGender) {
      setError("Indiquez votre genre et qui vous souhaitez rencontrer.");
      return;
    }
    if (!termsAccepted) {
      setError(errorMessages.termsNotAccepted);
      return;
    }
    const age = calcAge(birthdate);
    if (age < 18) {
      setError(errorMessages.ageRestriction);
      return;
    }
    if (uploading) {
      setError("La photo est en cours d’envoi, patientez une seconde.");
      return;
    }

    setSubmitting(true);
    try {
      const userData = {
        imageUrl: imageUrl || undefined,
        name,
        firstname,
        email,
        age,
        password,
        userGender,
        job,
        preferredGender,
        passions,
        favoriteCategory,
      };
      const response = await registerUser(userData);
      if (response) {
        navigate("/auth/login");
      } else {
        throw new Error(errorMessages.registrationError);
      }
    } catch (err) {
      console.error("Error registering user:", err);
      setError(err instanceof Error ? translateBackendError(err.message) : errorMessages.registrationError);
    } finally {
      setSubmitting(false);
    }
  };

  // Passions
  const addPassion = (passion: string) => {
    const value = passion.trim();
    if (value !== "" && !passions.includes(value)) {
      setPassions([...passions, value]);
    }
    setInputValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addPassion(inputValue);
    } else if (e.key === "Backspace" && inputValue === "" && passions.length > 0) {
      setPassions(passions.slice(0, -1));
    }
  };

  const removePassion = (passion: string) => {
    setPassions(passions.filter((p) => p !== passion));
  };

  return (
    <div className="register">
      <div className="register-inner">
        <div className="register-head">
          <h1 className="register-title">Créez votre compte</h1>
          <p className="tg-muted register-lead">
            Deux minutes pour dire qui vous êtes et ce qui vous met en appétit.
          </p>
        </div>

        <form id="userForm" className="register-form" onSubmit={handleSubmit}>
          <div className="register-photo">
            <span className="register-photo-preview">
              {preview ? <img src={preview} alt="Aperçu" /> : <UserIcon size={36} strokeWidth={1.8} />}
            </span>
            <div className="register-photo-actions">
              <label className="btn btn-outline btn-sm">
                {preview ? "Changer la photo" : "Ajouter une photo"}
                <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoChange} />
              </label>
              <span className="register-hint">
                {uploading ? "Envoi en cours…" : "Facultatif. Sinon, vos initiales s’affichent."}
              </span>
            </div>
          </div>

          <fieldset className="fieldset">
            <legend className="tg-section-title">Vous</legend>
            <div className="fields-grid">
              <div className="field">
                <label htmlFor="prenom" className="field-label">Prénom</label>
                <input id="prenom" className="input" type="text" name="firstname" autoComplete="given-name"
                  value={firstname} onChange={(e) => setFirstname(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="nom" className="field-label">Nom</label>
                <input id="nom" className="input" type="text" name="name" autoComplete="family-name"
                  value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="email" className="field-label">Email</label>
                <input id="email" className="input" type="email" name="email" autoComplete="email"
                  placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="mdp" className="field-label">Mot de passe</label>
                <div className="input-wrap">
                  <input id="mdp" className="input" type={showPassword ? "text" : "password"} name="password"
                    autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  <button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>
              <div className="field">
                <label htmlFor="naissance" className="field-label">Date de naissance</label>
                <input id="naissance" className="input" type="date" name="birthdate"
                  value={birthdate} onChange={(e) => setBirthdate(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="metier" className="field-label">Métier</label>
                <input id="metier" className="input" type="text" name="job" placeholder="Ex. : graphiste"
                  value={job} onChange={(e) => setJob(e.target.value)} required />
              </div>
            </div>
          </fieldset>

          <fieldset className="fieldset">
            <legend className="tg-section-title">Votre cuisine préférée</legend>
            <div className="chips">
              {CATEGORIES.map((c) => (
                <label key={c} className="tg-chip">
                  <input type="radio" name="favoriteCategory" value={c}
                    checked={favoriteCategory === c} onChange={() => setFavoriteCategory(c)} />
                  <CategoryIcon category={c} size={20} />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="passion" className="tg-section-title">Vos passions</label>
            <div className="tag-input">
              {passions.map((p) => (
                <span key={p} className="tag">
                  {p}
                  <button type="button" aria-label={`Retirer ${p}`} onClick={() => removePassion(p)}>
                    <Close size={14} />
                  </button>
                </span>
              ))}
              <input id="passion" type="text" placeholder="Ajoutez une passion puis Entrée"
                value={inputValue} onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown} onBlur={() => inputValue && addPassion(inputValue)} />
            </div>
          </div>

          <div className="register-two-cols">
            <fieldset className="fieldset">
              <legend className="field-label">Genre</legend>
              <div className="tg-segmented">
                <label className="tg-seg">
                  <input type="radio" name="userGender" value="homme"
                    checked={userGender === "homme"} onChange={() => setUserGender("homme")} />
                  Homme
                </label>
                <label className="tg-seg">
                  <input type="radio" name="userGender" value="femme"
                    checked={userGender === "femme"} onChange={() => setUserGender("femme")} />
                  Femme
                </label>
              </div>
            </fieldset>
            <fieldset className="fieldset">
              <legend className="field-label">Je souhaite rencontrer</legend>
              <div className="tg-segmented">
                {[
                  ["homme", "Hommes"],
                  ["femme", "Femmes"],
                  ["both", "Les deux"],
                ].map(([value, label]) => (
                  <label key={value} className="tg-seg">
                    <input type="radio" name="preferredGender" value={value}
                      checked={preferredGender === value} onChange={() => setPreferredGender(value)} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="register-submit">
            <label className="checkbox-row">
              <input type="checkbox" id="terms" name="terms" checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)} />
              <span>
                J’accepte la{" "}
                <button type="button" className="register-terms-link" onClick={() => setIsModalOpen(true)}>
                  politique de confidentialité
                </button>
              </span>
            </label>

            {error && <ErrorMessage error={error} onClose={() => setError("")} />}

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? "Création du compte…" : "Créer mon compte"}
            </button>
          </div>
        </form>
      </div>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        contentLabel="Politique de confidentialité"
        className="tg-modal"
        overlayClassName="tg-modal-overlay"
      >
        <div className="tg-modal-head">
          <h2 className="tg-section-title">Politique de confidentialité</h2>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={() => setIsModalOpen(false)}>
            <Close size={18} />
          </button>
        </div>
        <div className="tg-modal-body">
          <p>
            Bienvenue sur Togeather. En utilisant le site web Togeather, vous acceptez la présente politique de
            confidentialité. Veuillez la lire attentivement.
          </p>
          <h3>1. Collecte et utilisation des données</h3>
          <p>Lors de l’inscription ou de l’utilisation de nos services, nous pouvons collecter les informations suivantes :</p>
          <ul>
            <li><strong>Image de profil :</strong> utilisée pour personnaliser votre expérience et faciliter les interactions avec d’autres utilisateurs.</li>
            <li><strong>Nom et prénom :</strong> utilisés pour identifier les utilisateurs sur le site.</li>
            <li><strong>Email :</strong> utilisé pour la communication, la récupération de compte et les notifications importantes.</li>
            <li><strong>Âge :</strong> utilisé pour vérifier l’éligibilité aux services du site et personnaliser l’expérience utilisateur.</li>
            <li><strong>Mot de passe :</strong> utilisé pour sécuriser l’accès à votre compte. Il est chiffré et ne peut pas être consulté en clair. En cas de perte, veuillez envoyer un message au support, car nous n’avons pas encore d’outil pour récupérer son mot de passe par email.</li>
            <li><strong>Genre :</strong> utilisé pour personnaliser les interactions et les recommandations.</li>
            <li><strong>Emploi :</strong> peut être utilisé pour enrichir votre profil public ou améliorer les suggestions.</li>
            <li><strong>Genre préféré :</strong> utilisé pour adapter les suggestions à vos préférences.</li>
            <li><strong>Passions :</strong> utilisées pour faciliter les connexions entre utilisateurs partageant des centres d’intérêt communs.</li>
            <li><strong>Catégorie favorite :</strong> utilisée pour personnaliser votre expérience et vos suggestions.</li>
          </ul>
          <h3>2. Protection des données personnelles</h3>
          <p>
            Nous nous engageons à protéger vos données personnelles conformément aux lois en vigueur, notamment le RGPD
            pour les utilisateurs européens. Vos informations ne seront jamais vendues à des tiers sans votre
            consentement explicite.
          </p>
          <h3>3. Responsabilités des utilisateurs</h3>
          <p>En utilisant Togeather, vous vous engagez à :</p>
          <ul>
            <li>fournir des informations exactes et complètes lors de votre inscription ;</li>
            <li>respecter les autres utilisateurs et ne pas utiliser Togeather à des fins illégales ou nuisibles ;</li>
            <li>préserver la confidentialité de vos identifiants de connexion.</li>
          </ul>
          <h3>4. Utilisation des services</h3>
          <p>
            Nos services sont réservés aux personnes âgées d’au moins 18 ans. Toute infraction à cette règle peut
            entraîner la suspension ou la suppression de votre compte.
          </p>
          <h3>5. Limitations de responsabilité</h3>
          <p>
            Bien que nous nous efforcions de fournir un service fiable, nous ne garantissons pas l’absence
            d’interruptions ou d’erreurs. En aucun cas, nous ne serons responsables des dommages directs ou indirects
            résultant de l’utilisation du site Togeather.
          </p>
          <h3>6. Modification de la politique</h3>
          <p>
            Nous nous réservons le droit de modifier la présente politique de confidentialité à tout moment. Les
            utilisateurs seront informés de tout changement significatif par email ou par une notification sur le site.
          </p>
          <h3>7. Contact</h3>
          <p>
            Pour toute question concernant cette politique de confidentialité, vous pouvez nous contacter à :
            imredzcsgo@gmail.com.
          </p>
        </div>
        <div className="tg-modal-foot">
          <button type="button" className="btn btn-primary" onClick={() => {
            setTermsAccepted(true);
            setIsModalOpen(false);
          }}>
            J’ai lu et j’accepte
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Register;
