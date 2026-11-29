import Admin from "./components/Admin";
import MainLayouts from "./layouts/MainLayouts";
import Home from "./components/pages/Home";
import ProductDetails from "./components/pages/ProductDetails";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/pages/Login";
import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route element={<MainLayouts />}>
        <Route path="/" index element={<Home />} />
        {/* <Route path="/admin" element={<Admin />} /> */}
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
