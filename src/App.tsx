import { useEffect } from "react";
import { PhosphorPage } from "./components/PhosphorPage";
import { initExperience } from "./experience/initExperience";
import "./styles/global.css";

export default function App() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void (async () => {
      const c = await initExperience();
      if (cancelled) c?.();
      else cleanup = c;
    })();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <PhosphorPage />;
}
