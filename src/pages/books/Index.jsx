import React, { useEffect, useState } from 'react';
import './Books.css';
import { Link } from 'react-router-dom';

// Import PDFs from the project's assets so links work both in dev and production builds
import book1 from '../../assets/book1.pdf';
import book2 from '../../assets/book2.pdf';
import book3 from '../../assets/book3.pdf';
import book4 from '../../assets/book4.pdf';
import book5 from '../../assets/book5.pdf';

const CATEGORIES = ['All', 'Management', 'Accounting', 'Law', 'Policy', 'Research'];

export default function Books() {
  const [category, setCategory] = useState('All');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    // Try to fetch from API; fall back to mock data
    fetch(`/api/books?category=${encodeURIComponent(category)}`)
      .then((res) => {
        if (!res.ok) throw new Error('no-api');
        return res.json();
      })
      .then((data) => setBooks(data))
      .catch(() => {
        // fallback mock data using imported local PDFs from /src/assets
        const all = [
          { id: 'b1', title: 'Court Administration 101', category: 'Management', file: book1 },
          { id: 'b2', title: 'Public Accounting Principles', category: 'Accounting', file: book2 },
          { id: 'b3', title: 'Fundamentals of Law', category: 'Law', file: book3 },
          { id: 'b4', title: 'Policy & Governance', category: 'Policy', file: book4 },
          { id: 'b5', title: 'Research Methods', category: 'Research', file: book5 }
        ];
        setBooks(category === 'All' ? all : all.filter(b => b.category === category));
      })
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="books-root">
      <div className="books-header">
        <h2>Library Books</h2>
        <p className="muted">Browse official books and resources by category</p>
      </div>

      <div className="books-controls">
        <div className="categories">
          {CATEGORIES.map(cat => (
            <button key={cat} className={cat === category ? 'chip active' : 'chip'} onClick={() => setCategory(cat)}>{cat}</button>
          ))}
        </div>
      </div>

      <div className="books-list">
        {loading ? (
          <div>Loading...</div>
        ) : books.length === 0 ? (
          <div>No books found in this category.</div>
        ) : (
          books.map(book => (
            <div className="book-card" key={book.id}>
              <div className="book-meta">
                <div className="book-title">{book.title}</div>
                <div className="book-cat muted">{book.category}</div>
              </div>
              <div className="book-actions">
                <Link to={`/doc/${book.id}`} className="btn" title={`Open ${book.title}`} aria-label={`Open ${book.title}`}>
                  Read
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
