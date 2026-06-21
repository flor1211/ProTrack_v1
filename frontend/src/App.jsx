import { BrowserRouter, Routes, Route } from "react-router-dom";

import SupplierRoutes from "./routes/SupplierRoutes";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/supplier/*"
          element={<SupplierRoutes />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;