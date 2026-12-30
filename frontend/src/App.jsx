import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { Loading } from "./components/ui";
import { useAuth } from "./context/AuthContext";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import TrackPage from "./pages/TrackPage";
import KitchenPage from "./pages/KitchenPage";
import ManageMenuPage from "./pages/ManageMenuPage";
import { LoginPage, SignupPage } from "./pages/AuthPages";
function Protected({ children, staff = false }) {
  const { user, checking } = useAuth();
  if (checking) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (staff && user.role !== "staff") return <Navigate to="/" replace />;
  return children;
}
export default function App() {
  return <div className="min-h-screen">
    <Navbar />
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Routes>
        <Route path="/" element={<MenuPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/track" element={<Protected><TrackPage /></Protected>} />
        <Route path="/kitchen" element={<Protected staff><KitchenPage /></Protected>} />
        <Route path="/manage-menu" element={<Protected staff><ManageMenuPage /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <footer className="py-6 text-center text-sm text-stone-500">Baithak Restaurant • Order at your table • Pay at the counter</footer>
  </div>;
}
