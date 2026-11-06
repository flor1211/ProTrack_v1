import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'


import InstitutionalRoutes from "./routes/InstitutionalRoutes";
import SupplierRoutes from "./routes/SupplierRoutes";
import Unauthorized from "./pages/common/Unauthorized";
import SuperAdminRoutes from "./routes/SuperAdminRoutes";

import LegalAcceptanceRoute from "./pages/legal/LegalAcceptanceRoute";
import PublicLegalDocument from "./pages/legal/PublicLegalDocument";

import { NotificationProvider } from "./contexts/NotificationContext";
import { AlertProvider } from "./contexts/AlertContext";

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AlertProvider>
          <Routes>

            <Route
              path="/legal/:documentType"
              element={<PublicLegalDocument />}
            />

            <Route
              path="/legal/acceptance"
              element={<LegalAcceptanceRoute />}
            />

            <Route
              path="/supplier/*"
              element={
                <SupplierRoutes />
              }
            />

            {/* Institutional Portal */}

            <Route
              path="/*"
              element={
                <InstitutionalRoutes />
              }
            />

            {/* Common */}
            <Route
              path="/unauthorized"
              element={<Unauthorized />}
            />

            {/* Super Admin */}
            <Route
              path="/super/*"
              element={
                <SuperAdminRoutes />
              }
            />

          </Routes >

        </AlertProvider>
      </NotificationProvider>
    </BrowserRouter >
  );
}

export default App;
