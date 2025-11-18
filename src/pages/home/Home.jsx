import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
// Using Bootstrap classes; Home.css removed
import { FaThumbsUp, FaThumbsDown } from 'react-icons/fa';
import { BiLike } from 'react-icons/bi';
//{import { BiDislike } from 'react-icons/bi';}
import { FaSearch , FaLock, FaFilePdf, FaUserCircle} from 'react-icons/fa'

import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';

// import required modules
import { Pagination, Autoplay } from 'swiper/modules';

import logo from '../../assets/logo.png';
import useAuth from '../../hooks/useAuth.jsx';
import thumbnail1 from '../../assets/thumbnail1.jpg'
import thumbnail2 from '../../assets/thumbnail2.jpg'
import thumbnail3 from '../../assets/thumbnail3.jpg'
import thumbnail4 from '../../assets/thumbnail4.jpg'
import thumbnail5 from '../../assets/thumbnail5.jpg'
import thumbnail6 from '../../assets/thumbnail6.jpg'

const BACKEND_ASSETS_BOOKS = 'http://localhost/courtLibrary/assets/books/';


export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [authError, setAuthError] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const location = useLocation();
  const [flashMessage, setFlashMessage] = useState('');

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
    if (location && location.state && location.state.authMessage) {
      setFlashMessage(location.state.authMessage);
      // clear navigation state if needed (can't mutate location.state here), clear after 3s
      setTimeout(() => setFlashMessage(''), 3500);
    }
    function onClickAway(ev) {
      if (inputRef.current && !inputRef.current.contains(ev.target)) {
        setShowSuggestions(false);
      }
    }
    window.addEventListener('click', onClickAway);
    return () => window.removeEventListener('click', onClickAway);
  }, []);

    const [books, setBooks] = useState([]);
    const [likes, setLikes] = useState({});
    const [loadingRecent, setLoadingRecent] = useState(false);

    const features = [
      {id: 1, icon: <FaSearch/>,  title: 'Powerful Search', description: 'Full-text search with filters for year, judge, case type and more.'},
      {id: 2, icon: <FaLock/>,  title: 'Secure Access', description: 'Role-based access control, audit logs and encrypted storage.'},
      {id: 3, icon: <FaFilePdf/>,  title: 'Document Viewer', description: 'High-fidelity PDF viewer with annotations and redaction workflows.'},
      {id: 4, icon: <FaUserCircle/>,  title: 'User Accounts', description: 'Personalized accounts for saving searches, bookmarks, and annotations.'},
      {id: 5, icon: <BiLike/>, title: 'User Feedback', description: 'Like and dislke help improve content relevancy'}
    ]

    

    useEffect(() => {
      let cancelled = false;
      setLoadingRecent(true);
      async function loadRecent() {
        try {
          const res = await fetch('http://localhost/courtLibrary/recentDocRetrieve.php', { method: 'GET' });
          if (!res.ok) throw new Error(`Server ${res.status}`);
          const data = await res.json();
          let items = [];
          if (Array.isArray(data)) items = data;
          else if (data && Array.isArray(data.data)) items = data.data;
          else if (data && Array.isArray(data.recent)) items = data.recent;

          const normalized = items.map((it, idx) => {
            const rawFile = it.file_path || it.file || it.url || it.path || '';
            const rawThumb = it.thumbnail || it.thumbnail_path || it.image || '';
            return {
              id: it.id || it.doc_id || `recent-${idx}`,
              title: it.title || it.name || 'Untitled',
              file: rawFile,
              fileUrl: resolveUrl(rawFile),
              thumbnail: rawThumb,
              thumbnailUrl: resolveUrl(rawThumb),
              date: it.date || it.published_date || it.created_at || '' ,
              likes: Number(it.likes || 0),
              description: it.description || ''
            };
          });

          if (!cancelled) setBooks(normalized);
        } catch (err) {
          // fallback: use the bundled `recent` sample
          console.warn('recent fetch failed, using sample', err);
          if (!cancelled) setBooks(recent.map((r, i) => ({ id: r.id + '-' + i, title: r.title, thumbnailUrl: r.thumbnail, fileUrl: '', date: r.date, likes: 0 })));
        } finally {
          if (!cancelled) setLoadingRecent(false);
        }
      }
      loadRecent();
      return () => { cancelled = true; };
    }, []);

    useEffect(() => {
      setLikes(prev => {
        const next = { ...prev };
        books.forEach(b => {
          if (!next[b.id]) next[b.id] = { count: Number(b.likes || 0), status: 'none' };
        });
        return next;
      });
    }, [books]);

    const handleLike = (bookId) => {
      setLikes(prev => {
        const cur = prev[bookId] || { count: 0, status: 'none' };
        let { count, status } = cur;
        if (status === 'liked') { count = Math.max(0, count - 1); status = 'none'; }
        else if (status === 'disliked') { count = count + 2; status = 'liked'; }
        else { count = count + 1; status = 'liked'; }
        return { ...prev, [bookId]: { count, status } };
      });
    };

    const handleDislike = (bookId) => {
      setLikes(prev => {
        const cur = prev[bookId] || { count: 0, status: 'none' };
        let { count, status } = cur;
        if (status === 'disliked') { count = Math.max(0, count + 1); status = 'none'; }
        else if (status === 'liked') { count = Math.max(0, count - 2); status = 'disliked'; }
        else { count = Math.max(0, count - 1); status = 'disliked'; }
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

  // sample recent items (ensure unique keys)
  const recent = [
    { id: 'SC-2024-001', title: 'Case: Land Dispute v. State', date: '2025-09-24', thumbnail: thumbnail1 },
    { id: 'SC-2025-012', title: 'Judgement on Freedom of Speech', date: '2025-08-12', thumbnail: thumbnail2 },
    { id: 'SC-2023-233', title: 'Administrative Review – Taxes', date: '2025-07-03', thumbnail: thumbnail3 },
    { id: 'SC-2024-001', title: 'Case: Land Dispute v. State', date: '2025-09-24', thumbnail: thumbnail4},
    { id: 'SC-2025-012', title: 'Judgement on Freedom of Speech', date: '2025-08-12' , thumbnail: thumbnail5},
    { id: 'SC-2023-233', title: 'Administrative Review – Taxes', date: '2025-07-03', thumbnail: thumbnail6 },
    { id: 'SC-2024-001', title: 'Case: Land Dispute v. State', date: '2025-09-24', thumbnail: thumbnail1 },
    { id: 'SC-2025-012', title: 'Judgement on Freedom of Speech', date: '2025-08-12', thumbnail: thumbnail2 }
  ];

  return (
    <main className="app-container home-root m-1 m-md-3">
     <header className="hero mb-4 rounded-2">
        <div className="hero-inner d-md-flex align-items-center justify-content-between">
          <div className="hero-brand d-flex align-items-center mb-3 mb-md-0">
            <img src={logo} alt="Supreme Court logo" className="hero-logo me-3" style={{ width: 72, height: 72 }} />
            <div>
              <h1 className="h2 mb-1 fs-4 fs-md-2">Supreme Court Of Oromia Digital Library</h1>
              <p className="mb-0 d-none d-md-block" style={{color: 'white', opacity: 0.85}}>Search judgements, cases, books and court resources.</p>
            </div>
          </div>

          <div className="ms-md-3 flex-grow-1" ref={inputRef}>
            <form onSubmit={onSearch} role="search" autoComplete="off">
              <div className="input-group input-group-lg search-form d-flex position-relative">
               <div className="row g-2 align-items-stretch w-100">
                 <div className="col-9 ">
                    <input
                      aria-label="Search documents"
                      className="form-control search-input text-dark light-bg rounded-3 fw-lighter h-100"
                      placeholder="Search by title, authors, case number, judge or keyword..."
                      value={query}
                      onChange={onInputChange}
                      onKeyDown={onInputKeyDown}
                    />
                </div>
                <div className="col-3 ">
                  <button className="btn btn-primary search-button rounded-3 " type="submit">
                    Search
                  </button>
                </div>
              </div>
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

          <div className="hero-actions ms-md-3 mt-3 mt-md-0">
            <Link to="/books" className="btn btn-outline-primary me-2">Read Books</Link>
            <button className="btn btn-outline-secondary" onClick={() => {
              setAuthError('');
              if (!user) {
                navigate('/Login', { state: { redirectTo: '/upload' } });
                return;
              }
              if (user.role === 'admin' || user.role === 'librarian') {
                navigate('/upload');
              } else {
                setShowAuthModal(true);
              }
            }}>Upload Documents</button>
          </div>
          {flashMessage && <div className="mt-2"><div className="alert alert-warning">{flashMessage}</div></div>}
        </div>
      </header>

      {/* Authorization modal shown to logged-in users without upload permission */}
      {showAuthModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-start justify-content-center"
          style={{ background: 'rgba(91, 88, 88, 0.45)', zIndex: 2100, paddingTop: '6vh' }}
          onClick={() => setShowAuthModal(false)}
        >
          <div className="modal-dialog" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-content bg-light text-dark">
              <div className="modal-header">
                <h5 className="modal-title">Not authorized</h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowAuthModal(false)} />
              </div>
              <div className="modal-body">
                <p className="mb-0">You are not authorized to upload documents. If you believe you should have upload access, please contact the system administrator or request librarian privileges.</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setShowAuthModal(false)}>Close</button>
                <button className="btn btn-primary mx-3" onClick={() => { setShowAuthModal(false); navigate('/contact'); }}>Request Access</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="row g-0 m-4">
        
        <Swiper className="pb-5 " 
                      loop = {true}
                      spaceBetween={24}
                      autoplay = {{delay : 3000 }}
            
                       pagination={{
                        clickable: true,
                      }}
                      breakpoints={{
                        350: {
                          slidesPerView: 1,
                        },
                        786: {
                          slidesPerView: 2,
                          spaceBetween: 48,
                        },
                        992:{
                          slidesPerView: 3,
                          spaceBetween: 64,
                        }
                        
                      }}
                      modules={[Pagination, Autoplay]}>
             
             {features.map(({id, icon,  title, description}) =>{
                return(
                    <SwiperSlide className="card" key={id}>
                     <div className='card-body'>
                        <h4 className="card-title"> {icon}  {title}</h4>
                        <p className="card-text opacity-75">{description}</p>
                     </div>
                    
                    </SwiperSlide>
                )
             })}

          </Swiper>

      </section>

<section className="recent rounded-2 py-4">
  <h4 className="fw-bold text-center bg-primary text-white rounded-4 mb-4">Recent Documents</h4>

  <div className="container">
    <div className="row g-3 justify-content-center">
      {loadingRecent ? (
        <div className="col-12 text-center">Loading recent documents...</div>
      ) : books.length === 0 ? (
        <div className="col-12 text-center">No recent documents found.</div>
      ) : (
        books.map((b) => {
          const thumb = b.thumbnailUrl || b.thumbnail || '';
          const placeholder = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='100%' height='100%' fill='%23e9ecef'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%236c757d' font-family='Arial' font-size='20'>No thumbnail</text></svg>`)}`;
          const imgSrc = thumb || placeholder;
          const fileUrl = b.fileUrl || b.file || '';
          const linkTo = fileUrl ? `/doc/${b.id}?file=${encodeURIComponent(fileUrl)}` : `/doc/${b.id}`;
          const st = likes[b.id] || { count: Number(b.likes || 0), status: 'none' };

          return (
            <div key={b.id} className="col-sm-6 col-md-4 col-lg-3 g-3">
              <div className="card h-100 shadow-sm">
                <Link to={linkTo} className="recent-title fw-semibold text-decoration-none text-dark">
                  <img src={imgSrc} alt="Document Thumbnail" className="card-img-top" style={{ height: '180px', objectFit: 'cover' }} />
                  <div className="card-body">
                    <h5 className="card-title">{b.title}</h5>
                    <p className="card-text opacity-75">{b.date ? `Date: ${b.date}` : b.description}</p>
                  </div>
                </Link>
                <div className="card-footer">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <button type="button" className={`btn btn-sm me-2 rounded-4 ${st.status === 'liked' ? 'btn-success' : 'btn-outline-secondary'}`} onClick={() => handleLike(b.id)} aria-label="Like">
                        <FaThumbsUp />
                      </button>
                      <small className="text-muted">{st.count}</small>
                      <button type="button" className={`btn btn-sm me-2 mx-2 rounded-4 ${st.status === 'disliked' ? 'btn-danger' : 'btn-outline-secondary'}`} onClick={() => handleDislike(b.id)} aria-label="Dislike">
                        <FaThumbsDown />
                      </button>
                      
                    </div>
                    <Link to={linkTo} className="btn btn-outline-secondary">View</Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  </div>
</section>


    </main>
  );
}
