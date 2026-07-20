import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import InstitutionalRoutes from "./routes/InstitutionalRoutes";
import SupplierRoutes from "./routes/SupplierRoutes";
import Unauthorized from "./pages/common/Unauthorized";

function App() {
  return (
    <BrowserRouter>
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

      </Routes >
    </BrowserRouter >
  );
}

export default App;
