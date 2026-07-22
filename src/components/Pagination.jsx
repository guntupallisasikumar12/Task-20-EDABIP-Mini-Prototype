export default function Pagination({

    currentPage,

    totalPages,

    onPageChange

}) {

    if (totalPages <= 1) return null;

    const pages = [];

    for (let i = 1; i <= totalPages; i++) {

        pages.push(i);

    }

    return (

        <div className="pagination">

            {/* Previous */}

            <button

                onClick={() =>

                    onPageChange(currentPage - 1)

                }

                disabled={currentPage === 1}

            >

                ◀ Previous

            </button>

            {/* Page Numbers */}

            {

                pages.map((page) => (

                    <button

                        key={page}

                        className={

                            currentPage === page

                                ? "active"

                                : ""

                        }

                        onClick={() =>

                            onPageChange(page)

                        }

                    >

                        {page}

                    </button>

                ))

            }

            {/* Next */}

            <button

                onClick={() =>

                    onPageChange(currentPage + 1)

                }

                disabled={

                    currentPage === totalPages

                }

            >

                Next ▶

            </button>

        </div>

    );

}