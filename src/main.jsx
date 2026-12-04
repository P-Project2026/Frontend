import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import "./styles/theme.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* BrowserRouter: 주소(/, /login 등)에 따라 다른 페이지를 보여주게 해줌 */}
    
    {/* HashRouter 깃허브 Page upload 용 */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);
