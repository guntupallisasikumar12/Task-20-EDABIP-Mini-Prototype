import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RoleRoute({

    children,

    allowedRoles = []

}) {

    const {

        user,

        loading

    } = useAuth();

    // Wait until authentication is checked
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

    // Not logged in
    if (!user) {

        return <Navigate to="/login" replace />;

    }

    // User doesn't have permission
    if (!allowedRoles.includes(user.role)) {

        return (

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100vh",
                    textAlign: "center"
                }}
            >

                <h1
                    style={{
                        fontSize: "60px",
                        color: "#d32f2f"
                    }}
                >
                    403
                </h1>

                <h2>

                    Access Denied

                </h2>

                <p>

                    You don't have permission to access this page.

                </p>

            </div>

        );

    }

    // User has permission
    return children;

}