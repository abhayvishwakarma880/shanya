import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllForumllary } from "../../Redux/slice/forumllarySlice";
import { FaChevronRight, FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";

const Forumllary = () => {
  const dispatch = useDispatch();
  const { forumllaryData, pagination, loading, error } = useSelector(
    (state) => state.forumllary
  );

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10); // ✅ NEW — default 10

  // debounce search so we don't hit API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchAllForumllary({
          search: search.trim() || undefined,
          page,
          limit, // ✅ state se
        })
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [dispatch, search, page, limit]); // ✅ limit dependency add kiya

  // reset to page 1 whenever search or limit changes
  useEffect(() => {
    setPage(1);
  }, [search, limit]); // ✅ limit bhi

  const totalPages = pagination?.totalPages || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb / Banner */}
      <section className="bg-gray-900 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Forumllary
          </h1>
          <div className="flex items-center gap-2 mt-3 text-sm">
            <Link to="/" className="text-gray-400 hover:text-main">
              Home
            </Link>
            <FaChevronRight size={12} className="text-gray-500" />
            <span className="text-main">Forumllary</span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10">
        {/* Search + Entries per page */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Search */}
          <div className="relative w-full max-w-md">
            <FaSearch
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={14}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item by name..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main/40"
            />
          </div>

          {/* ✅ Entries per page selector + total count */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Show</span>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-main/40"
              >
                {[10, 25, 50, 75, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span className="text-sm text-gray-600">entries</span>
            </div>

            {pagination?.total > 0 && (
              <span className="text-sm text-gray-500">
                Showing{" "}
                <b>
                  {(pagination.page - 1) * pagination.limit + 1}–
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}
                </b>{" "}
                of <b>{pagination.total}</b>
              </span>
            )}
          </div>
        </div>

        {/* Table / List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          {/* Header row */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-gray-100 text-sm font-semibold text-gray-700">
            <div className="col-span-1">#</div>
            <div className="col-span-6">Item Name</div>
            <div className="col-span-3">UOM</div>
            <div className="col-span-2 text-right">MRP / Unit</div>
          </div>

          {loading && (
            <div className="py-16 text-center text-gray-500">Loading...</div>
          )}

          {!loading && error && (
            <div className="py-16 text-center text-red-500">
              {error?.message || "Something went wrong"}
            </div>
          )}

          {!loading && !error && forumllaryData.length === 0 && (
            <div className="py-16 text-center text-gray-500">
              No items found.
            </div>
          )}

          {!loading &&
            !error &&
            forumllaryData.map((item, index) => (
              <div
                key={item._id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 py-4 border-t border-gray-100 hover:bg-gray-50 text-sm"
              >
                <div className="md:col-span-1 text-gray-400 font-medium">
                  {(page - 1) * limit + index + 1} {/* ✅ limit se */}
                </div>
                <div className="md:col-span-6 font-semibold text-gray-800">
                  {item.itemName}
                </div>
                <div className="md:col-span-3 text-gray-600">
                  {item.uomId?.title || "—"}
                  {item.uomId?.isActive === false && (
                    <span className="ml-1 text-xs text-red-400">(inactive)</span>
                  )}
                </div>
                <div className="md:col-span-2 md:text-right font-semibold text-main">
                  ₹{Number(item.mrpPerUnit).toFixed(2)}
                </div>
              </div>
            ))}
        </div>

        {/* ✅ Pagination — First/Last + numbered window */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1 mt-8 flex-wrap">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-2 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
            >
              « First
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
            >
              Prev
            </button>

            {(() => {
              const start = Math.max(1, Math.min(page - 2, totalPages - 4));
              const end = Math.min(totalPages, start + 4);
              const pages = [];
              for (let i = start; i <= end; i++) pages.push(i);

              return (
                <>
                  {start > 1 && (
                    <>
                      <button
                        onClick={() => setPage(1)}
                        className="px-3 py-1.5 rounded border border-gray-300 text-sm hover:bg-gray-100"
                      >
                        1
                      </button>
                      {start > 2 && (
                        <span className="px-2 text-gray-500">…</span>
                      )}
                    </>
                  )}

                  {pages.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`px-3 py-1.5 rounded text-sm border ${
                        p === page
                          ? "bg-gray-900 text-white border-gray-900"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  {end < totalPages && (
                    <>
                      {end < totalPages - 1 && (
                        <span className="px-2 text-gray-500">…</span>
                      )}
                      <button
                        onClick={() => setPage(totalPages)}
                        className="px-3 py-1.5 rounded border border-gray-300 text-sm hover:bg-gray-100"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </>
              );
            })()}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
            >
              Next
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="px-2 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
            >
              Last »
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Forumllary;