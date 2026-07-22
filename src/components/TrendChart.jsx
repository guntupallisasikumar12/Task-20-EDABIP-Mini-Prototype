import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";


export default function TrendChart({

    data = [],

    loading = false

}) {


    if (loading) {

        return (

            <div className="chart-card">

                <h3>

                    Metric Trend

                </h3>

                <p>

                    Loading...

                </p>

            </div>

        );

    }


    if (data.length === 0) {

        return (

            <div className="chart-card">

                <h3>

                    Metric Trend

                </h3>

                <p>

                    No trend data available.

                </p>

            </div>

        );

    }


    return (

        <div className="chart-card">

            <h3>

                12 Month Metric Trend

            </h3>


            <ResponsiveContainer

                width="100%"

                height={320}

            >

                <AreaChart

                    data={data}

                    margin={{

                        top: 20,

                        right: 20,

                        left: 10,

                        bottom: 20

                    }}

                >

                    <CartesianGrid

                        strokeDasharray="3 3"

                    />


                    <XAxis

                        dataKey="month"

                    />


                    <YAxis />


                    <Tooltip />


                    <Legend />


                    <Area

                        type="monotone"

                        dataKey="total_value"

                        name="Metric Value"

                        stroke="#1976d2"

                        fill="#1976d2"

                        fillOpacity={0.3}

                    />


                </AreaChart>


            </ResponsiveContainer>


        </div>

    );

}