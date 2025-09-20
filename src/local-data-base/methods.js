import { books } from "./data.js";


function getBooks(req, res) {
  res.status(200).json(books);
}


function addBook(req, res) {
  const newBook = {
    id: books.length > 0 ? Math.max(...books.map((obj) => obj.id)) + 1 : 1,
    title: req.body.title,
    author: req.body.author,
    genre: req.body.genre, 
    publishedYear: req.body.publishedYear,
    status: req.body.status,
  };

  books.push(newBook);
  res
    .status(201)
    .json({ message: "New book added successfully", book: newBook });
}


function updateBook(req, res) {
  const bookId = Number(req.params.id);
  const index = books.findIndex((item) => item.id === bookId);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  books[index] = {
    ...books[index],
    ...req.body, 
  };

  res
    .status(200)
    .json({ message: "Book updated successfully", book: books[index] });
}


function deleteBook(req, res) {
  const bookId = Number(req.params.id);
  const index = books.findIndex((item) => item.id === bookId);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  books.splice(index, 1); 

  res.status(200).json({ message: "Book deleted successfully" });
}

export { getBooks, addBook, updateBook, deleteBook };
