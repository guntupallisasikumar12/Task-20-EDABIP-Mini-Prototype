import { useState } from "react";

export default function useToast() {

    const [toast, setToast] = useState({

        show: false,

        message: "",

        type: "success"

    });

    // =====================================
    // Show Toast
    // =====================================

    const showToast = (message, type = "success") => {

        setToast({

            show: true,

            message,

            type

        });

        setTimeout(() => {

            setToast({

                show: false,

                message: "",

                type: "success"

            });

        }, 3000);

    };

    // =====================================
    // Hide Toast
    // =====================================

    const hideToast = () => {

        setToast({

            show: false,

            message: "",

            type: "success"

        });

    };

    return {

        toast,

        showToast,

        hideToast

    };

}