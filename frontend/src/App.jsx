import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import CatalogPage from './pages/CatalogPage';
import ItemPage from './pages/ItemPage';
import PaymentPage from './pages/PaymentPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import './index.css';
import NotificationsPage from './pages/NotificationsPage';

function NavBar() {
    const { user, logout } = useAuth();
    return (
        <div className="navbar">
            <div className="container">
                <Link to="/" className="brand">SportRental</Link>
                <div>
                    <Link to="/">Каталог</Link>
                    {user ? (
                        <>
                            <Link to="/profile">Профиль</Link>
                            <Link to="/notifications">Уведомления</Link>
                            <button className="btn-logout" onClick={logout}>Выйти</button>
                            <span className="user-info">Привет, {user.name}</span>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Вход</Link>
                            <Link to="/register">Регистрация</Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <NavBar />
                <Routes>
                    <Route path="/" element={<CatalogPage />} />
                    <Route path="/item/:id" element={<ItemPage />} />
                    <Route path="/payment/:bookingId" element={<PaymentPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;