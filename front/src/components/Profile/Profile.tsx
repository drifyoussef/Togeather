import React, { KeyboardEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";
import { UserModel } from "../../models/User.model";
import Swal from "../../utils/swal";
import Avatar from "../ui/Avatar";
import { CATEGORIES, Camera, CategoryIcon, Close, Sparkle } from "../ui/Icons";
import { passionsList } from "../../utils/display";
import { logout } from "../../utils/session";
import ErrorMessage from "../ErrorMessage/ErrorMessage";

interface FormState {
  firstname: string;
  name: string;
  email: string;
  job: string;
  age: string;
  userGender: string;
  preferredGender: string;
  favoriteCategory: string;
  passions: string[];
}

const toForm = (u: UserModel): FormState => ({
  firstname: u.firstname || "",
  name: u.name || "",
  email: u.email || "",
  job: u.job || "",
  age: u.age ? String(u.age) : "",
  userGender: u.userGender || "",
  preferredGender: u.preferredGender || "",
  favoriteCategory: u.favoriteCategory || "",
  passions: passionsList(u.passions),
});

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const me = localStorage.getItem("currentUserId");
  const [user, setUser] = useState<UserModel | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [passionInput, setPassionInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Données de l'utilisateur connecté
  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/auth/user`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      method: "GET",
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message) {
          console.error(data.message);
        } else {
          setUser(data);
          setForm(toForm(data));
        }
      })
      .catch((error) => console.error("Error fetching user:", error));
  }, []);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setNotice(null);
  };

  const dirty = !!(user && form && JSON.stringify(toForm(user)) !== JSON.stringify(form));

  // Mettre à jour le profil
  const updateUser = async (data: Record<string, unknown>) => {
    const response = await fetch(`${process.env.REACT_APP_API_URL}/users/update`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId: me, ...data }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const updated = await updateUser({
        firstname: form.firstname.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        job: form.job.trim(),
        age: form.age ? Number(form.age) : undefined,
        userGender: form.userGender,
        preferredGender: form.preferredGender,
        favoriteCategory: form.favoriteCategory,
        passions: form.passions,
      });
      setUser(updated);
      setForm(toForm(updated));
      localStorage.setItem("firstname", updated.firstname);
      setNotice({ type: "success", text: "Vos modifications sont enregistrées." });
    } catch (error) {
      console.error("Error updating user:", error);
      setNotice({ type: "error", text: "L’enregistrement a échoué. Réessayez." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) setForm(toForm(user));
    setPassionInput("");
    setNotice(null);
  };

  // Changer la photo
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const imageResponse = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
        method: "POST",
        body: formData,
      });
      if (!imageResponse.ok) throw new Error(`Upload failed: ${imageResponse.status}`);
      const result = await imageResponse.json();
      if (!result.imageUrl) throw new Error("No image URL returned from server");
      const updated = await updateUser({ imageUrl: result.imageUrl });
      setUser(updated);
      setNotice({ type: "success", text: "Votre photo de profil a été mise à jour." });
    } catch (error) {
      console.error("Error uploading image:", error);
      setNotice({ type: "error", text: "Le téléchargement de la photo a échoué. Réessayez." });
    } finally {
      setUploading(false);
    }
  };

  // Passions
  const addPassion = (value: string) => {
    const p = value.trim();
    if (form && p && !form.passions.includes(p)) set("passions", [...form.passions, p]);
    setPassionInput("");
  };

  const onPassionKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addPassion(passionInput);
    } else if (e.key === "Backspace" && passionInput === "" && form && form.passions.length > 0) {
      set("passions", form.passions.slice(0, -1));
    }
  };

  // Supprimer le compte
  const handleDeleteAccount = async () => {
    const token = localStorage.getItem("token");
    if (!token || !me) return;
    const result = await Swal.fire({
      title: "Supprimer votre compte ?",
      text: "Action définitive. Vos matchs et vos conversations disparaîtront.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Supprimer mon compte",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#B3361B",
    });
    if (!result.isConfirmed) return;
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/users/${me}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await response.json();
      if (data.message !== "User deleted successfully") throw new Error("Failed to delete account");
      localStorage.removeItem("token");
      localStorage.removeItem("currentUserId");
      localStorage.removeItem("firstname");
      Swal.fire({ icon: "success", title: "Compte supprimé", text: "Votre compte a été supprimé." });
      navigate("/connection");
    } catch (error) {
      console.error("Error deleting account:", error);
      Swal.fire({ icon: "error", title: "Erreur", text: "Une erreur est survenue lors de la suppression de votre compte." });
    }
  };

  if (!user || !form) return <p className="tg-loading">Chargement de votre profil…</p>;

  return (
    <div className="myprofile">
      <div className="tg-container myprofile-inner">
        <h1 className="tg-page-title">Mon profil</h1>

        <div className="myprofile-layout">
          <aside className="myprofile-id">
            <div className="myprofile-photo">
              <Avatar firstname={user.firstname} name={user.name} imageUrl={user.imageUrl} size={120} fontSize={44} />
              <label className="myprofile-photo-btn" aria-label="Changer la photo" title="Changer la photo">
                <Camera size={20} />
                <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoChange} disabled={uploading} />
              </label>
            </div>
            <div>
              <p className="myprofile-name">
                {user.firstname} {user.name}
              </p>
              <p className="tg-muted">
                {user.age} ans{user.job ? ` · ${user.job}` : ""}
              </p>
            </div>
            {user.isPremium ? (
              <Link to="/premium" className="pill pill-dark myprofile-premium">
                <Sparkle size={14} />
                Premium
              </Link>
            ) : (
              <Link to="/premium" className="pill pill-soft myprofile-premium">
                <Sparkle size={14} />
                Passer à Premium
              </Link>
            )}
            {uploading && <p className="tg-muted myprofile-uploading">Envoi de la photo…</p>}
            <div className="myprofile-id-actions">
              <Link to={`/profile/${user._id}`} className="btn btn-outline btn-block">
                Voir mon profil public
              </Link>
              <button type="button" className="btn btn-link btn-block" onClick={() => logout(navigate)}>
                Se déconnecter
              </button>
            </div>
          </aside>

          <div className="myprofile-main">
            <form className="card myprofile-form" onSubmit={handleSave}>
              <fieldset className="fieldset">
                <legend className="tg-section-title">Informations</legend>
                <div className="fields-grid">
                  <div className="field">
                    <label htmlFor="prenom" className="field-label">Prénom</label>
                    <input id="prenom" className="input" type="text" value={form.firstname}
                      onChange={(e) => set("firstname", e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="nom" className="field-label">Nom</label>
                    <input id="nom" className="input" type="text" value={form.name}
                      onChange={(e) => set("name", e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="email" className="field-label">Email</label>
                    <input id="email" className="input" type="email" value={form.email}
                      onChange={(e) => set("email", e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="metier" className="field-label">Métier</label>
                    <input id="metier" className="input" type="text" value={form.job}
                      onChange={(e) => set("job", e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="age" className="field-label">Âge</label>
                    <input id="age" className="input" type="number" min={18} max={120} value={form.age}
                      onChange={(e) => set("age", e.target.value)} />
                  </div>
                </div>
              </fieldset>

              <div className="myprofile-two-cols">
                <fieldset className="fieldset">
                  <legend className="field-label">Genre</legend>
                  <div className="tg-segmented">
                    {[["homme", "Homme"], ["femme", "Femme"]].map(([value, label]) => (
                      <label key={value} className="tg-seg">
                        <input type="radio" name="userGender" value={value}
                          checked={form.userGender === value} onChange={() => set("userGender", value)} />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="fieldset">
                  <legend className="field-label">Je souhaite rencontrer</legend>
                  <div className="tg-segmented">
                    {[["homme", "Hommes"], ["femme", "Femmes"], ["both", "Les deux"]].map(([value, label]) => (
                      <label key={value} className="tg-seg">
                        <input type="radio" name="preferredGender" value={value}
                          checked={form.preferredGender === value} onChange={() => set("preferredGender", value)} />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <fieldset className="fieldset">
                <legend className="tg-section-title">Cuisine préférée</legend>
                <div className="chips">
                  {CATEGORIES.map((c) => (
                    <label key={c} className="tg-chip">
                      <input type="radio" name="favoriteCategory" value={c}
                        checked={form.favoriteCategory === c} onChange={() => set("favoriteCategory", c)} />
                      <CategoryIcon category={c} size={20} />
                      {c}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field">
                <label htmlFor="passion" className="tg-section-title">Passions</label>
                <div className="tag-input">
                  {form.passions.map((p) => (
                    <span key={p} className="tag">
                      {p}
                      <button type="button" aria-label={`Retirer ${p}`}
                        onClick={() => set("passions", form.passions.filter((x) => x !== p))}>
                        <Close size={14} />
                      </button>
                    </span>
                  ))}
                  <input id="passion" type="text" placeholder="Ajouter une passion" value={passionInput}
                    onChange={(e) => setPassionInput(e.target.value)} onKeyDown={onPassionKey}
                    onBlur={() => passionInput && addPassion(passionInput)} />
                </div>
              </div>

              {notice && <ErrorMessage type={notice.type} error={notice.text} onClose={() => setNotice(null)} />}

              <div className="myprofile-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={!dirty || saving}>
                  {saving ? "Enregistrement…" : "Enregistrer"}
                </button>
                <button type="button" className="btn btn-outline btn-lg" onClick={handleCancel} disabled={!dirty || saving}>
                  Annuler
                </button>
              </div>
            </form>

            <section className="myprofile-danger">
              <div>
                <h2>Supprimer mon compte</h2>
                <p className="tg-muted">Action définitive. Vos matchs et vos conversations disparaîtront.</p>
              </div>
              <button type="button" className="btn btn-danger-outline" onClick={handleDeleteAccount}>
                Supprimer le compte
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
