import React, { useEffect, useState } from 'react';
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
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(true);

  function resetMessages() {
    setError('');
    setSuccess('');
  }

   const handleDateChange = (e) => {
    const selectedDate = new Date(e.target.value);
    const selectedYear = selectedDate.getFullYear();
    setYear(selectedYear);
  };
  
  function handleFileChange(e) {
    resetMessages();
    const f = e.target.files && e.target.files[0];
    setFile(f || null);
  }

  function handleThumbnailChange(e) {
    resetMessages();
    const f = e.target.files && e.target.files[0];
    if (f) {
      // accept images only
      if (!/image/i.test(f.type)) {
        setError('Thumbnail must be an image file.');
        return setThumbnailFile(null);
      }
      setThumbnailFile(f);
      const url = URL.createObjectURL(f);
      setThumbnailPreview(url);
    } else {
      setThumbnailFile(null);
      setThumbnailPreview('');
    }
  }

  function validate() {
    if (!title.trim()) return 'Title is required.';
    if (!file) return 'Please select a file to upload.';
    // simple file type checks
    if (type === 'judge') {
      // judge can upload image or pdf
      if (!/pdf|image/i.test(file.type)) return 'Judge profile must be an image or PDF.';
    } else {
      if (!/pdf|video/i.test(file.type)) return 'Only PDF or video files are accepted for books and cases.';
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
      if (category) fd.append('category', category);
      // instruct backend to place case files and thumbnails under assets/cases/
      try { fd.append('target_dir', 'assets/cases/'); fd.append('thumbnail_dir', 'assets/cases/'); } catch (e) { /* ignore */ }
    }

    if (type === 'judge') {
      if (judgeName) fd.append('name', judgeName);
      if (court) fd.append('court', court);
    }

    fd.append('file', file);
  if (thumbnailFile) fd.append('thumbnail', thumbnailFile);

    // Use XMLHttpRequest to track upload progress
    setLoading(true);
    setProgress(0);

  const xhr = new XMLHttpRequest();
  // choose backend endpoint based on document type
  let endpoint = '/api/upload.php';
  if (type === 'book') endpoint = 'http://localhost/courtLibrary/bookStore.php';
  else if (type === 'case') endpoint = 'http://localhost/courtLibrary/casesStore.php';
  else if (type === 'judge') endpoint = 'http://localhost/courtLibrary/judgesStore.php';
  xhr.open('POST', endpoint, true);

    xhr.upload.onprogress = function (ev) {
      if (ev.lengthComputable) {
        const p = Math.round((ev.loaded / ev.total) * 100);
        setProgress(p);
      }
    };

    // diagnostics: timeout and error handlers
    xhr.timeout = 120000; // 2 minutes
    xhr.onerror = function (err) {
      setLoading(false);
      console.error('XHR error event', err, { status: xhr.status, readyState: xhr.readyState });
      setError('Network error during upload. Check server availability, CORS, or inspect the console for details.');
    };
    xhr.onabort = function () {
      setLoading(false);
      console.warn('Upload aborted by user or code');
      setError('Upload was aborted.');
    };
    xhr.ontimeout = function () {
      setLoading(false);
      console.warn('Upload timed out');
      setError('Upload timed out. Try smaller file or increase server timeout.');
    };

    xhr.onreadystatechange = function () {
      // readyState 4 means done - still handle in onload, but log for debugging
      if (xhr.readyState === 4) {
        console.log('XHR readyState=4 status=', xhr.status);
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
          console.error('Failed to parse JSON response:', err);
          console.error('Raw responseText:', xhr.responseText);
          setError('Unexpected server response. See console for details.');
        }
      } else {
        setError(`Upload failed (${xhr.status})`);
      }
    };

    // log diagnostic info before sending
    try {
      console.log('Uploading to', endpoint, { fileName: file && file.name, fileSize: file && file.size, thumbnail: thumbnailFile && thumbnailFile.name });
      xhr.send(fd);
    } catch (sendErr) {
      setLoading(false);
      console.error('Exception when sending XHR', sendErr);
      setError('Failed to start upload. See console for details.');
    }
  }

  function closeModal() {
    setShowModal(false);
    // navigate back if used as a page
    try { navigate(-1); } catch (e) { /* ignore */ }
  }

  // disable body scroll while modal open
  useEffect(() => {
    if (showModal) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const onKey = (ev) => { if (ev.key === 'Escape') closeModal(); };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = prev;
        window.removeEventListener('keydown', onKey);
      };
    }
    return undefined;
  }, [showModal]);

  // Render the upload form inside a modal
  if (!showModal) return null;

  return (
    <>
      <div className="modal d-block" tabIndex={-1} role="dialog" style={{ background: 'transparent' }}>
        <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Upload Document</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={closeModal}></button>
            </div>
            <div className="modal-body">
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


        {type === 'book' && (
          <>
            
              <div className="mb-3">
                <label className="form-label">Year Published</label>
                <input
                  className="form-control"
                  type="date"
                  onChange={handleDateChange}
                />
                {year && (
                  <div className="mt-2">
                    <strong>Selected Year:</strong> {year}
                  </div>
                )}
              </div>

            <div className="mb-3">
              <label className="form-label">Authors</label>
              <input className="form-control" value={authors} onChange={(e) => setAuthors(e.target.value)} placeholder="Author names (comma separated)" />
            </div>
            <div className="mb-3">
              <label className="form-label">Category</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="Management">Management</option>
                     <option value="caAccountingse">Accounting</option>
                     <option value="Law">Law</option>
                     <option value="Research">Research</option>
                     <option value="Judiciary">Judiciary</option>
                     <option value="Video">Video</option>
               </select>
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

            <div className="mb-3">
              <label className="form-label">Type</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                     <option value="criminal">Criminal</option>
                     <option value="civil">Civil</option>
                     <option value="administrative">Administrative</option>
                     <option value="constitutional">Constitutional</option>
               </select>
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
                  <label className="form-label">File</label>
                  <input className="form-control" type="file" onChange={handleFileChange}
                                                  accept={   type === 'judge' ? '.pdf,image/*,video/*'  : type === 'book' && category === 'Video' ? 'video/*': '.pdf'
                    }/>

                  {file && <div className="small mt-2">Selected: {file.name} ({Math.round(file.size / 1024)} KB)</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label">Thumbnail (optional)</label>
                  <input className="form-control" type="file" onChange={handleThumbnailChange} accept="image/*" />
                  {thumbnailPreview && (
                    <div className="mt-2">
                      <img src={thumbnailPreview} alt="Thumbnail preview" style={{ maxWidth: 160, maxHeight: 120, objectFit: 'cover' }} />
                    </div>
                  )}
                </div>

                <div className="d-flex gap-2 mb-3">
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Uploading...' : 'Upload'}</button>
                  <button type="button" className="btn btn-outline-secondary" onClick={closeModal} disabled={loading}>Cancel</button>
                </div>

        {loading && (
          <div className="progress mb-2">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
              </form>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
