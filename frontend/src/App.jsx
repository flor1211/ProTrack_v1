import { BrowserRouter, Routes, Route } from "react-router-dom";

import InstitutionalRoutes from "./routes/InstitutionalRoutes";
import SupplierRoutes from "./routes/SupplierRoutes";
import TenantAdminRoutes from "./routes/TenantAdminRoutes";

import Unauthorized from "./pages/common/Unauthorized";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Supplier Portal */}
        <Route path="/supplier/*" element={<SupplierRoutes />} />

        {/* Tenant Admin Portal */}
        <Route path="/tenantadmin/*" element={<TenantAdminRoutes />} />

        {/* Common */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Institutional Portal (catch-all, keep LAST) */}
        <Route path="/*" element={<InstitutionalRoutes />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;