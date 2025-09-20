import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import * as Yup from "yup";
import "./booksTable.scss";

const apiUrl = "http://localhost:4000/api/book";

export default function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: books = [] } = useQuery({
    queryKey: ["books"],
    queryFn: async () => {
      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const [data, setData] = useState({
    title: "",
    author: "",
    genre: "",
    publishedYear: "",
    status: "Available",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const book = books.find((b) => b.id === parseInt(id));
    if (book) setData(book);
  }, [books, id]);

  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    author: Yup.string().required("Author Name is required"),
    genre: Yup.string().required("Genre is required"),
    publishedYear: Yup.string().required("Published Year is required"),
    status: Yup.string(),
  });

  const editMutation = useMutation({
    mutationFn: async (formData) => {
      const res = await fetch(`${apiUrl}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Failed to update");
      return formData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["books"]);
      toast.success("Book updated!", { theme: "colored" });
      navigate("/");
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await validationSchema.validate(data, { abortEarly: false });
      editMutation.mutate(data);
    } catch (validationErrors) {
      const newErrors = {};
      validationErrors.inner.forEach((err) => {
        newErrors[err.path] = err.message;
      });
      setErrors(newErrors);
    }
  };

  return (
    <div className="form-container">
      <h2>Edit Book</h2>
      <form onSubmit={handleSubmit}>
        {["title", "author", "genre", "publishedYear"].map((field) => (
          <div key={field}>
            <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input
              name={field}
              value={data[field]}
              onChange={(e) => setData({ ...data, [field]: e.target.value })}
            />
            {errors[field] && <p className="error">{errors[field]}</p>}
          </div>
        ))}
        <div>
          <label>Status</label>
          <select
            name="status"
            value={data.status}
            onChange={(e) => setData({ ...data, status: e.target.value })}
          >
            <option value="Available">Available</option>
            <option value="Issued">Issued</option>
          </select>
        </div>
        <button type="submit" disabled={editMutation.isLoading}>
          Update
        </button>
        <button type="button" onClick={() => navigate("/")}>
          Cancel
        </button>
      </form>
    </div>
  );
}
