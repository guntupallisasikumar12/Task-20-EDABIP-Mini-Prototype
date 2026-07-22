import axios from "axios";


// Backend URL

const api = axios.create({

    baseURL: "http://localhost:5000/api",

    headers: {

        "Content-Type": "application/json"

    }

});



// ============================
// REQUEST INTERCEPTOR
// Attach JWT Token
// ============================


api.interceptors.request.use(

    (config) => {


        const token = localStorage.getItem(
            "access_token"
        );


        if (token) {


            config.headers.Authorization =

                `Bearer ${token}`;

        }


        return config;


    },


    (error) => {

        return Promise.reject(error);

    }

);





// ============================
// RESPONSE INTERCEPTOR
// Refresh Expired Token
// ============================


api.interceptors.response.use(


    (response) => {


        return response;


    },


    async (error) => {


        const originalRequest = error.config;



        if (

            error.response?.status === 401 &&

            !originalRequest._retry

        ) {


            originalRequest._retry = true;



            try {


                const refreshToken =

                    localStorage.getItem(
                        "refresh_token"
                    );



                const response = await axios.post(

                    "http://localhost:5000/api/refresh",

                    {},

                    {

                        headers: {

                            Authorization:

                                `Bearer ${refreshToken}`

                        }

                    }

                );



                const newAccessToken =

                    response.data.access_token;



                localStorage.setItem(

                    "access_token",

                    newAccessToken

                );



                originalRequest.headers.Authorization =

                    `Bearer ${newAccessToken}`;



                return api(originalRequest);



            }

            catch (refreshError) {



                localStorage.removeItem(
                    "access_token"
                );


                localStorage.removeItem(
                    "refresh_token"
                );


                window.location.href = "/login";


            }

        }



        return Promise.reject(error);


    }

);



export default api;