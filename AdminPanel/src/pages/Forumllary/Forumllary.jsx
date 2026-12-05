import {
  useGetAllForumllaryQuery,
  useAddForumllaryMutation,
  useEditForumllaryMutation,
  useDeleteForumllaryMutation,
} from "@/Rtk/forumllaryApi";
import {
  useGetAllUOMQuery,
  useAddUOMMutation,
  useEditUOMMutation,
  useDeleteUOMMutation,
} from "@/Rtk/UOMApi";
import React, { useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import TableComponent from "../helper/TableComponent";
import Swal from "sweetalert2";
import Spinner from "../Loading/SpinLoading";

const Forumllary = () => {
  // ---------- Forumllary state ----------
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(10);

  const { data, isLoading, refetch: refetchForumllary } =
    useGetAllForumllaryQuery({
      search,
      page,
      limit
    });

  const { data: uomData, isLoading: isUomLoading, refetch: refetchUOM } =
    useGetAllUOMQuery({ page: 1, limit: 100 });

  const [addForumllary] = useAddForumllaryMutation();
  const [editForumllary] = useEditForumllaryMutation();
  const [deleteForumllary] = useDeleteForumllaryMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [spinLoading, setSpinLoading] = useState(false);

  const [form, setForm] = useState({
    itemName: "",
    uomId: "",
    mrpPerUnit: "",
  });

  // ---------- UOM state ----------
  const [addUOM] = useAddUOMMutation();
  const [editUOM] = useEditUOMMutation();
  const [deleteUOM] = useDeleteUOMMutation();

  const [isUOMModalOpen, setIsUOMModalOpen] = useState(false);
  const [currentUOM, setCurrentUOM] = useState(null);
  const [uomSpinLoading, setUomSpinLoading] = useState(false);
  const [uomForm, setUomForm] = useState({
    title: "",
    isActive: true,
  });

  // ✅ returnFullResponse=true ki wajah se data = { success, message, data, pagination }
  const items = data?.data || [];
  const pagination = data?.pagination || {};
  const uomList = uomData?.data || [];

  // ---------- Forumllary handlers ----------
  const columns = [
    { header: "Item Name", accessor: "itemName" },
    { header: "UOM", accessor: "uom" },
    { header: "MRP / Unit", accessor: "mrp" },
    { header: "Action", accessor: "action", type: "action" },
  ];

  const tableData = items.map((item) => ({
    itemName: item.itemName || "N/A",
    uom: item.uomId?.title
      ? `${item.uomId.title}${item.uomId.isActive === false ? " (inactive)" : ""}`
      : "—",
    mrp: `₹${Number(item.mrpPerUnit || 0).toFixed(2)}`,
    action: (
      <div className="flex gap-3">
        <button
          onClick={() => handleEdit(item)}
          className="text-blue-600 hover:text-blue-800"
        >
          <FaEdit size={18} />
        </button>
        <button
          onClick={() => handleDelete(item._id)}
          className="text-red-600 hover:text-red-800"
        >
          <FaTrash size={18} />
        </button>
      </div>
    ),
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSpinLoading(true);

    const payload = {
      itemName: form.itemName.trim(),
      uomId: form.uomId,
      mrpPerUnit: Number(form.mrpPerUnit),
    };

    try {
      let response;
      if (currentItem) {
        response = await editForumllary({
          id: currentItem._id,
          data: payload,
        }).unwrap();
      } else {
        response = await addForumllary(payload).unwrap();
      }

      if (response?.success) {
        resetForm();
        setIsModalOpen(false);
        Swal.fire({
          title: currentItem ? "Updated!" : "Added!",
          text: currentItem ? "Item updated successfully." : "Item added successfully.",
          icon: "success",
          timer: 1800,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setSpinLoading(false);
    }
  };

  const handleEdit = (item) => {
    setCurrentItem(item);
    setForm({
      itemName: item.itemName || "",
      uomId: item.uomId?._id || item.uomId || "",
      mrpPerUnit: item.mrpPerUnit ?? "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result?.isConfirmed) {
      try {
        const response = await deleteForumllary(id).unwrap();
        if (response?.success) {
          Swal.fire({
            title: "Deleted!",
            text: "Item has been deleted.",
            icon: "success",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      } catch (error) {
        console.error("Error deleting:", error);
      }
    }
  };

  const resetForm = () => {
    setCurrentItem(null);
    setForm({ itemName: "", uomId: "", mrpPerUnit: "" });
  };

  const handleCancel = () => {
    resetForm();
    setIsModalOpen(false);
  };

  // ---------- UOM handlers ----------
  const handleUOMChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUomForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetUOMForm = () => {
    setCurrentUOM(null);
    setUomForm({ title: "", isActive: true });
  };

  const handleUOMSubmit = async (e) => {
    e.preventDefault();
    setUomSpinLoading(true);

    const payload = {
      title: uomForm.title.trim(),
      isActive: uomForm.isActive,
    };

    try {
      let response;
      if (currentUOM) {
        response = await editUOM({
          id: currentUOM._id,
          data: payload,
        }).unwrap();
      } else {
        response = await addUOM(payload).unwrap();
      }

      if (response?.success) {
        resetUOMForm();
        // ✅ UOM list + Forumllary list dono refresh
        refetchUOM();
        refetchForumllary();
        Swal.fire({
          title: currentUOM ? "Updated!" : "Added!",
          text: currentUOM ? "UOM updated successfully." : "UOM added successfully.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setUomSpinLoading(false);
    }
  };

  const handleUOMEdit = (uom) => {
    setCurrentUOM(uom);
    setUomForm({
      title: uom.title || "",
      isActive: uom.isActive !== false,
    });
  };

  const handleUOMDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This UOM will be deleted permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result?.isConfirmed) {
      try {
        const response = await deleteUOM(id).unwrap();
        if (response?.success) {
          refetchUOM();
          refetchForumllary();
          Swal.fire({
            title: "Deleted!",
            text: "UOM has been deleted.",
            icon: "success",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      } catch (error) {
        console.error("Error deleting UOM:", error);
      }
    }
  };

  const handleUOMCancel = () => {
    resetUOMForm();
    setIsUOMModalOpen(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 pt-4 gap-2">
        <h2 className="text-2xl font-semibold text-black">Forumllary</h2>
        <div className="flex items-center gap-2">
          {/* ✅ Add UOM button (left side) */}
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-700 transition duration-300"
            onClick={() => {
              resetUOMForm();
              setIsUOMModalOpen(true);
            }}
          >
            + Add UOM
          </button>
          <button
            className="bg-yellow text-gray-800 px-4 py-2 rounded-lg shadow-md hover:bg-blue-700 transition duration-300"
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
          >
            + Add Forumllary
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by item name..."
          className="w-full p-2 border border-gray-300 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {isLoading ? (
        <p className="text-center text-lg font-semibold">Loading...</p>
      ) : (
        <>
          <TableComponent
            title="Forumllary List"
            columns={columns}
            data={tableData}
            itemsPerPage={tableData.length || limit}
          />

          {/* ---------- Pagination + Entries selector ---------- */}
<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-6">

  {/* Left: entries per page + showing info */}
  <div className="flex items-center gap-3 flex-wrap">
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600">Show</span>
      <select
        value={limit}
        onChange={(e) => {
          setLimit(Number(e.target.value));
          setPage(1); // reset to page 1
        }}
        className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        {[10, 25, 50, 75, 100].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <span className="text-sm text-gray-600">entries</span>
    </div>

    {pagination.total > 0 && (
      <span className="text-sm text-gray-500">
        Showing{" "}
        <b>
          {(pagination.page - 1) * pagination.limit + 1}–
          {Math.min(pagination.page * pagination.limit, pagination.total)}
        </b>{" "}
        of <b>{pagination.total}</b>
      </span>
    )}
  </div>

  {/* Right: page buttons */}
  {pagination.totalPages > 1 && (
    <div className="flex items-center gap-1 flex-wrap">
      <button
        disabled={page === 1}
        onClick={() => setPage(1)}
        className="px-2 py-1 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
      >
        « First
      </button>
      <button
        disabled={page === 1}
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        className="px-3 py-1 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
      >
        Prev
      </button>

      {/* Numbered pages (window of 5) */}
      {(() => {
        const totalPages = pagination.totalPages || 1;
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
                  className="px-3 py-1 rounded border border-gray-300 text-sm hover:bg-gray-100"
                >
                  1
                </button>
                {start > 2 && <span className="px-2 text-gray-500">…</span>}
              </>
            )}

            {pages.map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1 rounded border text-sm ${
                  p === page
                    ? "bg-gray-900 text-white border-gray-900"
                    : "border-gray-300 hover:bg-gray-100"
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
                  className="px-3 py-1 rounded border border-gray-300 text-sm hover:bg-gray-100"
                >
                  {totalPages}
                </button>
              </>
            )}
          </>
        );
      })()}

      <button
        disabled={page === pagination.totalPages}
        onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
        className="px-3 py-1 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
      >
        Next
      </button>
      <button
        disabled={page === pagination.totalPages}
        onClick={() => setPage(pagination.totalPages)}
        className="px-2 py-1 rounded border border-gray-300 text-sm disabled:opacity-40 hover:bg-gray-100"
      >
        Last »
      </button>
    </div>
  )}
</div>
        </>
      )}

      {/* ---------- Forumllary Add/Edit Modal ---------- */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-semibold mb-4">
              {currentItem ? "Edit Forumllary" : "Add Forumllary"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Item Name
                </label>
                <input
                  type="text"
                  name="itemName"
                  value={form.itemName}
                  onChange={handleChange}
                  required
                  className="w-full py-1 px-2 rounded border border-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  UOM
                </label>
                <select
                  name="uomId"
                  value={form.uomId}
                  onChange={handleChange}
                  required
                  className="w-full px-2 py-1 border rounded-md border-gray-700"
                >
                  <option value="">Select UOM</option>
                  {uomList.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.title}
                      {u.isActive === false ? " (inactive)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  MRP per Unit
                </label>
                <input
                  type="number"
                  name="mrpPerUnit"
                  value={form.mrpPerUnit}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="w-full py-1 px-2 rounded border border-gray-700"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-400 text-white rounded-md"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
                {spinLoading ? (
                  <Spinner />
                ) : (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md"
                  >
                    {currentItem ? "Edit Save" : "Save Changes"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- UOM Modal (CRUD) ---------- */}
      {isUOMModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[95%] sm:w-[600px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Manage UOM</h2>
              <button
                className="text-gray-500 hover:text-red-600 text-xl font-bold"
                onClick={handleUOMCancel}
              >
                ✕
              </button>
            </div>

            {/* UOM Form */}
            <form onSubmit={handleUOMSubmit} className="space-y-3 mb-5">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  UOM Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={uomForm.title}
                  onChange={handleUOMChange}
                  required
                  placeholder="e.g. KG, ML, PIECE"
                  className="w-full py-1 px-2 rounded border border-gray-700"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={uomForm.isActive}
                  onChange={handleUOMChange}
                  id="isActive"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">
                  Active
                </label>
              </div>

              <div className="flex justify-end gap-2">
                {currentUOM && (
                  <button
                    type="button"
                    className="px-3 py-1.5 bg-gray-300 rounded-md"
                    onClick={resetUOMForm}
                  >
                    Cancel Edit
                  </button>
                )}
                {uomSpinLoading ? (
                  <Spinner />
                ) : (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md"
                  >
                    {currentUOM ? "Update UOM" : "Add UOM"}
                  </button>
                )}
              </div>
            </form>

            {/* UOM List */}
            <h3 className="text-md font-semibold mb-2">Existing UOMs</h3>
            {isUomLoading ? (
              <p className="text-sm text-gray-500">Loading...</p>
            ) : uomList.length === 0 ? (
              <p className="text-sm text-gray-500">No UOM found.</p>
            ) : (
              <div className="border rounded-md overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-left px-3 py-2">#</th>
                      <th className="text-left px-3 py-2">Title</th>
                      <th className="text-left px-3 py-2">Status</th>
                      <th className="text-right px-3 py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uomList.map((u, idx) => (
                      <tr key={u._id} className="border-t">
                        <td className="px-3 py-2">{idx + 1}</td>
                        <td className="px-3 py-2">{u.title}</td>
                        <td className="px-3 py-2">
                          {u.isActive ? (
                            <span className="text-green-600">Active</span>
                          ) : (
                            <span className="text-red-500">Inactive</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="flex justify-end gap-3">
                            <button
                              onClick={() => handleUOMEdit(u)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <FaEdit size={16} />
                            </button>
                            <button
                              onClick={() => handleUOMDelete(u._id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <FaTrash size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Forumllary;