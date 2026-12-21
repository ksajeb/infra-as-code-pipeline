import { useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useCart } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import MobileCartBar from './components/MobileCartBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import RestaurantPage from './pages/RestaurantPage.jsx';
import Auth from './pages/Auth.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Profile from './pages/Profile.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

function Layout() {
  const { pathname } = useLocation();
  const { count } = useCart();
  // useEffect(() => window.scrollTo(0, 0), [pathname]);
   useEffect(() => {
  window.scrollTo(0, 0);
}, [pathname]);
  return (
    <>
      <Navbar />
      <main className={`mx-auto max-w-7xl px-4 pt-6 ${count ? 'pb-28 md:pb-10' : 'pb-10'}`}><Outlet /></main>
      <CartDrawer />
      <MobileCartBar />
    </>
  );
}

const NotFound = () => (
  <div className="card mx-auto max-w-md py-14 text-center">
    <p className="text-5xl">🍕</p>
    <p className="mt-3 text-lg font-extrabold">This page went missing</p>
    <Link to="/" className="btn-primary mt-4">Back to home</Link>
  </div>
);

export default function App() {
  return (
    <>
      <Toaster position="top-center" toastOptions={{ style: { fontWeight: 600 } }} />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="restaurant/:id" element={<RestaurantPage />} />
          <Route path="login" element={<Auth mode="login" />} />
          <Route path="signup" element={<Auth mode="signup" />} />
          <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="admin" element={<ProtectedRoute admin><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
