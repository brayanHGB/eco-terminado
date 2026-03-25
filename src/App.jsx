import './global.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/header'
import Navigation from './components/Navigation'
import AuthForm from './pages/login'
import ActivitiesPage from './pages/Actividades'
import DashboardPage from './pages/Dashborad'
import RankingMobile from './pages/Ranking'
import ProfileMobile from './pages/Profile'
import Home from './pages/Home'
import TipsPage from './pages/Tips'
import TestDB from './pages/TestDB'
import DiagnosticDB from './pages/DiagnosticDB'
import RecuperarDatos from './pages/RecuperarDatos'
import AuditComplete from './pages/AuditComplete'
import MigrationTools from './pages/MigrationTools'
import CleanupDatabase from './pages/CleanupDatabase'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { useEffect } from 'react'

// Componente para rutas protegidas
function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();
    
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    return children;
}


function HomeRedirect() {
    const { isAuthenticated } = useAuth();
    
    if (isAuthenticated) {
        return <Home />;
    } else {
        return <Navigate to="/login" replace />;
    }
}

function AppRoutes() {
    return (
        <>
            <Header />
            <Navigation />
            <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/login" element={<AuthForm />} />
                <Route path="/testdb" element={<TestDB />} />
                <Route path="/diagnostic" element={<DiagnosticDB />} />
                <Route path="/recuperar" element={<RecuperarDatos />} />
                <Route path="/audit" element={<AuditComplete />} />
                <Route path="/migration" element={<MigrationTools />} />
                <Route path="/cleanup" element={<CleanupDatabase />} />
                <Route path="/actividades" element={
                    <ProtectedRoute>
                        <ActivitiesPage />
                    </ProtectedRoute>
                } />
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <DashboardPage />
                    </ProtectedRoute>
                } />
                <Route path="/ranking" element={
                    <ProtectedRoute>
                        <RankingMobile />
                    </ProtectedRoute>
                } />
                <Route path="/profile" element={
                    <ProtectedRoute>
                        <ProfileMobile />
                    </ProtectedRoute>
                } />
                <Route path="/tips" element={
                    <ProtectedRoute>
                        <TipsPage />
                    </ProtectedRoute>
                } />
            </Routes>
        </>
    );
}

function App() {
    useEffect(() => {
        AOS.init({
            duration: 1000,
            easing: 'ease-out-cubic',
            once: true,
            offset: 100,
            delay: 100,
        });
    }, []);

    return(
        <AuthProvider>
            <Router>
                <AppRoutes />
            </Router>
        </AuthProvider>
    )
}

export default App