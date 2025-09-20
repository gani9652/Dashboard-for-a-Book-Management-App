import { useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import * as Yup from "yup";
import "./bookstable.scss";

const apiUrl = "http://localhost:4000/api/book";

async function fetchBooks() {
  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function BookTable() {
  const queryClient = useQueryClient();
  const { data: books = [], isLoading } = useQuery({
    queryKey: ["books"],
    queryFn: fetchBooks,
  });

  const [displayedBooks, setDisplayedBooks] = useState([]);
  const [toggleOpen, setToggleOpen] = useState(false);
  const [updateType, setUpdateType] = useState("");
  const [currentId, setCurrentId] = useState("");
  const [data, setData] = useState({
    title: "",
    author: "",
    genre: "",
    publishedYear: "",
    status: "Available",
  });
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGenre, setFilterGenre] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Update displayedBooks whenever books, search, or filters change
  useEffect(() => {
    let filtered = books;

    if (searchTerm) {
      filtered = filtered.filter(
        (b) =>
          b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterGenre) {
      filtered = filtered.filter((b) => b.genre === filterGenre);
    }

    if (filterStatus) {
      filtered = filtered.filter((b) => b.status === filterStatus);
    }

    setDisplayedBooks(filtered);
  }, [books, searchTerm, filterGenre, filterStatus]);

  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    author: Yup.string().required("Author is required"),
    genre: Yup.string().required("Genre is required"),
    publishedYear: Yup.string().required("Published Year is required"),
    status: Yup.string(),
  });

  const handleInputChange = async (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
    try {
      await Yup.reach(validationSchema, name).validate(value);
      setErrors((prev) => {
        const { [name]: removed, ...rest } = prev;
        return rest;
      });
    } catch (err) {
      setErrors((prev) => ({ ...prev, [name]: err.message }));
    }
  };

  const handleEdit = (row) => {
    setData(row);
    setCurrentId(row.id);
    setUpdateType("edit");
    setToggleOpen(true);
    setErrors({});
  };

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["books"]);
      toast.success("Book deleted successfully");
    },
    onError: () => toast.error("Failed to delete book"),
  });

  const addEditMutation = useMutation({
    mutationFn: async (formData) => {
      if (updateType === "edit") {
        const res = await fetch(`${apiUrl}/${currentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error("Failed to update");
      } else {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error("Failed to add");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["books"]);
      setToggleOpen(false);
      setData({
        title: "",
        author: "",
        genre: "",
        publishedYear: "",
        status: "Available",
      });
      setUpdateType("");
      setErrors({});
      toast.success(updateType === "edit" ? "Book updated" : "Book added");
    },
    onError: () => toast.error("Operation failed"),
  });

  const handleClose = () => {
    setToggleOpen(false);
    setUpdateType("");
    setData({
      title: "",
      author: "",
      genre: "",
      publishedYear: "",
      status: "Available",
    });
    setErrors({});
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setConfirmOpen(true);
  };

  const confirmDelete = () => {
    deleteMutation.mutate(deleteId);
    setConfirmOpen(false);
  };

  const cancelDelete = () => {
    setDeleteId(null);
    setConfirmOpen(false);
  };

  const isSubmitDisabled =
    Object.keys(errors).length > 0 ||
    !data.title ||
    !data.author ||
    !data.genre ||
    !data.publishedYear;

  const columns = [
    { field: "id", headerName: "ID", width: 80 },
    { field: "title", headerName: "Title", flex: 1 },
    { field: "author", headerName: "Author", flex: 1 },
    { field: "genre", headerName: "Genre", flex: 1 },
    { field: "publishedYear", headerName: "Year", width: 120 },
    { field: "status", headerName: "Status", width: 120 },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div style={{ display: "flex", gap: "8px" }}>
          <EditIcon
            style={{ cursor: "pointer", color: "#4caf50" }}
            onClick={() => handleEdit(params.row)}
          />
          <DeleteIcon
            style={{ cursor: "pointer", color: "#f44336" }}
            onClick={() => handleDeleteClick(params.row.id)}
          />
        </div>
      ),
    },
  ];

  const uniqueGenres = [...new Set(books.map((b) => b.genre))];

  if (isLoading) return <h2>Loading...</h2>;

  return (
    <div className="booktable-wrapper">
      <div className="table-header">
        <h2>Books Table</h2>
        <button onClick={() => setToggleOpen(true)}>Add Book</button>
      </div>

      {/* Filters */}
      <div className="filters">
        <input
          type="text"
          placeholder="Search by title or author"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          value={filterGenre}
          onChange={(e) => setFilterGenre(e.target.value)}
        >
          <option value="">All Genres</option>
          {uniqueGenres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Available">Available</option>
          <option value="Issued">Issued</option>
        </select>
      </div>

      {/* DataGrid */}
      <div className="table-container">
        <DataGrid
          rows={displayedBooks}
          columns={columns}
          pageSizeOptions={[5, 10, 20]}
          disableRowSelectionOnClick
          disableColumnSelector
          disableSelectionOnClick
        />
      </div>

      {/* Add/Edit Modal */}
      {toggleOpen && (
        <div className="modal">
          <div className="modal-content">
            <CloseIcon className="close-btn" onClick={handleClose} />
            <h2>{updateType === "edit" ? "Edit Book" : "Add Book"}</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await validationSchema.validate(data, { abortEarly: false });
                  addEditMutation.mutate(data);
                } catch (validationErrors) {
                  const newErrors = {};
                  validationErrors.inner.forEach((err) => {
                    newErrors[err.path] = err.message;
                  });
                  setErrors(newErrors);
                }
              }}
            >
              {["title", "author", "genre", "publishedYear"].map((f) => (
                <div className="form-group" key={f}>
                  <label>{f.charAt(0).toUpperCase() + f.slice(1)}</label>
                  <input
                    name={f}
                    value={data[f]}
                    onChange={handleInputChange}
                  />
                  {errors[f] && (
                    <span className="error-helper">{errors[f]}</span>
                  )}
                </div>
              ))}
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={data.status}
                  onChange={handleInputChange}
                >
                  <option value="Available">Available</option>
                  <option value="Not Available">Not Available</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" disabled={isSubmitDisabled}>
                  {updateType === "edit" ? "Update" : "Add"}
                </button>
                <button type="button" onClick={handleClose}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="confirm-modal">
          <div className="confirm-content">
            <h3>Are you sure you want to delete this book?</h3>
            <div className="confirm-actions">
              <button className="confirm-btn" onClick={confirmDelete}>
                Yes
              </button>
              <button className="cancel-btn" onClick={cancelDelete}>
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
