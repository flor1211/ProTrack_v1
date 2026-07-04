import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import SupplierRoutes from "./routes/SupplierRoutes";
import TenantAdminRoutes from "./routes/TenantAdminRoutes";

function App() {

  return (

    <BrowserRouter>

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/supplier/dashboard" replace />}
        />

        <Route
          path="supplier/*"
          element={<SupplierRoutes />}
        />

        <Route
          path="tenantadmin/*"
          element={<TenantAdminRoutes />}
        />
      </Routes>

    </BrowserRouter>

  );

}

export default App;