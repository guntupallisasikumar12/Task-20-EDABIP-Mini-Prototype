import { useEffect, useState } from "react";
import { useSocket } from "../context/SocketContext";

export default function NotificationBell() {

    const socket = useSocket();

    const [notifications, setNotifications] = useState([]);

    const [open, setOpen] = useState(false);

    useEffect(() => {

        if (!socket) return;

        const handleActivity = (data) => {

            setNotifications((prev) => [

                {
                    id: Date.now(),
                    message: data.action,
                    time: new Date().toLocaleTimeString()
                },

                ...prev

            ]);

        };

        socket.on("activity_update", handleActivity);

        return () => {

            socket.off("activity_update", handleActivity);

        };

    }, [socket]);

    const toggleNotifications = () => {

        setOpen(!open);

        if (!open) {

            setNotifications([]);

        }

    };

    return (

        <div className="notification-container">

            <button

                className="notification-btn"

                onClick={toggleNotifications}

            >

                🔔

                {

                    notifications.length > 0 && (

                        <span className="badge">

                            {notifications.length}

                        </span>

                    )

                }

            </button>

            {

                open && (

                    <div className="notification-dropdown">

                        <h4>

                            Notifications

                        </h4>

                        {

                            notifications.length === 0 ? (

                                <p>

                                    No new notifications

                                </p>

                            ) : (

                                notifications.map((item) => (

                                    <div

                                        key={item.id}

                                        className="notification-item"

                                    >

                                        <p>

                                            {item.message}

                                        </p>

                                        <small>

                                            {item.time}

                                        </small>

                                    </div>

                                ))

                            )

                        }

                    </div>

                )

            }

        </div>

    );

}