import { useEffect } from "react";

export const CustomCursor = () => {
  useEffect(() => {
    // Force normal cursor globally
    document.body.style.cursor = "auto";
    
    // Remove any cursor: none styles
    const style = document.createElement("style");
    style.textContent = `
      * { cursor: auto !important; }
      button, a, [role="button"] { cursor: pointer !important; }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return null; // Don't render custom cursor
};
