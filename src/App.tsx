import { useState, useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';
import { ProtectedRoute } from './routes/protected-route';
const AuthPage = lazy(() => import('./components/auth').then(module => ({ default: module.AuthPage })));
const Dashboard = lazy(() => import('./components/dashboard').then(module => ({ default: module.Dashboard })));
const AddTransaction = lazy(() => import('./components/add-transactions').then(module => ({ default: module.AddTransaction })));
import './App.css'


function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true); // Add loading state to prevent flicker

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return null; // Or a loading spinner

  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>Loading...</div>}>
      <Routes>
        {/* Public Routes: Redirect to /dashboard if already logged in */}
        <Route
          path="/login"
          element={session ? <Navigate to="/dashboard" /> : <AuthPage isSignup={false} />}
        />
        <Route
          path="/signup"
          element={session ? <Navigate to="/dashboard" /> : <AuthPage isSignup={true} />}
        />

        {/* Root Path Redirect */}
        <Route
          path="/"
          element={<Navigate to={session ? "/dashboard" : "/login"} />}
        />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute session={session} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/add-transaction" element={<AddTransaction />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}


export default App
