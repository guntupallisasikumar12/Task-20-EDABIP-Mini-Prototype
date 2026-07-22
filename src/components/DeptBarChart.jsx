import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

export default function DeptBarChart({

    data = [],

    loading = false

}) {

    if (loading) {

        return (

            <div className="chart-card">

                <h3>Department Metrics</h3>

                <p>Loading...</p>

            </div>

        );

    }

    if (data.length === 0) {

        return (

            <div className="chart-card">

                <h3>Department Metrics</h3>

                <p>No data available.</p>

            </div>

        );

    }

    return (

        <div className="chart-card">

            <h3>

                Metric Value by Department

            </h3>

            <ResponsiveContainer
                width="100%"
                height={320}
            >

                <BarChart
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
                        dataKey="department"
                    />

                    <YAxis />

                    <Tooltip />

                    <Legend />

                    <Bar
                        dataKey="total_value"
                        name="Metric Value"
                        fill="#1976d2"
                        radius={[6, 6, 0, 0]}
                    />

                </BarChart>

            </ResponsiveContainer>

        </div>

    );

}