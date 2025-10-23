import React, { useEffect, useState, useRef } from 'react';
// Using Bootstrap utilities; Books.css removed
import { Link, useNavigate, useLocation  } from 'react-router-dom';
import { FaArrowLeft, FaArrowRight, FaThumbsUp, FaThumbsDown } from 'react-icons/fa';
import useAuth from '../../hooks/useAuth';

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
  const { user, loading: authLoading } = useAuth();

  const [query, setQuery] = useState('');
    const navigate = useNavigate();
  
    const location = useLocation();
  const booksRef = useRef(null);
  const initialLoadRef = useRef(true);

  // live search suggestions
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const suggTimer = useRef(null);
    const inputRef = useRef(null);


     const resolveUrl = (raw) => {
       if (!raw) return '';
       if (/^https?:\/\//i.test(raw)) return raw;
       if (raw.startsWith('/')) return `http://localhost/courtLibrary${raw}`;
       return `${BACKEND_ASSETS_BOOKS}${raw}`;
     };
   
     async function fetchSuggestions(q) {
       if (!q || q.trim().length < 2) {
         setSuggestions([]);
         return;
       }
       const url = `http://localhost/courtLibrary/booksRetrieve.php?q=${encodeURIComponent(q)}`;
       try {
         const res = await fetch(url, { method: 'GET' });
         if (!res.ok) throw new Error('Network');
         const data = await res.json();
         let items = [];
         if (Array.isArray(data)) items = data;
         else if (data && Array.isArray(data.data)) items = data.data;
         else if (data && Array.isArray(data.books)) items = data.books;
   
         const normalized = items.map((b, idx) => {
           const rawFile = b.file_path || b.file || b.url || b.path || '';
           const rawThumb = b.thumbnail || b.thumbnail_path || b.image || '';
           return {
             id: b.id || b.book_id || b._id || `bk-${idx}`,
             title: b.title || b.name || 'Untitled',
             authors: Array.isArray(b.author) ? b.author.join(', ') : (b.author || b.authors || ''),
             fileUrl: resolveUrl(rawFile),
             thumbnailUrl: resolveUrl(rawThumb)
           };
         });
         // filter results by query (title or authors) to show only matches
         const qlc = q.trim().toLowerCase();
         const matched = normalized.filter(it => {
           if (!qlc) return true;
           const t = (it.title || '').toLowerCase();
           const a = (it.authors || '').toLowerCase();
           return t.includes(qlc) || a.includes(qlc);
         });
         setSuggestions(matched.slice(0, 8));
         setShowSuggestions(true);
         setSelectedIndex(-1);
       } catch (e) {
         // ignore errors, clear suggestions
         setSuggestions([]);
         setShowSuggestions(false);
       }
     }
   
     function onInputChange(e) {
       const v = e.target.value;
       setQuery(v);
       if (suggTimer.current) clearTimeout(suggTimer.current);
       suggTimer.current = setTimeout(() => fetchSuggestions(v), 250);
     }
   
     function openDocument(item) {
       const file = item.fileUrl || '';
       const link = file ? `/doc/${item.id}?file=${encodeURIComponent(file)}` : `/doc/${item.id}`;
       setShowSuggestions(false);
       navigate(link);
     }
   
     function onInputKeyDown(e) {
       if (!showSuggestions) return;
       if (e.key === 'ArrowDown') {
         e.preventDefault();
         setSelectedIndex(i => Math.min(i + 1, suggestions.length - 1));
       } else if (e.key === 'ArrowUp') {
         e.preventDefault();
         setSelectedIndex(i => Math.max(i - 1, 0));
       } else if (e.key === 'Enter') {
         if (selectedIndex >= 0 && suggestions[selectedIndex]) {
           e.preventDefault();
           openDocument(suggestions[selectedIndex]);
         } else {
           // submit full search
           onSearch(e);
         }
       } else if (e.key === 'Escape') {
         setShowSuggestions(false);
       }
     }
   
     useEffect(() => {
       function onClickAway(ev) {
         if (inputRef.current && !inputRef.current.contains(ev.target)) {
           setShowSuggestions(false);
         }
       }
       window.addEventListener('click', onClickAway);
       return () => window.removeEventListener('click', onClickAway);
     }, []);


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
    // Initialize totals and per-user status from localStorage
    try {
      const totalsRaw = localStorage.getItem('sc_likes_totals');
      const totals = totalsRaw ? JSON.parse(totalsRaw) : {};

      // Seed totals with backend-provided likes when missing
      const nextTotals = { ...totals };
      books.forEach(b => {
        const bid = b.id;
        if (nextTotals[bid] == null) {
          nextTotals[bid] = Number(b.likes || 0) || 0;
        }
      });
      localStorage.setItem('sc_likes_totals', JSON.stringify(nextTotals));

      // Load per-user statuses (if user present)
      let userLikes = {};
      const uid = getUserId(user);
      if (uid) {
        const raw = localStorage.getItem(`sc_user_likes_${uid}`);
        userLikes = raw ? JSON.parse(raw) : {};
      }

      const next = {};
      books.forEach(b => {
        const bid = b.id;
        next[bid] = { count: Number(nextTotals[bid] || 0), status: userLikes[bid] || 'none' };
      });
      setLikes(next);
    } catch (e) {
      // fallback to previous behavior
      setLikes(prev => {
        const next = { ...prev };
        books.forEach(b => {
          if (!next[b.id]) {
            next[b.id] = { count: Number(b.likes || 0), status: 'none' };
          }
        });
        return next;
      });
    }
  }, [books]);

  // helpers for persistence
  function getUserId(u) {
    if (!u) return null;
    if (u.id) return String(u.id);
    if (u.name) return `guest-${String(u.name)}`;
    return null;
  }

  function readTotals() {
    try {
      const raw = localStorage.getItem('sc_likes_totals');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function writeTotals(totals) {
    try {
      localStorage.setItem('sc_likes_totals', JSON.stringify(totals));
    } catch (e) { }
  }

  function readUserLikes(uid) {
    if (!uid) return {};
    try {
      const raw = localStorage.getItem(`sc_user_likes_${uid}`);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function writeUserLikes(uid, obj) {
    if (!uid) return;
    try {
      localStorage.setItem(`sc_user_likes_${uid}`, JSON.stringify(obj));
    } catch (e) { }
  }

  // When the books list updates (category change or search), scroll to top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [books]);

  const handleLike = (bookId) => {
    // require login
    if (!user) {
      navigate('/login');
      return;
    }

    const uid = getUserId(user);
    const totals = readTotals();
    const userLikes = readUserLikes(uid);

    const curStatus = userLikes[bookId] || 'none';
    let total = Number(totals[bookId] || 0);
    let nextStatus = curStatus;

    if (curStatus === 'liked') {
      total = Math.max(0, total - 1);
      nextStatus = 'none';
    } else if (curStatus === 'disliked') {
      total = total + 2;
      nextStatus = 'liked';
    } else {
      total = total + 1;
      nextStatus = 'liked';
    }

    // update storages
    const nextTotals = { ...totals, [bookId]: total };
    writeTotals(nextTotals);
    const nextUserLikes = { ...userLikes, [bookId]: nextStatus };
    writeUserLikes(uid, nextUserLikes);

    // update local state
    setLikes(prev => ({ ...prev, [bookId]: { count: total, status: nextStatus } }));
  };

  const handleDislike = (bookId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const uid = getUserId(user);
    const totals = readTotals();
    const userLikes = readUserLikes(uid);

    const curStatus = userLikes[bookId] || 'none';
    let total = Number(totals[bookId] || 0);
    let nextStatus = curStatus;

    if (curStatus === 'disliked') {
      // undo dislike: +1
      total = total + 1;
      nextStatus = 'none';
    } else if (curStatus === 'liked') {
      // remove like (-1) and add dislike (-1) => -2
      total = Math.max(0, total - 2);
      nextStatus = 'disliked';
    } else {
      total = Math.max(0, total - 1);
      nextStatus = 'disliked';
    }

    const nextTotals = { ...totals, [bookId]: total };
    writeTotals(nextTotals);
    const nextUserLikes = { ...userLikes, [bookId]: nextStatus };
    writeUserLikes(uid, nextUserLikes);

    setLikes(prev => ({ ...prev, [bookId]: { count: total, status: nextStatus } }));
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


  // Filter books by category and search query
  const filteredBooks = books.filter(book => {
    // Category filter
    const catMatch = category === 'All' || book.category === category;
    // Search filter
    const qlc = query.trim().toLowerCase();
    const title = (book.title || '').toLowerCase();
    const authors = (book.authors || '').toLowerCase();
    const searchMatch = !qlc || title.includes(qlc) || authors.includes(qlc);
    return catMatch && searchMatch;
  });

  return (
    <div className="container py-3">
      <div className="d-flex justify-content-between align-items-center mb-3 shadow p-2 rounded">
        <div className="d-flex flex-row justify-content-between w-100">
          <div className="row mt-3 w-100">
            <div className="col-12 col-sm-10 mx-auto" ref={inputRef} >
              <form onSubmit={onSearch} role="search" autoComplete="off">
                <div className="d-flex gap-2">
                  <input
                    aria-label="Search documents"
                    className="form-control text-dark bg-light rounded-3 fs-6 fw-semibold border border-secondary"
                    placeholder="Search by title,authors, case number, judge or keyword..."
                    value={query}
                    onChange={onInputChange}
                    onKeyDown={onInputKeyDown}
                  />
                  <button className="btn btn-primary rounded-3" type="submit">
                    Search
                  </button>

                  {showSuggestions && (
                    <div className="list-group position-absolute" style={{ zIndex: 1050, top: '100%', left: 0, right: 0 }}>
                      {suggestions.length > 0 ? (
                        suggestions.map((s, idx) => (
                          <button type="button" key={s.id} className={`list-group-item list-group-item-action text-start ${idx === selectedIndex ? 'active' : ''}`} onClick={() => openDocument(s)}>
                            <div className="fw-semibold">{s.title}</div>
                            <div className="small text-muted">{s.authors}</div>
                          </button>
                        ))
                      ) : (
                        // show 'no documents' when query has at least 2 chars
                        <div className="list-group-item text-muted">{query && query.trim().length >= 2 ? 'No documents found' : 'Start typing to search'}</div>
                      )}
                    </div>
                  )}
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
            {/* Horizontal overflow buttons for medium and up (with optional arrows when overflow) */}
          </div>
        </div>
      </div>

      <div
        ref={booksRef}
        id="books-grid"
        className="row g-3 mt-1"
        style={{
          maxHeight: 'calc(100vh - 220px)',
          overflowY: 'auto',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          paddingRight: 8
        }}
      >
        {loading ? (
          <div className="col-12">Loading...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="col-12">Sorry! No Docament Found For This Need.</div>
        ) : (
          filteredBooks.map(book => {
            const fileUrl = book.fileUrl || (book.file && (/^https?:\/\//i.test(book.file) ? book.file : `${BACKEND_ASSETS_BOOKS}${book.file}`)) || '';
            const linkTo = fileUrl ? `/doc/${book.id}?file=${encodeURIComponent(fileUrl)}` : `/doc/${book.id}`;
            const placeholder = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='100%' height='100%' fill='%23e9ecef'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%236c757d' font-family='Arial' font-size='20'>No thumbnail</text></svg>`)}`;
            const thumb = book.thumbnailUrl || placeholder;
            return (
              <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={book.id}>
                <div className="card h-100 shadow">
                  <Link to={linkTo}>
                    <img src={thumb} alt={`${book.title} thumbnail`} className='card-img-top shadow' style={{ height: 160, objectFit: 'cover' }} />
                  </Link>
                  <div className="card-body d-flex flex-column">
                    <Link to={linkTo}>
                      <h5 className="card-title">{book.title}</h5>
                      <h6 className="card-subtitle mb-2 text-muted">{book.authors}</h6>
                    </Link>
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
