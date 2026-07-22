import { useEffect, useState } from "react";

import api from "../api";

import Navbar from "../components/Navbar";

import FilterBar from "../components/FilterBar";

import KPICards from "../components/KPICards";

import TrendChart from "../components/TrendChart";

import DeptBarChart from "../components/DeptBarChart";

import DeptPieChart from "../components/DeptPieChart";

import TopMetricsTable from "../components/TopMetricsTable";

import ActivityFeed from "../components/ActivityFeed";

import { useSocket } from "../context/SocketContext";


export default function Dashboard() {


    const socket = useSocket();


    const [filters, setFilters] = useState({

        department: "",

        from: "",

        to: "",

        search: ""

    });



    const [kpis, setKpis] = useState({});

    const [trend, setTrend] = useState([]);

    const [department, setDepartment] = useState([]);

    const [topMetrics, setTopMetrics] = useState([]);

    const [activity, setActivity] = useState([]);



    const [loading, setLoading] = useState(true);



    // ==========================
    // Load Dashboard Data
    // ==========================


    useEffect(() => {

        loadDashboard();

    }, [filters]);



    async function loadDashboard() {


        try {


            setLoading(true);



            const query =

                `department=${filters.department}&from=${filters.from}&to=${filters.to}`;



            const [

                kpiRes,

                trendRes,

                deptRes,

                topRes,

                activityRes


            ] = await Promise.all([


                api.get(`/kpis?${query}`),


                api.get(

                    `/metrics/trend?${query}`

                ),


                api.get(

                    `/metrics/by-department?${query}`

                ),


                api.get(

                    "/metrics/top"

                ),


                api.get(

                    "/activity"

                )


            ]);



            setKpis(

                kpiRes.data

            );


            setTrend(

                trendRes.data.data

            );


            setDepartment(

                deptRes.data.data

            );


            setTopMetrics(

                topRes.data.data

            );


            setActivity(

                activityRes.data.data

            );


        }

        catch (error) {

            console.log(error);

        }

        finally {


            setLoading(false);


        }


    }





    // ==========================
    // Socket Real Time Activity
    // ==========================


    useEffect(() => {


        if (!socket)

            return;



        socket.on(

            "activity_update",

            (data) => {


                setActivity(prev => [

                    data,

                    ...prev

                ]);



                loadDashboard();


            }

        );



        return () => {


            socket.off(

                "activity_update"

            );


        };


    }, [socket]);




    return (

        <>


            <Navbar />



            <div className="dashboard-container">



                <h1>

                    EDABIP Analytics Dashboard

                </h1>




                {/* Filters */}


                <FilterBar

                    filters={filters}

                    onFilterChange={setFilters}

                />





                {/* KPI Section */}


                <KPICards

                    data={kpis}

                    loading={loading}

                />






                <div className="chart-row">


                    <div className="chart-box">


                        <TrendChart

                            data={trend}

                            loading={loading}

                        />


                    </div>



                    <div className="chart-box">


                        <DeptBarChart

                            data={department}

                            loading={loading}

                        />


                    </div>



                </div>







                <div className="chart-row">


                    <div className="chart-box">


                        <DeptPieChart

                            data={department}

                            loading={loading}

                        />


                    </div>



                    <div className="chart-box">


                        <TopMetricsTable

                            data={topMetrics}

                            loading={loading}

                        />


                    </div>



                </div>







                {/* Activity Feed */}



                <div className="activity-section">


                    <ActivityFeed

                        activities={activity}

                    />


                </div>




            </div>


        </>

    );


}