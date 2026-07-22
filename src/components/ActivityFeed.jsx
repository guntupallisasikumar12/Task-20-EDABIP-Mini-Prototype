import { useEffect, useState } from "react";
import api from "../api";
import { useSocket } from "../context/SocketContext";

export default function ActivityFeed() {

    const socket = useSocket();

    const [activities, setActivities] = useState([]);

    const [loading, setLoading] = useState(true);

    // =====================================
    // Fetch Activity Log
    // =====================================

    const fetchActivities = async () => {

        try {

            setLoading(true);

            const res = await api.get("/activity");

            setActivities(res.data.activity);

        }

        catch (err) {

            console.error(err);

        }

        finally {

            setLoading(false);

        }

    };

    // =====================================
    // Initial Load
    // =====================================

    useEffect(() => {

        fetchActivities();

    }, []);

    // =====================================
    // Real-Time Updates
    // =====================================

    useEffect(() => {

        if (!socket) return;

        socket.on("activity_update", () => {

            fetchActivities();

        });

        return () => {

            socket.off("activity_update");

        };

    }, [socket]);

    // =====================================
    // Time Formatter
    // =====================================

    const timeAgo = (dateString) => {

        const seconds = Math.floor(
            (new Date() - new Date(dateString)) / 1000
        );

        if (seconds < 60)
            return "Just now";

        const minutes = Math.floor(seconds / 60);

        if (minutes < 60)
            return `${minutes} min ago`;

        const hours = Math.floor(minutes / 60);

        if (hours < 24)
            return `${hours} hour${hours > 1 ? "s" : ""} ago`;

        const days = Math.floor(hours / 24);

        return `${days} day${days > 1 ? "s" : ""} ago`;

    };

    return (

        <div className="card">

            <h2>

                Recent Activity

            </h2>

            {

                loading ? (

                    <p>

                        Loading...

                    </p>

                ) : activities.length === 0 ? (

                    <p>

                        No recent activity.

                    </p>

                ) : (

                    <div>

                        {

                            activities.map((item) => (

                                <div

                                    key={item.id}

                                    className="activity-item"

                                >

                                    <div>

                                        <strong>

                                            {item.name}

                                        </strong>

                                        <span>

                                            {" "}
                                            ({item.role})
                                        </span>

                                    </div>

                                    <div>

                                        {item.action}

                                    </div>

                                    <small>

                                        {timeAgo(item.created_at)}

                                    </small>

                                    <hr />

                                </div>

                            ))

                        }

                    </div>

                )

            }

        </div>

    );

}