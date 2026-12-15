import React from "react";
import "./ErrorMessage.css";
import { Close } from "../ui/Icons";

interface ErrorMessageProps {
  error: string | null;
  onClose?: () => void;
  type?: "error" | "warning" | "success" | "info";
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ error, onClose, type = "error" }) => {
  if (!error) return null;

  return (
    <div className={`error-message ${type}`} role={type === "error" ? "alert" : "status"}>
      <span className="error-text">{error}</span>
      {onClose && (
        <button className="error-close" onClick={onClose} type="button" aria-label="Fermer le message">
          <Close size={16} />
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
