import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.jsx';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [forgotStatus, setForgotStatus] = useState(null); // legacy - kept for compatibility

  // change password modal state
  const [changeUsername, setChangeUsername] = useState('');
  const [changeCurrent, setChangeCurrent] = useState('');
  const [changeNew, setChangeNew] = useState('');
  const [changeConfirm, setChangeConfirm] = useState('');
  const [changeStatus, setChangeStatus] = useState(null); // null | 'sending' | 'success' | 'error'
  const [changeError, setChangeError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location && location.state && location.state.redirectTo) ? location.state.redirectTo : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter username and password.');
      return;
    }
    setLoading(true);
    try {
      // call backend login.php which should validate user and return JSON { success: true, user: { id, name, role, ... } }
      const fd = new FormData();
      fd.append('username', username.trim());
      fd.append('password', password);
      const res = await fetch('http://localhost/courtLibrary/login.php', { method: 'POST', body: fd });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Server ${res.status}: ${txt}`);
      }
      const data = await res.json();
      if (data && data.success) {
        // backend should return the user object (or at least name and role)
        const userObj = login(data.user || data);
        // If we were redirected here to access a protected route, validate role
        if (redirectTo === '/upload') {
          const role = (userObj && userObj.role) || (userObj && userObj.raw && userObj.raw.role) || 'user';
          if (role === 'admin' || role === 'librarian') {
            navigate(redirectTo, { replace: true });
          } else {
            // send back to home with a message
            navigate('/', { replace: true, state: { authMessage: 'You are not authorized to upload documents.' } });
          }
        } else {
          navigate(redirectTo || '/', { replace: true });
        }
      } else {
        throw new Error((data && data.message) ? data.message : 'Invalid username or password');
      }
    } catch (err) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '70vh', padding: 16 }}>
      <div className="card shadow-sm" style={{ maxWidth: 480, width: '100%' }}>
        <div className="card-body">
          <h3 className="card-title mb-3">Sign in</h3>
          <p className="text-muted small">Use any username to sign in locally for demo purposes.</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">User Name</label>
              <input id="username" type="text" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="SCO/xxxx" />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="input-group">
                <input id="password" type={showPassword ? 'text' : 'password'} className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPassword(s => !s)} aria-label="Toggle password">
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
              </div>
              <div>
                <button type="button" className="btn btn-link" data-bs-toggle="modal" data-bs-target="#changeModal" onClick={() => { setChangeUsername(username || ''); setChangeCurrent(''); setChangeNew(''); setChangeConfirm(''); setChangeStatus(null); setChangeError(''); }}>Change password?</button>
              </div>
            </div>
          </form>
        </div>
      </div>
      {/* Change password modal (Bootstrap) */}
      <div className="modal fade" id="changeModal" tabIndex={-1} aria-labelledby="changeModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="changeModalLabel">Change password</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setChangeError('');
              if (!changeUsername || !changeCurrent) {
                setChangeError('Please provide username and current password');
                setChangeStatus('error');
                return;
              }
              if (!/^\d{4}$/.test(changeNew)) {
                setChangeError('New password must be exactly 4 digits');
                setChangeStatus('error');
                return;
              }
              if (changeNew !== changeConfirm) {
                setChangeError('New passwords do not match');
                setChangeStatus('error');
                return;
              }
              setChangeStatus('sending');
              try {
                const fd = new FormData();
                fd.append('username', changeUsername);
                fd.append('current_password', changeCurrent);
                fd.append('new_password', changeNew);
                const res = await fetch('http://localhost/courtLibrary/changePassword.php', { method: 'POST', body: fd });
                if (!res.ok) {
                  const txt = await res.text();
                  throw new Error(`Server ${res.status}: ${txt}`);
                }
                const data = await res.json();
                if (data && data.success) {
                  setChangeStatus('success');
                  // close modal after short delay
                  setTimeout(() => {
                    const el = document.getElementById('changeModal');
                    if (el && window.bootstrap && window.bootstrap.Modal) {
                      const inst = window.bootstrap.Modal.getInstance(el);
                      if (inst) inst.hide();
                    } else if (el) { el.classList.remove('show'); el.style.display = 'none'; }
                    setChangeStatus(null);
                  }, 900);
                } else {
                  const msg = (data && data.message) ? data.message : 'Password change failed';
                  setChangeError(msg);
                  setChangeStatus('error');
                }
              } catch (err) {
                setChangeError(err.message || 'Request failed');
                setChangeStatus('error');
              }
            }}>
              <div className="modal-body">
                <div className="mb-2">
                  <label className="form-label">Username</label>
                  <input className="form-control" value={changeUsername} onChange={(e) => setChangeUsername(e.target.value)} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Current password</label>
                  <input type="password" className="form-control" value={changeCurrent} onChange={(e) => setChangeCurrent(e.target.value)} />
                </div>
                  <div className="mb-2">
                    <label className="form-label">New password (4 digits)</label>
                    <input type="password" inputMode="numeric" pattern="\d{4}" maxLength={4} className="form-control" value={changeNew} onChange={(e) => setChangeNew(e.target.value.replace(/[^0-9]/g, '').slice(0,4))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Confirm new password</label>
                    <input type="password" inputMode="numeric" pattern="\d{4}" maxLength={4} className="form-control" value={changeConfirm} onChange={(e) => setChangeConfirm(e.target.value.replace(/[^0-9]/g, '').slice(0,4))} />
                  </div>
                  {changeStatus === 'sending' && <div className="mt-2 small text-muted">Sending...</div>}
                  {changeStatus === 'success' && <div className="mt-2 alert alert-success py-1">Password changed</div>}
                  {changeStatus === 'error' && <div className="mt-2 alert alert-danger py-1">{changeError || 'Change failed'}</div>}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                <button type="submit" className="btn btn-primary">Change password</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
