export default function KPICards({

    data,

    loading

}) {

    if (loading) {

        return (

            <div className="kpi-grid">

                {[1, 2, 3, 4].map((item) => (

                    <div
                        key={item}
                        className="kpi-card"
                    >

                        <h3>Loading...</h3>

                        <p>Please wait</p>

                    </div>

                ))}

            </div>

        );

    }

    const monthChange = Number(
        data?.month_change || 0
    );

    return (

        <div className="kpi-grid">

            {/* Total Metric Value */}

            <div className="kpi-card">

                <h4>

                    Total Metric Value

                </h4>

                <h2>

                    ₹ {Number(
                        data?.total_metric_value || 0
                    ).toLocaleString()}

                </h2>

            </div>

            {/* Total Records */}

            <div className="kpi-card">

                <h4>

                    Total Records

                </h4>

                <h2>

                    {data?.total_records || 0}

                </h2>

            </div>

            {/* Most Active Department */}

            <div className="kpi-card">

                <h4>

                    Most Active Department

                </h4>

                <h2>

                    {data?.most_active_department || "-"}

                </h2>

            </div>

            {/* Month Change */}

            <div className="kpi-card">

                <h4>

                    Month-on-Month Change

                </h4>

                <h2

                    style={{

                        color:

                            monthChange >= 0

                                ? "green"

                                : "red"

                    }}

                >

                    {

                        monthChange >= 0

                            ? "▲"

                            : "▼"

                    }

                    {" "}

                    {Math.abs(monthChange)}%

                </h2>

            </div>

        </div>

    );

}