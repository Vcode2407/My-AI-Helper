import { useEffect } from "react";
import { getCurrentWindow, LogicalSize, LogicalPosition } from "@tauri-apps/api/window";

export const WindowController = () => {
  useEffect(() => {
    const setupWindow = async () => {
      try {
        const appWindow = getCurrentWindow();
        
        await appWindow.setSize(new LogicalSize(500, 54));
        await appWindow.setPosition(new LogicalPosition(100, 100));
        
        console.log("Window forced to 500x54");
      } catch (error) {
        console.error("Window setup failed:", error);
      }
    };

    setupWindow();
  }, []);

  return null;
};
