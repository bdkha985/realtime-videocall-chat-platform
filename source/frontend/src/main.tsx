import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";
import Authentication from "./app/Authentication.tsx";

createRoot(document.getElementById("root")!).render(<Authentication />);
