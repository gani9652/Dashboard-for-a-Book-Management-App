import { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import * as Yup from "yup";
import "react-toastify/dist/ReactToastify.css";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";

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
  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    author: Yup.string().required("Author Name is required"),
    genre: Yup.string().required("Genre is required"),
    publishedYear: Yup.string().required("Published Year is required"),
    status: Yup.string(),
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const handleEdit = (oldData) => {
    setData(oldData);
    setToggleOpen(true);
    setUpdateType("edit");
    setCurrentId(oldData.id);
  };

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["books"]);
      toast.success("Book deleted!", { theme: "colored" });
    },
  });

  const handleAddBookMutation = useMutation({
    mutationFn: async (formData) => {
      if (updateType === "edit") {
        const res = await fetch(`${apiUrl}/${currentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error("Failed to update");
        return currentId;
      } else {
        const res = await fetch(`${apiUrl}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error("Failed to add");
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["books"]);
      toast.success(updateType === "edit" ? "Book updated!" : "Book added!", {
        theme: "colored",
      });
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
    },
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

  if (isLoading) return <h1>Loading...</h1>;

  const columns = [
    { field: "id", headerName: "Book Id", width: 100 },
    { field: "title", headerName: "Title", flex: 1, minWidth: 150 },
    { field: "author", headerName: "Author", flex: 1, minWidth: 150 },
    { field: "genre", headerName: "Genre", flex: 1, minWidth: 120 },
    { field: "publishedYear", headerName: "Published Year", width: 140 },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => (
        <span
          style={{
            color: params.row.status === "Available" ? "green" : "red",
            fontWeight: "bold",
          }}
        >
          {params.row.status}
        </span>
      ),
    },
    {
      field: "Actions",
      headerName: "Actions",
      width: 120,
      renderCell: (params) => (
        <div style={{ display: "flex", gap: "10px" }}>
          <EditIcon
            onClick={() => handleEdit(params.row)}
            style={{ cursor: "pointer", color: "blue" }}
          />
          <DeleteIcon
            onClick={() => deleteMutation.mutate(params.row.id)}
            style={{ cursor: "pointer", color: "red" }}
          />
        </div>
      ),
    },
  ];

  const rows = books.map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    genre: book.genre,
    publishedYear: book.publishedYear,
    status: book.status,
  }));

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2>Books Data Table</h2>
        <button
          onClick={() => setToggleOpen(true)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#4caf50",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Add Book
        </button>
      </div>

      <DataGrid
        rows={rows}
        columns={columns}
        pageSize={10}
        rowsPerPageOptions={[10]}
        pagination
        autoHeight
        disableSelectionOnClick
      />

      {toggleOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "30px",
              borderRadius: "10px",
              width: "400px",
              position: "relative",
            }}
          >
            <CloseIcon
              onClick={handleClose}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                cursor: "pointer",
                color: "red",
              }}
            />
            <h2 style={{ marginBottom: "20px" }}>
              {updateType === "edit" ? "Edit Book" : "Add Book"}
            </h2>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  if (
                    updateType !== "edit" &&
                    books.some(
                      (b) => b.title.toLowerCase() === data.title.toLowerCase()
                    )
                  ) {
                    toast.error("Book title already exists!", {
                      theme: "colored",
                    });
                    return;
                  }
                  await validationSchema.validate(data, { abortEarly: false });
                  handleAddBookMutation.mutate(data);
                } catch (validationErrors) {
                  const newErrors = {};
                  validationErrors.inner.forEach((err) => {
                    newErrors[err.path] = err.message;
                  });
                  setErrors(newErrors);
                }
              }}
            >
              {["title", "author", "genre", "publishedYear"].map((field) => (
                <div key={field} style={{ marginBottom: "15px" }}>
                  <label
                    style={{
                      display: "block",
                      fontWeight: "bold",
                      marginBottom: "5px",
                    }}
                  >
                    {field.charAt(0).toUpperCase() + field.slice(1)}
                  </label>
                  <input
                    name={field}
                    value={data[field]}
                    onChange={handleInputChange}
                    style={{
                      width: "100%",
                      padding: "8px",
                      borderRadius: "5px",
                      border: "1px solid #ccc",
                    }}
                  />
                  {errors[field] && (
                    <p style={{ color: "red", marginTop: "5px" }}>
                      {errors[field]}
                    </p>
                  )}
                </div>
              ))}

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    fontWeight: "bold",
                    marginBottom: "5px",
                  }}
                >
                  Status
                </label>
                <select
                  name="status"
                  value={data.status}
                  onChange={handleInputChange}
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "5px",
                    border: "1px solid #ccc",
                  }}
                >
                  <option value="Available">Available</option>
                  <option value="Issued">Issued</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button
                  type="submit"
                  disabled={handleAddBookMutation.isLoading}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#4caf50",
                    color: "#fff",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  {updateType === "edit" ? "Update" : "Add"}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#f44336",
                    color: "#fff",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
