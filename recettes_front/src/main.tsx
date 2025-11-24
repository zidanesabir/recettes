import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "@/config/firebase";
import { remoteConfig } from "@/config/firebase";
import { fetchAndActivate } from "firebase/remote-config";

fetchAndActivate(remoteConfig).catch(() => {});

createRoot(document.getElementById("root")!).render(<App />);
