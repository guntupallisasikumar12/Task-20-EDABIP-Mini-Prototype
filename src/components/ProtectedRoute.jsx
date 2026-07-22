import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {

    const {

        user,

        loading

    } = useAuth();

    // Show loading while checking authentication
    if (loading) {

        return (

            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100vh",
                    fontSize: "20px",
                    fontWeight: "bold"
                }}
            >
                Loading...
            </div>

        );

    }

    // Redirect if user is not logged in
    if (!user) {

        return <Navigate to="/login" replace />;

    }

    // Render protected page
    return children;

}