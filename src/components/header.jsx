import Logo from '../assets/Logo.png'
import '../styles/header.css'
import { FaUserCircle } from "react-icons/fa";
import { MdLogout } from "react-icons/md";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logout } from '../firebase/auth';

function Header() {
    const navigate = useNavigate();
    const { user, isAuthenticated, userName } = useAuth();

    const handleLogoClick = () => {
        navigate('/');
    };

    const handleLogout = async () => {
        try {
            const result = await logout();
            if (result.success) {
                alert('Sesión cerrada exitosamente');
                navigate('/');
            }
        } catch (error) {
            console.error('Error al cerrar sesión:', error);    
        }
    };

    return(
        <header data-aos="fade-down" data-aos-duration="800">
            <div className="container-header">
                <div className="logo" onClick={handleLogoClick} style={{ cursor: 'pointer' }} data-aos="fade-right" data-aos-delay="200">
                    <figure>
                        <img src={Logo} alt="Logo" className='logo-img'/>
                    </figure>
                </div>

                <div className="container-user" data-aos="fade-left" data-aos-delay="400">
                    {isAuthenticated && (
                        <div className="user-info-header" data-aos="zoom-in" data-aos-delay="600">
                            <div className="user-avatar-header" data-aos="bounce" data-aos-delay="800">
                                {user.photoURL ? (
                                    <img src={user.photoURL} alt="Avatar" className="user-photo" />
                                ) : (
                                    <FaUserCircle className="user-icon" />
                                )}
                            </div>
                            <div className="user-details-header" data-aos="fade-up" data-aos-delay="1000">
                                <span className="user-name-header">{userName}</span>
                                <span className="user-email-header">{user.email}</span>
                            </div>
                            <button onClick={handleLogout} className="logout-button-header" data-aos="rotate" data-aos-delay="1200">
                                <MdLogout />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Header