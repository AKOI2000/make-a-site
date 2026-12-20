import { UserRound } from "lucide-react";

/**
 * A guest's wish as it will look on the birthday website: the same card as
 * the site's Wishes section, in its stacked (phone) layout.
 */
export default function WishPreview({ name, message, photoUrl, label }) {
  return (
    <figure className="wish-preview" aria-label={label}>
      <div className="wish-preview__photo">
        {photoUrl ? (
          // Local object URL: next/image adds nothing here.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={photoUrl} src={photoUrl} alt="" className="wish-preview__img" />
        ) : (
          <div className="wish-preview__avatar" aria-hidden="true">
            <UserRound size={40} strokeWidth={1.3} />
          </div>
        )}
        <div className="wish-preview__overlay" aria-hidden="true" />
        <p className="wish-preview__name" data-empty={!name}>
          {name || "Your name"}
        </p>
      </div>

      <figcaption className="wish-preview__message" data-empty={!message}>
        {message || "Your wish will appear here."}
      </figcaption>
    </figure>
  );
}
