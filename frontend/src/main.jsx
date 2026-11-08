import ReactDOM from "react-dom/client";
import App from "./App";

import { AuthProvider } from "./contexts/AuthContext";

import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/tenant-theme.css";
import "./styles/tenant-navigation.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import 'bootstrap-icons/font/bootstrap-icons.css';

import "toastr/build/toastr.min.css";

import { TenantProvider } from "./contexts/TenantContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <TenantProvider>
      <App />
    </TenantProvider>
  </AuthProvider>
);
