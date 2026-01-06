import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerSW } from "virtual:pwa-register";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Remove skeleton after React mounts
const removeAppSkeleton = (window as any).__removeAppSkeleton;
if (typeof removeAppSkeleton === 'function') {
  removeAppSkeleton();
}

// Defer Service Worker registration to idle time
const deferredSWRegistration = () => {
  registerSW({
    onNeedRefresh() {
      console.log("Nova versão disponível. Atualize a página.");
    },
    onOfflineReady() {
      console.log("App pronto para funcionar offline!");
    },
    immediate: true,
  });
};

// Use requestIdleCallback if available, otherwise setTimeout
if ('requestIdleCallback' in window) {
  (window as any).requestIdleCallback(deferredSWRegistration, { timeout: 2000 });
} else {
  setTimeout(deferredSWRegistration, 1000);
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
