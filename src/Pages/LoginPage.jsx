import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import useForm from "../hooks/useForm";
import useToast from "../hooks/useToast";

import ToastContainer from "../components/ToastContainer";


export default function LoginPage() {

    const navigate = useNavigate();

    const { login } = useAuth();

    const { toast, showToast } = useToast();

    const [loading, setLoading] = useState(false);

    const {

        values,

        errors,

        handleChange,

        validate

    } = useForm({

        email: "",

        password: ""

    });

    const handleSubmit = async (e) => {

        e.preventDefault();

        const isValid = validate({

            email: {

                required: true,

                email: true

            },

            password: {

                required: true,

                minLength: 6

            }

        });

        if (!isValid) return;

        try {

            setLoading(true);

            await login(

                values.email,

                values.password

            );

            showToast(

                "Login Successful",

                "success"

            );

            setTimeout(() => {

                navigate("/dashboard");

            }, 800);

        }

        catch (err) {

            showToast(

                err.response?.data?.message ||

                "Invalid email or password",

                "error"

            );

        }

        finally {

            setLoading(false);

        }

    };

    return (

        <>

            <ToastContainer toast={toast} />

            <div className="login-page">

                <div className="login-card">

                    <h1>EDABIP</h1>

                    <h3>

                        Enterprise Analytics Dashboard

                    </h3>

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">

                            <label>Email</label>

                            <input

                                type="email"

                                name="email"

                                value={values.email}

                                onChange={handleChange}

                                placeholder="Enter email"

                            />

                            {

                                errors.email &&

                                <small className="error">

                                    {errors.email}

                                </small>

                            }

                        </div>

                        <div className="form-group">

                            <label>Password</label>

                            <input

                                type="password"

                                name="password"

                                value={values.password}

                                onChange={handleChange}

                                placeholder="Enter password"

                            />

                            {

                                errors.password &&

                                <small className="error">

                                    {errors.password}

                                </small>

                            }

                        </div>

                        <button

                            type="submit"

                            disabled={loading}

                        >

                            {

                                loading

                                    ? "Logging in..."

                                    : "Login"

                            }

                        </button>

                    </form>

                </div>

            </div>

        </>

    );

}