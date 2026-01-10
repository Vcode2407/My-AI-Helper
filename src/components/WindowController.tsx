import { useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

export const WindowController = () => {
  useEffect(() => {
    const setupWindow = async () => {
      try {
        const appWindow = getCurrentWindow();
        
        // Force exact size
        await appWindow.setSize({ width: 500, height: 54 });
        
        // Force position if needed
        await appWindow.setPosition({ x: 100, y: 100 });
        
        console.log("Window forced to 500x54");
      } catch (error) {
        console.error("Window setup failed:", error);
      }
    };

    setupWindow();
  }, []);

  return null; // This component doesn't render anything
};
