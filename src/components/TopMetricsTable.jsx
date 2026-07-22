export default function TopMetricsTable({

    data = [],

    loading = false

}) {

    if (loading) {

        return (

            <div className="table-card">

                <h3>

                    Top 5 Metrics

                </h3>

                <p>

                    Loading...

                </p>

            </div>

        );

    }

    if (data.length === 0) {

        return (

            <div className="table-card">

                <h3>

                    Top 5 Metrics

                </h3>

                <p>

                    No records found.

                </p>

            </div>

        );

    }

    return (

        <div className="table-card">

            <h3>

                Top 5 Metrics

            </h3>

            <table className="top-metrics-table">

                <thead>

                    <tr>

                        <th>Rank</th>

                        <th>Metric Name</th>

                        <th>Department</th>

                        <th>Total Value</th>

                    </tr>

                </thead>

                <tbody>

                    {

                        data.map((metric, index) => (

                            <tr key={metric.metric_name}>

                                <td>

                                    #{index + 1}

                                </td>

                                <td>

                                    {metric.metric_name}

                                </td>

                                <td>

                                    {metric.department}

                                </td>

                                <td>

                                    ₹ {Number(
                                        metric.total_value
                                    ).toLocaleString()}

                                </td>

                            </tr>

                        ))

                    }

                </tbody>

            </table>

        </div>

    );

}