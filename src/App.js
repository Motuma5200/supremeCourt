import './App.css';
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavBar from './components/navBar/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import Footer from './components/footer/Footer.jsx';

const Home = React.lazy(() => import('./pages/Home.jsx'));
const Login = React.lazy(() => import('./pages/Login.jsx'));
const SearchResults = React.lazy(() => import('./pages/SearchResults.jsx'));
const DocumentViewer = React.lazy(() => import('./pages/DocumentViewer.jsx'));
const Upload = React.lazy(() => import('./pages/Upload.jsx'));
const NotFound = React.lazy(() => import('./pages/NotFound.jsx'));

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <NavBar />
          <Suspense fallback={<div style={{padding:20}}>Loading...</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/search" element={<SearchResults />} />
              <Route
                path="/doc/:id"
                element={
                  <ProtectedRoute>
                    <DocumentViewer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upload"
                element={
                  <ProtectedRoute>
                    <Upload />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Footer />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
