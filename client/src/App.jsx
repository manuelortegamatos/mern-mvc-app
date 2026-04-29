// src/App.js
import {Routes, Route,useNavigate } from 'react-router-dom';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Services from './pages/Services.jsx';
import Booking from './pages/Booking.jsx';
import Dashboard from './pages/ProtectedPage.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Navbar from './components/Navbar.jsx';
import './styles/Global.css';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useEffect,useRef } from 'react';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function App() {

  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const prevAuthState = useRef({ user, loading });

  useEffect(() => {

    if(loading) return; // Wait until loading is done

    const prev = prevAuthState.current;
    if((prev.user && !user) || (prev.user?.role === 'admin' && user?.role !== 'admin')) {
      // If we had a user and now don't, or if we had an admin and now don't, redirect to home
      navigate('/', { replace: true });
    }
    prevAuthState.current = { user, loading };

    console.log(window.location.origin);
  }, [user, loading, navigate]);
  
  return (
      <>
      <Header />
      <Navbar /> 
      <main>
        <div className="App">
          {/* ... The rest of your app components ... */}
        </div>
        <Routes>
            {/* Public Routes - No auth required */}
            <Route path="/register" element={<Register />} />
            <Route path='/login' element={<Login />} />
            <Route path="/services" element={<Services />} />
            <Route path="/book" element={<Booking />} />
            <Route path="/" element={<Home />} />
            <Route path='/unauthorized' element={<Unauthorized />} />

          {/* Public Routes */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/register" element={<Register />} />
            <Route path='/login' element={<Login />} />
          </Route>

          {/* Standard Protected Route */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          {/* Admin Only Route */}
          <Route 
            path="/admin/users"
            element={
              <ProtectedRoute adminOnly={true}>
                  <AdminDashboard /> 
              </ProtectedRoute>
            }
            />

          </Routes>
            
      </main>
      <Footer />  
     </>
  );
}
export default App;