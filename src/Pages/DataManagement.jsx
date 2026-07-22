import { useEffect, useState } from "react";

import api from "../api";

import { useAuth } from "../context/AuthContext";

import useForm from "../hooks/useForm";
import useToast from "../hooks/useToast";
import useDebounce from "../hooks/useDebounce";

import ToastContainer from "../components/ToastContainer";
import Pagination from "../components/Pagination";


export default function DataManagement() {


    const { user } = useAuth();


    const {

        toast,

        showToast

    } = useToast();



    const [records, setRecords] = useState([]);

    const [departments, setDepartments] = useState([]);

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [csvFile, setCsvFile] = useState(null);

    const [preview, setPreview] = useState([]);

    const [loading, setLoading] = useState(false);



    const [search, setSearch] = useState("");

    const debouncedSearch = useDebounce(search, 500);



    const [filters, setFilters] = useState({

        department: "",

        from: "",

        to: ""

    });



    const {

        values,

        handleChange,

        resetForm

    } = useForm({

        department: "",

        metric_name: "",

        metric_value: "",

        recorded_on: ""

    });



    useEffect(() => {

        fetchRecords();

    }, [

        page,

        debouncedSearch,

        filters

    ]);



    useEffect(() => {

        fetchDepartments();

    }, []);



    // ==============================
    // Get Records
    // ==============================


    const fetchRecords = async () => {


        try {


            const res = await api.get(

                `/metrics?page=${page}&limit=10&search=${debouncedSearch}&department=${filters.department}&from=${filters.from}&to=${filters.to}`

            );


            setRecords(

                res.data.records

            );


            setTotalPages(

                res.data.total_pages

            );


        }

        catch (error) {

            console.log(error);

        }

    };



    // ==============================
    // Departments
    // ==============================


    const fetchDepartments = async () => {


        const res = await api.get(

            "/departments"

        );


        setDepartments(

            res.data.data

        );


    };



    // ==============================
    // Add Metric
    // ==============================


    const addMetric = async (e) => {


        e.preventDefault();


        try {


            await api.post(

                "/metrics",

                values

            );


            showToast(

                "Metric added successfully",

                "success"

            );


            resetForm();


            fetchRecords();


        }

        catch (error) {


            showToast(

                "Failed to add metric",

                "error"

            );


        }


    };



    // ==============================
    // CSV Preview
    // ==============================


    const handleCSV = (e) => {


        const file = e.target.files[0];


        setCsvFile(file);



        const reader = new FileReader();



        reader.onload = (event) => {


            const rows = event.target.result

                .split("\n")

                .slice(0, 6);



            setPreview(rows);


        };


        reader.readAsText(file);


    };



    // ==============================
    // Upload CSV
    // ==============================


    const uploadCSV = async () => {


        if (!csvFile) {

            showToast(

                "Select CSV file",

                "warning"

            );

            return;

        }



        try {


            const formData = new FormData();


            formData.append(

                "file",

                csvFile

            );



            const res = await api.post(

                "/metrics/upload",

                formData

            );



            showToast(

                `${res.data.count} records uploaded successfully`,

                "success"

            );



            fetchRecords();



        }

        catch (error) {


            showToast(

                "CSV upload failed",

                "error"

            );


        }


    };



    // ==============================
    // Delete Metric
    // ==============================


    const deleteMetric = async (id) => {


        if (!window.confirm(

            "Delete this metric?"

        ))

            return;



        try {


            await api.delete(

                `/metrics/${id}`

            );


            showToast(

                "Metric deleted",

                "success"

            );


            fetchRecords();



        }

        catch (error) {


            showToast(

                "Delete failed",

                "error"

            );


        }


    };



    return (

        <>


            <ToastContainer toast={toast} />



            <div className="data-page">



                <h2>

                    Data Management

                </h2>



                {/* ADD FORM */}


                <div className="data-card">


                    <h3>

                        Add Metric

                    </h3>



                    <form onSubmit={addMetric}>


                        <select

                            name="department"

                            value={values.department}

                            onChange={handleChange}

                        >


                            <option value="">

                                Select Department

                            </option>


                            {

                                departments.map(d => (

                                    <option

                                        key={d.id}

                                        value={d.name}

                                    >

                                        {d.name}

                                    </option>

                                ))

                            }


                        </select>



                        <input

                            name="metric_name"

                            placeholder="Metric Name"

                            value={values.metric_name}

                            onChange={handleChange}

                        />



                        <input

                            type="number"

                            name="metric_value"

                            placeholder="Value"

                            value={values.metric_value}

                            onChange={handleChange}

                        />



                        <input

                            type="date"

                            name="recorded_on"

                            value={values.recorded_on}

                            onChange={handleChange}

                        />



                        <button>

                            Add Record

                        </button>


                    </form>


                </div>




                {/* CSV UPLOAD */}


                <div className="data-card">


                    <h3>

                        CSV Upload

                    </h3>



                    <input

                        type="file"

                        accept=".csv"

                        onChange={handleCSV}

                    />



                    {

                        preview.length > 0 &&

                        <table>

                            <tbody>

                                {

                                    preview.map((row, i) => (

                                        <tr key={i}>

                                            <td>{row}</td>

                                        </tr>

                                    ))

                                }

                            </tbody>

                        </table>

                    }



                    <button onClick={uploadCSV}>

                        Upload All

                    </button>


                </div>





                {/* TABLE */}


                <div className="data-card">


                    <h3>

                        Records

                    </h3>


                    <input

                        placeholder="Search metric"

                        value={search}

                        onChange={(e) =>

                            setSearch(e.target.value)

                        }

                    />



                    <table>


                        <thead>

                            <tr>

                                <th>Name</th>

                                <th>Department</th>

                                <th>Value</th>

                                <th>Date</th>

                                <th>Action</th>

                            </tr>

                        </thead>



                        <tbody>


                            {

                                records.map(item => (

                                    <tr key={item.id}>


                                        <td>

                                            {item.metric_name}

                                        </td>


                                        <td>

                                            {item.department}

                                        </td>


                                        <td>

                                            {item.metric_value}

                                        </td>


                                        <td>

                                            {item.recorded_on}

                                        </td>


                                        <td>


                                            {

                                                user.role === "admin" &&

                                                <button

                                                    onClick={() => deleteMetric(item.id)}

                                                >

                                                    Delete

                                                </button>

                                            }


                                        </td>


                                    </tr>

                                ))

                            }


                        </tbody>


                    </table>



                    <Pagination

                        currentPage={page}

                        totalPages={totalPages}

                        onPageChange={setPage}

                    />


                </div>


            </div>


        </>

    );


}