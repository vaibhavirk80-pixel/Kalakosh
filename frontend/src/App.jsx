import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MandalaBg from './components/MandalaBg';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import BrowseProducts from './pages/BrowseProducts';
import ProductDetails from './pages/ProductDetails';
import ArtisansList from './pages/ArtisansList';
import ArtisanProfile from './pages/ArtisanProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerEnquiries from './pages/CustomerEnquiries';
import ArtisanDashboard from './pages/ArtisanDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<BrowseProducts />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/artisans" element={<ArtisansList />} />
        <Route path="/artisans/:id" element={<ArtisanProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/my-enquiries"
          element={
            <ProtectedRoute roles={['customer']}>
              <CustomerEnquiries />
            </ProtectedRoute>
          }
        />
        <Route
          path="/artisan/dashboard"
          element={
            <ProtectedRoute roles={['artisan']}>
              <ArtisanDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col relative">
            <MandalaBg />
            <Navbar />
            <main className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}