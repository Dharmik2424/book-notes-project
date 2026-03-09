import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import axios from "axios"; 

const app = express();
const port = 3000;

// middleware
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");

// database
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "booknotes",
  password: "242005",
  port: 5432,
});

db.connect();


// HOME PAGE
app.get("/", async (req, res) => {

  try {

    const result = await db.query(
      "SELECT * FROM books ORDER BY id DESC"
    );

    res.render("index.ejs", {
      books: result.rows,
    });

  } catch (err) {
    console.log(err);
  }

});


// ADD PAGE
app.get("/add", (req, res) => {

  res.render("add.ejs");

});


// ADD BOOK
app.post("/add", async (req, res) => {

  const { title, author, isbn, rating, notes, cover_id  } = req.body;

  try {

    await db.query(
      "INSERT INTO books (title,author,isbn,rating,notes, cover_id ) VALUES ($1,$2,$3,$4,$5,$6)",
      [title, author, isbn, rating, notes, cover_id ]
    );

    res.redirect("/");

  } catch (err) {

    console.log(err);

  }

});


// EDIT PAGE
app.get("/edit/:id", async (req, res) => {

  const id = req.params.id;

  try {

    const result = await db.query(
      "SELECT * FROM books WHERE id=$1",
      [id]
    );

    res.render("edit.ejs", {
      book: result.rows[0]
    });

  } catch (err) {

    console.log(err);

  }

});


// UPDATE BOOK
app.post("/edit/:id", async (req, res) => {

  const id = req.params.id;
  const { rating, notes } = req.body;

  try {

    await db.query(
      "UPDATE books SET rating=$1, notes=$2 WHERE id=$3",
      [rating, notes, id]
    );

    res.redirect("/");

  } catch (err) {

    console.log(err);

  }

});


// DELETE BOOK
app.post("/delete/:id", async (req, res) => {

  const id = req.params.id;

  try {

    await db.query(
      "DELETE FROM books WHERE id=$1",
      [id]
    );

    res.redirect("/");

  } catch (err) {

    console.log(err);

  }

});

app.get("/search", async (req, res) => {

  const query = req.query.q;

  try {

    const response = await axios.get(
      `https://openlibrary.org/search.json?q=${query}`
    );

    const books = response.data.docs.slice(0,10);

    res.render("search.ejs", { books });

  } catch(err) {

    console.log(err);

  }

});

// SERVER
app.listen(port, () => {

  console.log(`Server running on port ${port}`);

});