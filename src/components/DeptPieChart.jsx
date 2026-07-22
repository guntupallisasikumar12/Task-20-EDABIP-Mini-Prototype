import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from "recharts";

const COLORS = [
    "#1976d2",
    "#4caf50",
    "#ff9800",
    "#e91e63",
    "#9c27b0"
];

export default function DeptPieChart({

    data = [],

    loading = false

}) {

    if (loading) {

        return (

            <div className="chart-card">

                <h3>Department Share</h3>

                <p>Loading...</p>

            </div>

        );

    }

    if (data.length === 0) {

        return (

            <div className="chart-card">

                <h3>Department Share</h3>

                <p>No data available.</p>

            </div>

        );

    }

    return (

        <div className="chart-card">

            <h3>

                Department Contribution

            </h3>

            <ResponsiveContainer
                width="100%"
                height={320}
            >

                <PieChart>

                    <Pie

                        data={data}

                        dataKey="total_value"

                        nameKey="department"

                        cx="50%"

                        cy="50%"

                        outerRadius={110}

                        label={({ department, percent }) =>

                            `${department} ${(percent * 100).toFixed(0)}%`

                        }

                    >

                        {

                            data.map((entry, index) => (

                                <Cell

                                    key={index}

                                    fill={

                                        COLORS[
                                        index % COLORS.length
                                        ]

                                    }

                                />

                            ))

                        }

                    </Pie>

                    <Tooltip />

                    <Legend />

                </PieChart>

            </ResponsiveContainer>

        </div>

    );

}