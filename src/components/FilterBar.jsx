import { useEffect, useState } from "react";
import useDebounce from "../hooks/useDebounce";

export default function FilterBar({

    filters,

    onFilterChange

}) {

    const [search, setSearch] = useState(
        filters.search || ""
    );

    const debouncedSearch = useDebounce(search, 500);

    useEffect(() => {

        onFilterChange({

            ...filters,

            search: debouncedSearch

        });

    }, [debouncedSearch]);

    const handleChange = (e) => {

        const { name, value } = e.target;

        onFilterChange({

            ...filters,

            [name]: value

        });

    };

    return (

        <div className="filter-bar">

            {/* Department */}

            <select

                name="department"

                value={filters.department}

                onChange={handleChange}

            >

                <option value="">

                    All Departments

                </option>

                <option value="Sales">

                    Sales

                </option>

                <option value="Marketing">

                    Marketing

                </option>

                <option value="Finance">

                    Finance

                </option>

                <option value="HR">

                    HR

                </option>

                <option value="Operations">

                    Operations

                </option>

            </select>

            {/* From Date */}

            <input

                type="date"

                name="from"

                value={filters.from}

                onChange={handleChange}

            />

            {/* To Date */}

            <input

                type="date"

                name="to"

                value={filters.to}

                onChange={handleChange}

            />

            {/* Search */}

            <input

                type="text"

                placeholder="Search Metric..."

                value={search}

                onChange={(e) =>

                    setSearch(e.target.value)

                }

            />

        </div>

    );

}