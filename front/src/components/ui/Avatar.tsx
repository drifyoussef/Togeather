import React, { useEffect, useState } from "react";
import { imageSrc, initials, pastelFor } from "../../utils/display";

interface AvatarProps {
  firstname?: string;
  name?: string;
  imageUrl?: string | null;
  size?: number;
  className?: string;
  // "circle" pour les avatars, "fill" pour remplir un bloc (cartes)
  shape?: "circle" | "fill";
  fontSize?: number;
}

// Photo de profil, avec repli sur les initiales sur fond pastel
const Avatar: React.FC<AvatarProps> = ({
  firstname,
  name,
  imageUrl,
  size = 44,
  className = "",
  shape = "circle",
  fontSize,
}) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [imageUrl]);

  const src = imageSrc(imageUrl);
  const { bg, fg } = pastelFor(`${firstname}${name}`);
  const style: React.CSSProperties =
    shape === "circle"
      ? { width: size, height: size, background: bg, color: fg, fontSize: fontSize ?? Math.round(size * 0.34) }
      : { width: "100%", height: "100%", borderRadius: 0, background: bg, color: fg, fontSize: fontSize ?? 96 };

  return (
    <span className={`avatar ${className}`} style={style}>
      {src && !failed ? (
        <img src={src} alt="" onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden="true">{initials(firstname, name)}</span>
      )}
    </span>
  );
};

export default Avatar;
