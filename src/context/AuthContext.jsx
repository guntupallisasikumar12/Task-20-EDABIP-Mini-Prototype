import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../api";

const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    // =====================================
    // Load Current User
    // =====================================

    const loadUser = async () => {

        const token = localStorage.getItem("token");

        if (!token) {

            setLoading(false);

            return;
        }

        try {

            const res = await api.get("/me");

            setUser(res.data.user);

        }

        catch (err) {

            console.log(err);

            localStorage.removeItem("token");

            setUser(null);

        }

        finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        loadUser();

    }, []);

    // =====================================
    // Login
    // =====================================

    const login = async (email, password) => {

        const res = await api.post("/login", {

            email,

            password,

        });

        localStorage.setItem(

            "access_token",

            res.data.access_token

        );

        setUser(res.data.user);

        return res.data;

    };

    // =====================================
    // Register
    // =====================================

    const register = async (formData) => {

        const res = await api.post(

            "/register",

            formData

        );

        return res.data;

    };

    // =====================================
    // Logout
    // =====================================

    const logout = async () => {

        try {

            await api.get("/logout");

        }

        catch (err) {

            console.log(err);

        }

        localStorage.removeItem("token");

        setUser(null);

    };

    // =====================================
    // Refresh User
    // =====================================

    const refreshUser = () => {

        loadUser();

    };

    return (

        <AuthContext.Provider

            value={{

                user,

                loading,

                login,

                logout,

                register,

                refreshUser,

                isAuthenticated: !!user

            }}

        >

            {children}

        </AuthContext.Provider>

    );

}

// =====================================
// Custom Hook
// =====================================

export function useAuth() {

    return useContext(AuthContext);

}