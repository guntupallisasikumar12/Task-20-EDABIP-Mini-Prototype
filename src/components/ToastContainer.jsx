export default function ToastContainer({ toast }) {

    if (!toast || !toast.show) return null;

    const backgroundColors = {

        success: "#28a745",

        error: "#dc3545",

        warning: "#ffc107",

        info: "#17a2b8"

    };

    const icons = {

        success: "✅",

        error: "❌",

        warning: "⚠️",

        info: "ℹ️"

    };

    return (

        <div
            className={`toast-container ${toast.type}`}
        >

            <span className="toast-icon">

                {icons[toast.type]}

            </span>

            <span className="toast-message">

                {toast.message}

            </span>

            <div

                className="toast-color"

                style={{

                    background:

                        backgroundColors[toast.type]

                }}

            />

        </div>

    );

}