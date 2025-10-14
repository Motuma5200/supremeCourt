import React, { useEffect, useState, useRef } from 'react';
// Using Bootstrap utilities; Books.css removed
import { Link, useNavigate, useLocation  } from 'react-router-dom';
import { FaArrowLeft, FaArrowRight, FaThumbsUp, FaThumbsDown } from 'react-icons/fa';

// Import PDFs from the project's assets so links work both in dev and production builds
import book1 from '../../assets/book1.pdf';
import book2 from '../../assets/book2.pdf';
import book3 from '../../assets/book3.pdf';
import book4 from '../../assets/book4.pdf';
import book5 from '../../assets/book5.pdf';

// Recommended backend assets base. Place your PDFs in XAMPP's htdocs/courtLibrary/assets/books/
// and have your PHP return filenames or paths relative to this folder.
const BACKEND_ASSETS_BOOKS = 'http://localhost/courtLibrary/assets/books/';

const CATEGORIES = ['All', 'Management', 'Accounting', 'Law', 'Policy', 'Research', 'Judiciary', 'Video'];

export default function Books() {
  const [category, setCategory] = useState('All');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const catRef = useRef(null);
  const [showCatArrows, setShowCatArrows] = useState(false);
  const [likes, setLikes] = useState({});

  const [query, setQuery] = useState('');
    const navigate = useNavigate();
  
    const location = useLocation();
  const booksRef = useRef(null);
  const initialLoadRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    async function load() {
      try {
        const url = `http://localhost/courtLibrary/booksRetrieve.php?category=${encodeURIComponent(category)}`;
        const res = await fetch(url, { method: 'GET' });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const data = await res.json();

        // Handle different response shapes: array, { success, data }, { books }
        let items = [];
        if (Array.isArray(data)) items = data;
        else if (data && Array.isArray(data.data)) items = data.data;
        else if (data && Array.isArray(data.books)) items = data.books;
        else throw new Error('Unexpected response format');

        // Normalize items to ensure required fields (backend provides author, file_path and optionally thumbnail)
        const normalized = items.map((b, idx) => {
          const rawFile = b.file_path || b.file || b.url || b.path || '';
          const rawThumb = b.thumbnail || b.thumbnail_path || b.image || '';

          // resolve file and thumbnail URLs (prefer absolute)
          const resolveUrl = (raw) => {
            if (!raw) return '';
            if (/^https?:\/\//i.test(raw)) return raw;
            if (raw.startsWith('/')) return `http://localhost/courtLibrary${raw}`;
            return `${BACKEND_ASSETS_BOOKS}${raw}`;
          };

          return {
            id: b.id || b.book_id || b._id || `bk-${idx}`,
            title: b.title || b.name || 'Untitled',
            category: b.category || b.subject || b.category || 'General',
            authors: Array.isArray(b.author) ? b.author.join(', ') : (b.author || b.authors || ''),
            file: rawFile,
            fileUrl: resolveUrl(rawFile),
            thumbnail: rawThumb,
            thumbnailUrl: resolveUrl(rawThumb),
            year: b.published_year || b.year || '' ,
            publisher: b.publisher || '' ,
            description: b.description || '',
            tags: b.tags || ''
          };
        });

        if (!cancelled) setBooks(category === 'All' ? normalized : normalized.filter(b => b.category === category));
      } catch (err) {
        // fallback mock data using imported local PDFs from /src/assets
        console.warn('Books API failed, using fallback', err);
        const all = [
          { id: 'b1', title: 'Court Administration 101', category: 'Management', authors: 'A. Admin', file: book1 },
          { id: 'b2', title: 'Public Accounting Principles', category: 'Accounting', authors: 'J. Accountant', file: book2 },
          { id: 'b3', title: 'Fundamentals of Law', category: 'Law', authors: 'L. Lawyer', file: book3 },
          { id: 'b4', title: 'Policy & Governance', category: 'Policy', authors: 'P. Policy', file: book4 },
          { id: 'b5', title: 'Research Methods', category: 'Research', authors: 'R. Researcher', file: book5 }
        ];
        if (!cancelled) {
          setBooks(category === 'All' ? all : all.filter(b => b.category === category));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => { cancelled = true; };
  }, [category]);

  // detect overflow for category row and show arrows if needed (only for md+)
  useEffect(() => {
    function checkOverflow() {
      const el = catRef.current;
      if (!el) return setShowCatArrows(false);
      // only enable arrows for medium and up
      if (window.innerWidth < 768) return setShowCatArrows(false);
      setShowCatArrows(el.scrollWidth > el.clientWidth + 2);
    }
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [CATEGORIES]);

  // initialize likes state from books (if backend provides a `likes` field)
  useEffect(() => {
    setLikes(prev => {
      const next = { ...prev };
      books.forEach(b => {
        if (!next[b.id]) {
          next[b.id] = { count: Number(b.likes || 0), status: 'none' };
        }
      });
      return next;
    });
  }, [books]);

  // When the books list updates (category change or search), scroll the books grid into view.
  // Skip the initial automatic scroll on first mount to avoid jarring behavior.
  useEffect(() => {
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }
    if (!booksRef.current) return;
    try {
      booksRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      // fallback for older browsers
      const top = booksRef.current.getBoundingClientRect().top + window.pageYOffset - 20;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, [books]);

  const handleLike = (bookId) => {
    setLikes(prev => {
      const cur = prev[bookId] || { count: 0, status: 'none' };
      let { count, status } = cur;
      if (status === 'liked') {
        count = Math.max(0, count - 1);
        status = 'none';
      } else if (status === 'disliked') {
        // remove previous dislike (-1) and add like (+1) => +2
        count = count + 2;
        status = 'liked';
      } else {
        count = count + 1;
        status = 'liked';
      }
      return { ...prev, [bookId]: { count, status } };
    });
  };

  const handleDislike = (bookId) => {
    setLikes(prev => {
      const cur = prev[bookId] || { count: 0, status: 'none' };
      let { count, status } = cur;
      if (status === 'disliked') {
        // undo dislike: +1
        count = Math.max(0, count + 1);
        status = 'none';
      } else if (status === 'liked') {
        // remove like (-1) and add dislike (-1) => -2
        count = Math.max(0, count - 2);
        status = 'disliked';
      } else {
        count = Math.max(0, count - 1);
        status = 'disliked';
      }
      return { ...prev, [bookId]: { count, status } };
    });
  };

    function onSearch(e) {
    e.preventDefault();
    const q = query.trim();
    const target = q ? `/search?q=${encodeURIComponent(q)}` : '/search';
    // avoid navigating if already at the same location (prevents loops / repeated pushes)
    const current = location.pathname + (location.search || '');
    if (current === target) return;
    navigate(target);
  }

  return (
    <div className="container py-3">
      <div className="d-flex justify-content-between align-items-center mb-3 shadow p-2 rounded">
        <div className="d-flex flex-row justify-content-between w-100">
          <div className="row mt-3 w-100">
          <div className="col-12 col-sm-10 mx-auto">
           <form onSubmit={onSearch} role="search">
            <div className="d-flex gap-2">
             <input
              aria-label="Search documents"
              className="form-control text-dark bg-light rounded-3 fs-6 fw-semibold border border-secondary"
              placeholder="Search by title,authors, case number, judge or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
           />
             <button className="btn btn-primary rounded-3" type="submit">
              Search
            </button>
           </div>
         </form>
         </div>
      </div>


        
        <div className="d-flex flex-row align-items-center ps-3">
        <h4 className='m-1 d-none d-md-flex px-2'>Category</h4>
          {/* Dropdown for extra-small screens */}
          <div className="d-block me-2 mt-2">
            <select className="form-select fw-bold form-select-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Horizontal overflow buttons for medium and up (with optional arrows when overflow) 
          <div className="d-none d-md-flex align-items-center mt-2">
            {showCatArrows && (
              <button
                className="btn btn-sm btn-light me-1"
                aria-label="Scroll categories left"
                onClick={() => { if (catRef.current) catRef.current.scrollBy({ left: -200, behavior: 'smooth' }); }}
              ><FaArrowLeft /></button>
            )}

            <div ref={catRef} className="d-flex overflow-auto flex-nowrap" style={{ gap: 6, WebkitOverflowScrolling: 'touch' }}>
              {CATEGORIES.map(cat => (
                <button key={cat} className={`btn btn-sm me-1 flex-shrink-0 ${cat === category ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setCategory(cat)}>{cat}</button>
              ))}
            </div>

            {showCatArrows && (
              <button
                className="btn btn-sm btn-light ms-1"
                aria-label="Scroll categories right"
                onClick={() => { if (catRef.current) catRef.current.scrollBy({ left: 200, behavior: 'smooth' }); }}
              ><FaArrowRight /></button>
            )}
          </div>
          */}
          </div>
        </div>
      </div>

      <div
        ref={booksRef}
        id="books-grid"
        className="row g-3 mt-1"
        style={{
          // keep the books area inside a fixed-height viewport box and scroll internally
          maxHeight: 'calc(100vh - 220px)',
          overflowY: 'auto',
          // allow horizontal overflow if cards or content are wider than the container
          overflowX: 'auto',
          // ensure smooth touch scrolling on mobile
          WebkitOverflowScrolling: 'touch',
          // small padding to avoid cutting off shadows/scrollbar
          paddingRight: 8
        }}
      >
        {loading ? (
          <div className="col-12">Loading...</div>
        ) : books.length === 0 ? (
          <div className="col-12">No books found in this category.</div>
        ) : (
          books.map(book => {
            // Prefer resolved fileUrl from normalized item; fallback to book.file if missing
            const fileUrl = book.fileUrl || (book.file && (/^https?:\/\//i.test(book.file) ? book.file : `${BACKEND_ASSETS_BOOKS}${book.file}`)) || '';
            const linkTo = fileUrl ? `/doc/${book.id}?file=${encodeURIComponent(fileUrl)}` : `/doc/${book.id}`;
            // thumbnail fallback: use normalized thumbnailUrl or a small inline SVG placeholder
            const placeholder = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='100%' height='100%' fill='%23e9ecef'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%236c757d' font-family='Arial' font-size='20'>No thumbnail</text></svg>`)}`;
            const thumb = book.thumbnailUrl || placeholder;
            return (
              <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={book.id}>
                <div className="card h-100">
                  <img src={thumb} alt={`${book.title} thumbnail`} className='card-img-top' style={{ height: 160, objectFit: 'cover' }} />
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{book.title}</h5>
                    <h6 className="card-subtitle mb-2 text-muted">{book.authors}</h6>
                    
                    <div className=" card-footer mt-auto d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        {(() => {
                          const st = likes[book.id] || { count: Number(book.likes || 0), status: 'none' };
                          return (
                            <>
                              <button type="button" className={`btn btn-sm me-2 ${st.status === 'liked' ? 'btn-success' : 'btn-outline-secondary'}`} onClick={() => handleLike(book.id)} aria-label="Like">
                                <FaThumbsUp />
                              </button>
                                 <small className="text-muted px-1">{st.count}</small>
                              <button type="button" className={`btn btn-sm  mx-2 ${st.status === 'disliked' ? 'btn-danger' : 'btn-outline-secondary'}`} onClick={() => handleDislike(book.id)} aria-label="Dislike">
                                <FaThumbsDown />
                              </button>
                             
                            </>
                          );
                        })()}
                      </div>
                      <Link to={linkTo} className="btn btn-sm btn-primary">{ book.category === 'Video' ? 'Watch' : 'Read'}</Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
