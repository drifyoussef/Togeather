import React from "react";
import { Link } from "react-router-dom";
import { LogoMark } from "./Icons";
import "./ui.css";

interface LogoProps {
  to?: string;
  inverted?: boolean;
}

const Logo: React.FC<LogoProps> = ({ to = "/", inverted = false }) => (
  <Link to={to} className={`tg-logo ${inverted ? "is-inverted" : ""}`}>
    <LogoMark size={36} className="tg-logo-mark" />
    <span className="tg-logo-text">Togeather</span>
  </Link>
);

export default Logo;
