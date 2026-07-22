import { useState } from "react";

import { useAuth } from "../context/AuthContext";

import useForm from "../hooks/useForm";
import useToast from "../hooks/useToast";

import ToastContainer from "../components/ToastContainer";

import api from "../api";


export default function ProfilePage() {


    const {

        user,

        setUser

    } = useAuth();


    const {

        toast,

        showToast

    } = useToast();


    const [avatar, setAvatar] = useState(null);


    const [loading, setLoading] = useState(false);



    const {

        values,

        handleChange,

        setFieldValue

    } = useForm({


        name: user?.name || "",


        password: ""

    });



    // ================================
    // Update Profile
    // ================================

    const handleSubmit = async (e) => {


        e.preventDefault();


        try {


            setLoading(true);



            const formData = new FormData();


            formData.append(

                "name",

                values.name

            );



            if (values.password) {

                formData.append(

                    "password",

                    values.password

                );

            }



            if (avatar) {

                formData.append(

                    "avatar",

                    avatar

                );

            }



            const res = await api.put(

                "/me",

                formData,

                {

                    headers: {

                        "Content-Type":

                            "multipart/form-data"

                    }

                }

            );



            setUser(res.data.user);



            showToast(

                "Profile updated successfully",

                "success"

            );


        }

        catch (error) {


            console.error(error);


            showToast(

                "Profile update failed",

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



            <div className="profile-page">


                <div className="profile-card">


                    <h2>

                        My Profile

                    </h2>



                    <div className="avatar-section">


                        <img


                            src={

                                user?.avatar_url ||

                                "https://ui-avatars.com/api/?name=User"

                            }


                            alt="avatar"


                            className="profile-avatar"


                        />



                        <input


                            type="file"


                            accept="image/*"


                            onChange={(e) =>

                                setAvatar(e.target.files[0])

                            }


                        />


                    </div>




                    <form onSubmit={handleSubmit}>


                        <label>

                            Name

                        </label>


                        <input


                            type="text"


                            name="name"


                            value={values.name}


                            onChange={handleChange}


                        />




                        <label>

                            Email

                        </label>


                        <input


                            type="email"


                            value={user?.email || ""}


                            disabled


                        />




                        <label>

                            Role

                        </label>


                        <input


                            value={user?.role || ""}


                            disabled


                        />





                        <label>

                            New Password

                        </label>


                        <input


                            type="password"


                            name="password"


                            placeholder="Enter new password"


                            value={values.password}


                            onChange={handleChange}


                        />





                        <button

                            disabled={loading}

                        >


                            {

                                loading

                                    ?

                                    "Updating..."

                                    :

                                    "Update Profile"

                            }


                        </button>



                    </form>


                </div>


            </div>


        </>

    );

}