import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import InstitutionalRoutes from "./routes/InstitutionalRoutes";
import SupplierRoutes from "./routes/SupplierRoutes";
import Unauthorized from "./pages/common/Unauthorized";
import SuperAdminRoutes from "./routes/SuperAdminRoutes";
import { NotificationProvider } from "./contexts/NotificationContext";

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>

        <Routes>

          <Route
            path="/supplier/*"
            element={<SupplierRoutes />}
          />

          {/* Institutional Portal */}

          <Route
            path="/*"
            element={<InstitutionalRoutes />}
          />

          {/* Common */}
          <Route
            path="/unauthorized"
            element={<Unauthorized />}
          />

          {/* Super Admin */}
          <Route
            path="/super/*"
            element={<SuperAdminRoutes />}
          />

        </Routes >

      </NotificationProvider>
    </BrowserRouter >
  );
}

export default App;
