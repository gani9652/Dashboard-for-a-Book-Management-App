import express from "express";
import { getBooks, addBook, updateBook, deleteBook } from "./methods.js";

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  next();
});

app.get("/api/book/", getBooks);
app.post("/api/book/", addBook);
app.put("/api/book/:id", updateBook);
app.delete("/api/book/:id", deleteBook);

app.listen(4000, () => {
  console.log("server listening at 4000 port");
});
