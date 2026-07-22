import {

  BrowserRouter,

  Routes,

  Route,

  Navigate

} from "react-router-dom";


import LoginPage from "./pages/LoginPage";

import Dashboard from "./pages/Dashboard";

import DataManagement from "./pages/DataManagement";

import ProfilePage from "./pages/ProfilePage";


import ProtectedRoute from "./components/ProtectedRoute";

import RoleRoute from "./components/RoleRoute";


import { AuthProvider } from "./context/AuthContext";

import { ThemeProvider } from "./context/ThemeContext";

import { SocketProvider } from "./context/SocketContext";


import "./App.css";



function App() {


  return (

    <AuthProvider>

      <ThemeProvider>

        <SocketProvider>


          <BrowserRouter>


            <Routes>


              {/* Public Route */}


              <Route

                path="/login"

                element={<LoginPage />}

              />




              {/* Protected Dashboard */}


              <Route

                path="/dashboard"

                element={


                  <ProtectedRoute>


                    <Dashboard />


                  </ProtectedRoute>


                }

              />






              {/* Data Management */}

              {/* Admin + Analyst only */}


              <Route

                path="/data"

                element={


                  <ProtectedRoute>


                    <RoleRoute

                      allowedRoles={[

                        "admin",

                        "analyst"

                      ]}

                    >


                      <DataManagement />


                    </RoleRoute>


                  </ProtectedRoute>


                }

              />






              {/* Profile */}


              <Route

                path="/profile"

                element={


                  <ProtectedRoute>


                    <ProfilePage />


                  </ProtectedRoute>


                }

              />






              {/* Default Route */}


              <Route

                path="/"

                element={


                  <Navigate

                    to="/dashboard"

                    replace

                  />


                }

              />





              {/* 404 */}


              <Route

                path="*"

                element={


                  <div

                    style={{

                      textAlign: "center",

                      marginTop: "100px"

                    }}

                  >

                    <h1>

                      404

                    </h1>


                    <h3>

                      Page Not Found

                    </h3>


                  </div>


                }

              />



            </Routes>


          </BrowserRouter>


        </SocketProvider>


      </ThemeProvider>


    </AuthProvider>


  );

}



export default App;