import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash, FaUserPlus } from 'react-icons/fa';

const BACKEND_LIST = 'http://localhost/courtLibrary/booksRetrieve.php';

export default function Admin() {
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const [query, setQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const [editDoc, setEditDoc] = useState(null); // doc being edited
    const [showEditStatus, setShowEditStatus] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const [registerForm, setRegisterForm] = useState({ name: '', email: '', role: 'user' });
    const [registerStatus, setRegisterStatus] = useState(null);
    const [createdCreds, setCreatedCreds] = useState(null);
    const [copied, setCopied] = useState(false);

    // filtered view
    const filteredDocs = docs.filter(d => {
        const catMatch = categoryFilter === 'All' || !categoryFilter || d.category === categoryFilter;
        const q = query.trim().toLowerCase();
        const title = (d.title || '').toLowerCase();
        const authors = (d.authors || '').toLowerCase();
        const searchMatch = !q || title.includes(q) || authors.includes(q);
        return catMatch && searchMatch;
    });

    const resolveUrl = (raw) => {
        if (!raw) return '';
        if (/^https?:\/\//i.test(raw)) return raw;
        if (raw.startsWith('/')) return `http://localhost/courtLibrary${raw}`;
        return `${raw}`;
    };

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            setError('');
            try {
                const res = await fetch(BACKEND_LIST);
                if (!res.ok) throw new Error(`Server ${res.status}`);
                const data = await res.json();
                let items = [];
                if (Array.isArray(data)) items = data;
                else if (data && Array.isArray(data.data)) items = data.data;
                else if (data && Array.isArray(data.books)) items = data.books;

                const normalized = items.map((b, idx) => ({
                    id: b.id || b.book_id || `bk-${idx}`,
                    title: b.title || b.name || 'Untitled',
                    authors: Array.isArray(b.author) ? b.author.join(', ') : (b.author || b.authors || ''),
                    category: b.category || b.subject || 'General',
                    year: b.published_year || b.year || '',
                    publisher: b.publisher || '',
                    description: b.description || '',
                    file: b.file_path || b.file || b.url || b.path || '',
                    fileUrl: resolveUrl(b.file_path || b.file || b.url || b.path || ''),
                    thumbnail: b.thumbnail || b.thumbnail_path || b.image || '',
                    thumbnailUrl: resolveUrl(b.thumbnail || b.thumbnail_path || b.image || '')
                }));

                if (!cancelled) setDocs(normalized);
            } catch (err) {
                setError(err.message || 'Failed to load documents');
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, []);

    async function handleDelete(id) {
        if (!window.confirm('Delete this document permanently?')) return;
        setDeletingId(id);
        setError('');
        try {
            const fd = new FormData();
            fd.append('id', id);

            const res = await fetch('http://localhost/courtLibrary/deleteBook.php', { method: 'POST', body: fd });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(`Server ${res.status}: ${txt}`);
            }
            const data = await res.json();
            if (data && (data.success || data.deleted)) {
                setDocs(prev => prev.filter(d => d.id !== id));
                // small confirmation
                alert('Document deleted');
            } else {
                const msg = (data && data.message) ? data.message : 'Delete failed';
                setError(msg);
                alert(msg);
            }
        } catch (err) {
            setError(err.message || 'Delete failed');
            alert(err.message || 'Delete failed');
        } finally {
            setDeletingId(null);
        }
    }

    function openEdit(doc) {
        // populate editDoc with all known fields and placeholders for files
        setEditDoc({
            ...doc,
            year: doc.year || '',
            publisher: doc.publisher || '',
            description: doc.description || '',
            fileFile: null, // new file File object
            thumbnailFile: null // new thumbnail File object
        });
        setShowEditStatus(null);
        // open modal using bootstrap attribute by id
        const el = document.getElementById('editModal');
        if (el) {
            // eslint-disable-next-line no-undef
            if (window.bootstrap && window.bootstrap.Modal) {
                const m = new window.bootstrap.Modal(el);
                m.show();
            } else {
                el.classList.add('show');
                el.style.display = 'block';
            }
        }
    }

    async function saveEdit(e) {
        e.preventDefault();
        if (!editDoc) return;
        setShowEditStatus('saving');
        setError('');
        let previewFileUrl = null;
        let previewThumbUrl = null;
        try {
            const fd = new FormData();
            fd.append('id', editDoc.id);
            fd.append('title', editDoc.title || '');
            fd.append('authors', editDoc.authors || '');
            fd.append('category', editDoc.category || '');
            fd.append('year', editDoc.year || '');
            fd.append('publisher', editDoc.publisher || '');
            fd.append('description', editDoc.description || '');

            // file: if a new File selected, append it; otherwise send existing path
            if (editDoc.fileFile instanceof File) {
                fd.append('file', editDoc.fileFile);
                previewFileUrl = URL.createObjectURL(editDoc.fileFile);
            } else if (editDoc.file) {
                fd.append('file_path', editDoc.file);
            }

            // thumbnail: if a new File selected, append it; otherwise send existing path
            if (editDoc.thumbnailFile instanceof File) {
                fd.append('thumbnail', editDoc.thumbnailFile);
                previewThumbUrl = URL.createObjectURL(editDoc.thumbnailFile);
            } else if (editDoc.thumbnail) {
                fd.append('thumbnail_path', editDoc.thumbnail);
            }

            // show optimistic preview in UI while waiting for server
            if (previewFileUrl || previewThumbUrl) {
                setDocs(prev => prev.map(d => d.id === editDoc.id ? ({ ...d,
                    title: editDoc.title,
                    authors: editDoc.authors,
                    category: editDoc.category,
                    year: editDoc.year,
                    publisher: editDoc.publisher,
                    description: editDoc.description,
                    tags: editDoc.tags,
                    fileUrl: previewFileUrl || d.fileUrl,
                    thumbnailUrl: previewThumbUrl || d.thumbnailUrl
                }) : d));
            }

            const res = await fetch('http://localhost/courtLibrary/updateBooks.php', { method: 'POST', body: fd });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(`Server ${res.status}: ${txt}`);
            }
            const data = await res.json();

            if (data && (data.success || data.updated)) {
                const updated = data.book || {};
                const norm = {
                    id: updated.id || editDoc.id,
                    title: updated.title || editDoc.title,
                    authors: updated.authors || editDoc.authors,
                    category: updated.category || editDoc.category,
                    year: updated.year || editDoc.year,
                    publisher: updated.publisher || editDoc.publisher,
                    description: updated.description || editDoc.description,
                    file: updated.file || updated.file_path || editDoc.file || '',
                    thumbnail: updated.thumbnail || updated.thumbnail_path || editDoc.thumbnail || ''
                };

                setDocs(prev => prev.map(d => d.id === norm.id ? ({ ...d, ...norm, file: norm.file, thumbnail: norm.thumbnail, fileUrl: resolveUrl(norm.file), thumbnailUrl: resolveUrl(norm.thumbnail) }) : d));
                setShowEditStatus('saved');

                // keep the saved message visible briefly then close modal
                setTimeout(() => {
                    const el = document.getElementById('editModal');
                    if (el && window.bootstrap && window.bootstrap.Modal) {
                        const inst = window.bootstrap.Modal.getInstance(el);
                        if (inst) inst.hide();
                    } else if (el) {
                        el.classList.remove('show'); el.style.display = 'none';
                    }
                    // revoke created object URLs
                    if (previewFileUrl) URL.revokeObjectURL(previewFileUrl);
                    if (previewThumbUrl) URL.revokeObjectURL(previewThumbUrl);
                    setEditDoc(null);
                    setShowEditStatus(null);
                }, 1000);
            } else {
                // backend responded but indicated failure
                const msg = (data && data.message) ? data.message : 'Update failed';
                setShowEditStatus('error');
                setError(msg);
                // revoke optimistic previews since update failed
                if (previewFileUrl) URL.revokeObjectURL(previewFileUrl);
                if (previewThumbUrl) URL.revokeObjectURL(previewThumbUrl);
            }
        } catch (err) {
            setShowEditStatus('error');
            setError(err.message || 'Update failed');
            // revoke previews on error
            if (previewFileUrl) URL.revokeObjectURL(previewFileUrl);
            if (previewThumbUrl) URL.revokeObjectURL(previewThumbUrl);
        }
    }

    async function handleRegister(e) {
        e.preventDefault();
        setRegisterStatus('sending');
        setCreatedCreds(null);
        setCopied(false);
        try {
            const fd = new FormData();
            fd.append('name', registerForm.name || '');
            fd.append('email', registerForm.email || '');
            fd.append('role', registerForm.role || 'user');

            const res = await fetch('http://localhost/courtLibrary/userRegister.php', {
                method: 'POST',
                body: fd
            });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(`Server ${res.status}: ${txt}`);
            }
            const data = await res.json();
            // expected backend JSON: { success: true, username: 'xxx', password: 'yyy' }
            if (data && data.success) {
                setRegisterStatus('sent');
                setCreatedCreds({ username: data.username || data.user_id || '', password: data.password || data.pass || '' });
            } else {
                setRegisterStatus('error');
                const msg = (data && data.message) ? data.message : 'Registration failed';
                setError(msg);
            }
        } catch (err) {
            setRegisterStatus('error');
            setError(err.message || 'Register request failed');
        }
    }

    function copyCredentials() {
        if (!createdCreds) return;
        const txt = `username: ${createdCreds.username}\npassword: ${createdCreds.password}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            });
        } else {
            // fallback
            const ta = document.createElement('textarea');
            ta.value = txt;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (e) { /* ignore */ }
            document.body.removeChild(ta);
        }
    }

    return (
        <div className="container py-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>Admin Dashboard</h3>
                <div>
                    <button className="btn btn-outline-primary me-2" data-bs-toggle="modal" data-bs-target="#registerModal"><FaUserPlus className="me-1"/> Register User</button>
                </div>
            </div>

            <div className="card">
                <div className="card-body">
                    {error && <div className="alert alert-danger">{error}</div>}
                    <div className="d-flex mb-3 gap-2">
                        <input className="form-control" placeholder="Search by title or author" value={query} onChange={(e) => setQuery(e.target.value)} />
                        <select className="form-select" style={{ width: 180 }} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                            <option>All</option>
                            <option>Management</option>
                            <option>Accounting</option>
                            <option>Law</option>
                            <option>Policy</option>
                            <option>Research</option>
                            <option>Judiciary</option>
                            <option>Video</option>
                        </select>
                        <button className="btn btn-success ms-auto" onClick={() => navigate('/upload')}>Upload</button>
                    </div>

                    <div className="table-responsive" style={{ maxHeight: 480, overflow: 'auto' }}>
                        <table className="table table-striped table-hover">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Title</th>
                                    <th>Authors</th>
                                    <th>Category</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5}>Loading...</td></tr>
                                ) : filteredDocs.length === 0 ? (
                                    <tr><td colSpan={5}>No documents found.</td></tr>
                                ) : filteredDocs.map(d => (
                                    <tr key={d.id}>
                                        <td>{d.id}</td>
                                        <td>{d.title}</td>
                                        <td>{d.authors}</td>
                                        <td>{d.category}</td>
                                        <td>
                                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(d)}><FaEdit/></button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(d.id)} disabled={deletingId === d.id}>
                                                {deletingId === d.id ? 'Deleting...' : <FaTrash/>}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Edit modal */}
            <div className="modal fade" id="editModal" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-lg modal-dialog-centered">
                    <div className="modal-content">
                        <form onSubmit={saveEdit}>
                            <div className="modal-header">
                                <h5 className="modal-title">Edit Document</h5>
                                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div className="modal-body">
                                {!editDoc ? <div>Loading...</div> : (
                                    <>
                                        <div className="row">
                                            <div className="col-md-8">
                                                <div className="mb-3">
                                                    <label className="form-label">Title</label>
                                                    <input className="form-control" value={editDoc.title} onChange={(e) => setEditDoc(s => ({ ...s, title: e.target.value }))} />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Authors</label>
                                                    <input className="form-control" value={editDoc.authors} onChange={(e) => setEditDoc(s => ({ ...s, authors: e.target.value }))} />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Category</label>
                                                    <select className="form-select" value={editDoc.category || 'General'} onChange={(e) => setEditDoc(s => ({ ...s, category: e.target.value }))}>
                                                        <option>General</option>
                                                        <option>Management</option>
                                                        <option>Accounting</option>
                                                        <option>Law</option>
                                                        <option>Policy</option>
                                                        <option>Research</option>
                                                        <option>Judiciary</option>
                                                        <option>Video</option>
                                                    </select>
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Year</label>
                                                    <input className="form-control" value={editDoc.year} onChange={(e) => setEditDoc(s => ({ ...s, year: e.target.value }))} />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Publisher</label>
                                                    <input className="form-control" value={editDoc.publisher} onChange={(e) => setEditDoc(s => ({ ...s, publisher: e.target.value }))} />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Description</label>
                                                    <textarea className="form-control" rows={4} value={editDoc.description} onChange={(e) => setEditDoc(s => ({ ...s, description: e.target.value }))} />
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <div className="mb-3">
                                                    <label className="form-label">Current Thumbnail</label>
                                                    <div className="border p-2 text-center" style={{ minHeight: 120 }}>
                                                        {editDoc.thumbnail ? (
                                                            <img src={editDoc.thumbnail} alt="thumb" style={{ maxWidth: '100%', maxHeight: 120, objectFit: 'cover' }} />
                                                        ) : (
                                                            <div className="text-muted">No thumbnail</div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Replace Thumbnail</label>
                                                    <input className="form-control" type="file" accept="image/*" onChange={(e) => setEditDoc(s => ({ ...s, thumbnailFile: e.target.files && e.target.files[0] }))} />
                                                    {editDoc.thumbnailFile && <div className="small mt-1">Selected: {editDoc.thumbnailFile.name}</div>}
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Current File</label>
                                                    <div className="border p-2 text-truncate" style={{ minHeight: 40 }}>
                                                        {editDoc.file ? <a href={editDoc.file} target="_blank" rel="noreferrer">{editDoc.file}</a> : <div className="text-muted">No file</div>}
                                                    </div>
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Replace File</label>
                                                    <input className="form-control" type="file" accept="application/pdf,application/*" onChange={(e) => setEditDoc(s => ({ ...s, fileFile: e.target.files && e.target.files[0] }))} />
                                                    {editDoc.fileFile && <div className="small mt-1">Selected: {editDoc.fileFile.name}</div>}
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                                {showEditStatus === 'saving' && <div className="small text-muted">Saving...</div>}
                                {showEditStatus === 'saved' && <div className="alert alert-success mt-2">Saved</div>}
                                {showEditStatus === 'error' && <div className="alert alert-danger mt-2">Save failed</div>}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                                <button type="submit" className="btn btn-primary">Save changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Register modal */}
            <div className="modal fade" id="registerModal" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <form onSubmit={handleRegister}>
                            <div className="modal-header">
                                <h5 className="modal-title">Register User</h5>
                               <button type="button" className="btn-close" onClick={() => { setCreatedCreds(null); setRegisterStatus(null); setRegisterForm({ name: '', email: '', role: 'user' }); }} data-bs-dismiss="modal" aria-label='close'></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Full Name</label>
                                    <input className="form-control" value={registerForm.name} required  onChange={(e) => setRegisterForm(s => ({ ...s, name: e.target.value }))} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input type="email" className="form-control" value={registerForm.email} required onChange={(e) => setRegisterForm(s => ({ ...s, email: e.target.value }))} />
                                </div>
                                <div className="mb-3">
                                   <label htmlFor="role">Select Role:</label>
                                    <select name="role" id="role" required className="form-select" value={registerForm.role} onChange={(e) => setRegisterForm(s => ({ ...s, role: e.target.value }))}>
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                    <option value="librarian">Librarian</option>
                                    </select>
                                </div>

                                {registerStatus === 'sending' && <div className="small text-muted">Sending...</div>}
                                {registerStatus === 'error' && <div className="alert alert-danger">Register failed</div>}

                                {createdCreds && (
                                    <div className="alert alert-success mt-2">
                                        <div><strong>Account created</strong></div>
                                        <div className="mt-1"><code>username: {createdCreds.username}</code></div>
                                        <div className="mt-1"><code>password: {createdCreds.password}</code></div>
                                        <div className="mt-2 d-flex gap-2">
                                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={copyCredentials}>{copied ? 'Copied' : 'Copy credentials'}</button>
                                            <button type="button" className="btn btn-sm btn-secondary" onClick={() => { setCreatedCreds(null); setRegisterStatus(null); setRegisterForm({ name: '', email: '', role: 'user' }); }} data-bs-dismiss="modal">Close</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-sm btn-secondary" onClick={() => { setCreatedCreds(null); setRegisterStatus(null); setRegisterForm({ name: '', email: '', role: 'user' }); }} data-bs-dismiss="modal">Close</button>
                                <button type="submit" className="btn btn-primary">Register</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}