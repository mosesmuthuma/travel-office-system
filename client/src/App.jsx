import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/DashboardLayout';
import Login from './components/Login';
import Register from './components/Register';
import TourList from './components/TourList';
import TourDetail from './components/TourDetail';
import Checkout from './components/Checkout';
import MyBookings from './components/MyBookings';
import UserProfile from './components/UserProfile';
import AdminDashboard from './components/AdminDashboard';
import { logoutUser } from './services/authService';

export default function App() {
  const [userToken, setUserToken] = useState(localStorage.getItem('token'));
const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  };

  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const isAdmin = currentUser?.role === 'admin';
 useEffect(() => {
    const handleStorageChange = () => {
      setUserToken(localStorage.getItem('token'));
      setCurrentUser(getStoredUser());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    logoutUser();
    setUserToken(null);
    setCurrentUser(null);
  };
  return (
    <BrowserRouter>
      <Routes>
        {/* Standalone Auth Pages */}
        <Route
          path="/login"
          element={<Login onLogin={() => setUserToken(localStorage.getItem('token'))} />}
        />
        <Route path="/register" element={<Register />} />

        {/* Animated Tour Dashboard Shell */}
        <Route
          element={
            <DashboardLayout
              isAdmin={isAdmin}
              userToken={userToken}
              onLogout={handleLogout}
            />
          }
        >
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<AdminDashboard />} />
          <Route path="/tours" element={<TourList />} />
          <Route path="/tours/:id" element={<TourDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/bookings" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}