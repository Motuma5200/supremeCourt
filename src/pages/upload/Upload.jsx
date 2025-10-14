import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// Using Bootstrap utilities; Upload.css removed

// NOTE: This component assumes a PHP backend endpoint exists at /api/upload.php
// that accepts multipart/form-data POST requests and returns JSON:
// { success: true, id: 'generated-id', message: '...' }
// The backend should handle file storage and DB insertion. Field names sent:
// - type: 'book' | 'case' | 'judge'
// - title, year, description, tags
// - For books: authors, category, publisher
// - For cases: case_number, parties, judges, date
// - For judges: name, court, bio
// - file: the uploaded file (pdf/image)

export default function Upload() {
  const navigate = useNavigate();
  const [type, setType] = useState('book');
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');

  // Book-specific
  const [authors, setAuthors] = useState('');
  const [category, setCategory] = useState('General');
  const [publisher, setPublisher] = useState('');

  // Case-specific
  const [caseNumber, setCaseNumber] = useState('');
  const [parties, setParties] = useState('');
  const [judges, setJudges] = useState('');
  const [caseDate, setCaseDate] = useState('');

  // Judge-specific
  const [judgeName, setJudgeName] = useState('');
  const [court, setCourt] = useState('');

  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function resetMessages() {
    setError('');
    setSuccess('');
  }

  function handleFileChange(e) {
    resetMessages();
    const f = e.target.files && e.target.files[0];
    setFile(f || null);
  }

  function validate() {
    if (!title.trim()) return 'Title is required.';
    if (!file) return 'Please select a file to upload.';
    // simple file type checks
    if (type === 'judge') {
      // judge can upload image or pdf
      if (!/pdf|image/i.test(file.type)) return 'Judge profile must be an image or PDF.';
    } else {
      if (!/pdf/i.test(file.type)) return 'Only PDF files are accepted for books and cases.';
    }
    // optional size limit (20MB)
    if (file && file.size > 20 * 1024 * 1024) return 'File too large. Maximum size is 20MB.';
    return '';
  }

  function handleSubmit(e) {
    e.preventDefault();
    resetMessages();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    // Build FormData
    const fd = new FormData();
    fd.append('type', type);
    fd.append('title', title);
    if (year) fd.append('year', year);
    if (description) fd.append('description', description);
    if (tags) fd.append('tags', tags);

    if (type === 'book') {
      if (authors) fd.append('authors', authors);
      if (category) fd.append('category', category);
      if (publisher) fd.append('publisher', publisher);
    }

    if (type === 'case') {
      if (caseNumber) fd.append('case_number', caseNumber);
      if (parties) fd.append('parties', parties);
      if (judges) fd.append('judges', judges);
      if (caseDate) fd.append('date', caseDate);
    }

    if (type === 'judge') {
      if (judgeName) fd.append('name', judgeName);
      if (court) fd.append('court', court);
    }

    fd.append('file', file);

    // Use XMLHttpRequest to track upload progress
    setLoading(true);
    setProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload.php', true);

    xhr.upload.onprogress = function (ev) {
      if (ev.lengthComputable) {
        const p = Math.round((ev.loaded / ev.total) * 100);
        setProgress(p);
      }
    };

    xhr.onload = function () {
      setLoading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const json = JSON.parse(xhr.responseText);
          if (json && json.success) {
            setSuccess(json.message || 'Upload successful');
            setProgress(100);
            // optionally navigate to the new document page if backend returns id
            if (json.id) {
              setTimeout(() => navigate(`/doc/${json.id}`), 900);
            }
            return;
          }
          setError(json && json.message ? json.message : 'Upload failed');
        } catch (err) {
          setError('Unexpected server response.');
          console.error(err);
        }
      } else {
        setError(`Upload failed (${xhr.status})`);
      }
    };

    xhr.onerror = function () {
      setLoading(false);
      setError('Network error during upload.');
    };

    xhr.send(fd);
  }

  return (
    <main className="container py-4">
      <h2>Upload Document</h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Document Type</label>
          <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="book">Book</option>
            <option value="case">Case</option>
            <option value="judge">Judge</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Title</label>
          <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document title" />
        </div>

        <div className="mb-3">
          <label className="form-label">Year</label>
          <input className="form-control" value={year} onChange={(e) => setYear(e.target.value)} placeholder="e.g. 2025" />
        </div>

        {type === 'book' && (
          <>
            <div className="mb-3">
              <label className="form-label">Authors</label>
              <input className="form-control" value={authors} onChange={(e) => setAuthors(e.target.value)} placeholder="Author names (comma separated)" />
            </div>
            <div className="mb-3">
              <label className="form-label">Category</label>
              <input className="form-control" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Management" />
            </div>
            <div className="mb-3">
              <label className="form-label">Publisher</label>
              <input className="form-control" value={publisher} onChange={(e) => setPublisher(e.target.value)} placeholder="Publisher" />
            </div>
          </>
        )}

        {type === 'case' && (
          <>
            <div className="mb-3">
              <label className="form-label">Case Number</label>
              <input className="form-control" value={caseNumber} onChange={(e) => setCaseNumber(e.target.value)} placeholder="Case number" />
            </div>
            <div className="mb-3">
              <label className="form-label">Parties</label>
              <input className="form-control" value={parties} onChange={(e) => setParties(e.target.value)} placeholder="Parties involved" />
            </div>
            <div className="mb-3">
              <label className="form-label">Judges</label>
              <input className="form-control" value={judges} onChange={(e) => setJudges(e.target.value)} placeholder="Judge names" />
            </div>
            <div className="mb-3">
              <label className="form-label">Date</label>
              <input className="form-control" type="date" value={caseDate} onChange={(e) => setCaseDate(e.target.value)} />
            </div>
          </>
        )}

        {type === 'judge' && (
          <>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input className="form-control" value={judgeName} onChange={(e) => setJudgeName(e.target.value)} placeholder="Judge full name" />
            </div>
            <div className="mb-3">
              <label className="form-label">Court</label>
              <input className="form-control" value={court} onChange={(e) => setCourt(e.target.value)} placeholder="Court name" />
            </div>
          </>
        )}

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Short description or abstract" />
        </div>

        <div className="mb-3">
          <label className="form-label">Tags</label>
          <input className="form-control" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="comma,separated,tags" />
        </div>

        <div className="mb-3">
          <label className="form-label">File</label>
          <input className="form-control" type="file" onChange={handleFileChange} accept={type === 'judge' ? '.pdf,image/*' : '.pdf'} />
          {file && <div className="small mt-2">Selected: {file.name} ({Math.round(file.size / 1024)} KB)</div>}
        </div>

        <div className="d-flex gap-2 mb-3">
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Uploading...' : 'Upload'}</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)} disabled={loading}>Cancel</button>
        </div>

        {loading && (
          <div className="progress mb-2">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
      </form>
    </main>
  );
}
