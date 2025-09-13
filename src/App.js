import React, { useState, useEffect } from "react";
import "./styles.css";

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  // const [favorites, setFavorites] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });
  const [tab, setTab] = useState("search");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1); // page 1 = first 30 books

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const searchBooks = async (e) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setError("");
    setBooks([]);

    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?title=${query}`
      );
      const data = await res.json();

      if (data.docs && data.docs.length > 0) {
        setBooks(data.docs);
      } else {
        setError("No results found. Try another search.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }

    setLoading(false);
    setTab("search");
  };

  // Fetch default books on first load
  /* useEffect(() => {
    const fetchDefaultBooks = async () => {
      try {
        const res = await fetch(
          "https://openlibrary.org/search.json?q=the&limit=30"
        );
        const data = await res.json();
        if (data.docs) {
          setBooks(data.docs);
        }
      } catch (err) {
        console.error("Error fetching default books:", err);
      }
    };

    fetchDefaultBooks();
  }, []); */

  useEffect(() => {
    fetchBooks(1); // load first 30 books
  }, []);

  const fetchBooks = async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=the&limit=30&page=${pageNum}`
      );
      const data = await res.json();
      if (data.docs) {
        // append next books
        setBooks((prevBooks) => [...prevBooks, ...data.docs]);
      }
    } catch (err) {
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  // Book Finder Clickable link to go to home search
  const goHome = async () => {
    setTab("search");
    setLoading(true);
    setError("");
    setBooks([]);

    try {
      const res = await fetch(
        "https://openlibrary.org/search.json?q=the&limit=30"
      );
      const data = await res.json();
      if (data.docs) {
        setBooks(data.docs);
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }

    setLoading(false);
  };

  // Scroll up
  const [showTopBtn, setShowTopBtn] = useState(false);

  // Detect scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowTopBtn(true);
      } else {
        setShowTopBtn(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // scrollToTop function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  //  const toggleFavorite = (key) => {
  //   if (favorites.includes(key)) {
  //     setFavorites(favorites.filter((f) => f !== key));
  //   } else {
  //     setFavorites([...favorites, key]);
  //   }
  // };

  function toggleFavorite(book) {
    const exists = favorites.find((f) => f.key === book.key);
    if (exists) {
      setFavorites(favorites.filter((f) => f.key !== book.key));
    } else {
      setFavorites([...favorites, book]);
    }
  }

  return (
    <main className="container">
      <h1 className="Clickable" onClick={goHome}>
        📚 Book Finder
      </h1>

      {/* Search bar */}
      <form onSubmit={searchBooks} className="search-bar">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a book..."
        />
        <button type="submit">Search</button>
      </form>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={tab === "search" ? "active" : ""}
          onClick={() => setTab("search")}
        >
          Search
        </button>
        <button
          className={tab === "favorites" ? "active" : ""}
          onClick={() => setTab("favorites")}
        >
          Favorites ({favorites.length})
        </button>

        <button
          className={tab === "about" ? "active" : ""}
          onClick={() => setTab("about")}
        >
          About
        </button>
      </div>

      {/* Results */}
      {tab === "search" && (
        <section className="grid">
          {books.length === 0 ? (
            <p className="info">
              No results found. Try another search. <br />
              Loading..."It takes 4-10 seconds to load all the Books"
            </p>
          ) : (
            books.map((b) => {
              const img = b.cover_i
                ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`
                : "https://via.placeholder.com/150?text=No+Cover";

              return (
                <article className="card" key={b.key}>
                  <img src={img} alt={b.title} />
                  <h3>{b.title}</h3>
                  <p className="muted">{b.author_name?.join(", ")}</p>
                  <p className="muted small">{b.first_publish_year || ""}</p>
                  <div className="actions">
                    <button onClick={() => toggleFavorite(b)}>
                      {favorites.some((f) => f.key === b.key) ? "★" : "☆"}
                    </button>
                    <a
                      href={`https://openlibrary.org${b.key}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View
                    </a>
                  </div>
                </article>
              );
            })
          )}
          {books.length > 0 && (
            <div style={{ textAlign: "center", marginTop: "20px" }}>
              <button
                onClick={() => {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  fetchBooks(nextPage);
                }}
                className="load-more-btn"
              >
                Load More...
              </button>
            </div>
          )}
        </section>
      )}

      {tab === "favorites" && (
        <section className="grid">
          {favorites.length === 0 ? (
            <p className="info">No favorites yet. Add some by clicking ★</p>
          ) : (
            favorites.map((favBook) => {
              const favKey = favBook.key;
              const img = favBook.cover_i
                ? `https://covers.openlibrary.org/b/id/${favBook.cover_i}-M.jpg`
                : "https://via.placeholder.com/150?text=No+Cover";

              return (
                <article className="card" key={favKey}>
                  <img src={img} alt={favBook.title} />
                  <h3>{favBook.title}</h3>
                  <p className="muted">{favBook.author_name?.join(", ")}</p>
                  <p className="muted small">
                    {favBook.first_publish_year || ""}
                  </p>
                  <div className="actions">
                    <button onClick={() => toggleFavorite(favBook)}>★</button>
                    <a
                      href={`https://openlibrary.org${favBook.key}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {tab === "about" && (
        <section className="about">
          <h2>~ User Profile ~</h2>
          <p>
            <strong>Name: </strong> Alex
          </p>
          <p>
            <strong>Occupation:</strong> College Student
          </p>
          <p>
            Alex is a passionate college student who loves reading. This app
            allows him to:
          </p>
          <ul>
            <li>Search for books easily</li>
            <li>View book details</li>
            <li>Save favorite books for later</li>
          </ul>
          <p>
            The goal is to provide a simple and user-friendly interface to
            explore and manage books efficiently.
          </p>
        </section>
      )}

      {showTopBtn && (
        <button className="scroll-top" onClick={scrollToTop}>
          ↑
        </button>
      )}
    </main>
  );
}
