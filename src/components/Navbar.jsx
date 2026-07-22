import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import NotificationBell from "./NotificationBell";

export default function Navbar() {

    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const { isDark, toggleTheme } = useTheme();

    const handleLogout = async () => {

        try {

            await logout();

        } catch (err) {

            console.error(err);

        }

        navigate("/login");

    };

    return (

        <nav className="navbar">

            {/* Left */}

            <div className="navbar-left">

                <h2 className="logo">

                    EDABIP

                </h2>

                <Link to="/dashboard">

                    Dashboard

                </Link>

                {

                    user &&
                    (user.role === "admin" ||
                        user.role === "analyst") && (

                        <Link to="/data">

                            Data Management

                        </Link>

                    )

                }

                <Link to="/profile">

                    Profile

                </Link>

            </div>

            {/* Right */}

            <div className="navbar-right">

                <NotificationBell />

                <button

                    className="theme-btn"

                    onClick={toggleTheme}

                >

                    {

                        isDark

                            ? "☀"

                            : "🌙"

                    }

                </button>

                <div className="user-info">

                    <img

                        src={
                            user?.avatar_url ||

                            "https://ui-avatars.com/api/?name=User"
                        }

                        alt="avatar"

                        className="avatar"

                    />

                    <span>

                        {user?.name || "User"}

                    </span>

                </div>

                <button

                    className="logout-btn"

                    onClick={handleLogout}

                >

                    Logout

                </button>

            </div>

        </nav>

    );

}