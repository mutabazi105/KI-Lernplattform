import React, { useState } from "react";
import { reviewStore } from "../data/portalStore";
import { reviewSamples } from "../data/reviewSamples";

const avatars = [0, 1, 2, 3, 4, 5];
const avatarURL = (index) =>
  import.meta.env.BASE_URL + "avatars/profile-" + (avatars.includes(index) ? index : 0) + ".svg";
export default function Reviews({ user }) {
  const [reviews, setReviews] = useState(() => reviewStore.list()),
    [rating, setRating] = useState(5),
    [avatar, setAvatar] = useState(0),
    [message, setMessage] = useState("");
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget,
      data = new FormData(form);
    const name = String(data.get("name")).trim(),
      text = String(data.get("text")).trim();
    if (!name || !text) {
      setMessage("Bitte Name und Bewertung ausfüllen.");
      return;
    }
    try {
      const entry = reviewStore.create({ name, text, rating, avatar });
      setReviews((previous) => [entry, ...previous]);
      form.reset();
      setMessage("Danke! Deine Bewertung wurde in diesem Browser gespeichert.");
    } catch {
      setMessage("Die Bewertung konnte nicht gespeichert werden. Bitte prüfe den Browserspeicher.");
    }
  }
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">GEMEINSAM BESSER LERNEN</span>
          <h2 id="reviews-title">Deine Meinung zählt.</h2>
          <p>Was hilft dir beim Programmierenlernen?</p>
        </div>
        <p className="storage-note">
          Die drei markierten Beispielbewertungen sind fiktive Layout-Beispiele. Neue Bewertungen
          werden vorerst nur in diesem Browser gespeichert.
        </p>
      </div>
      <div className="review-layout">
        <div className="review-list">
          {[...reviews, ...reviewSamples].map((review) => (
            <article className="review-card" key={review.id}>
              <div className="review-author">
                <img
                  className="avatar"
                  src={avatarURL(review.avatar)}
                  alt="Illustratives Profilbild"
                  width="52"
                  height="52"
                />
                <div>
                  <strong>{review.name}</strong>
                  {review.sample && (
                    <small className="sample-badge">Beispielbewertung · fiktiv</small>
                  )}
                  <div className="stars" aria-label={`${review.rating} von 5 Sternen`}>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </div>
                </div>
                {!review.sample && (
                  <time dateTime={review.createdAt}>
                    {new Date(review.createdAt).toLocaleDateString("de-DE")}
                  </time>
                )}
              </div>
              <p>{review.text}</p>
            </article>
          ))}
        </div>
        <form className="review-form" onSubmit={submit}>
          <h3>Bewertung schreiben</h3>
          <label>
            Dein Anzeigename
            <input
              name="name"
              defaultValue={user?.name || ""}
              required
              maxLength={50}
              autoComplete="nickname"
            />
          </label>
          <fieldset className="rating">
            <legend>Deine Bewertung</legend>
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                />
                <span aria-hidden="true">{value <= rating ? "★" : "☆"}</span>
                <span className="visually-hidden">
                  {value} {value === 1 ? "Stern" : "Sterne"}
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className="avatar-picker">
            <legend>Dein Avatar</legend>
            {avatars.map((index) => (
              <label key={index}>
                <input
                  type="radio"
                  name="avatar"
                  checked={avatar === index}
                  onChange={() => setAvatar(index)}
                />
                <span aria-label={`Avatar ${index + 1}`}>
                  <img src={avatarURL(index)} alt="" width="36" height="36" />
                </span>
              </label>
            ))}
          </fieldset>
          <label>
            Deine Erfahrung
            <textarea name="text" required minLength={5} maxLength={500} rows={3} />
          </label>
          <button className="primary" type="submit">
            Bewertung veröffentlichen
          </button>
          <p role="status">{message}</p>
        </form>
      </div>
    </section>
  );
}
