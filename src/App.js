// Using Bootstrap for styling; App.css removed
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavBar from './components/navBar/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import Footer from './components/footer/Footer.jsx';

const Home = React.lazy(() => import('./pages/home/Home.jsx'));
const Login = React.lazy(() => import('./pages/Login.jsx'));
const SearchResults = React.lazy(() => import('./pages/SearchResults.jsx'));
const Books = React.lazy(() => import('./pages/books/Index.jsx'));
const Cases = React.lazy(() => import('./pages/cases/Index.jsx'));
const Judges = React.lazy(() => import('./pages/judges/Index.jsx'));
const About = React.lazy(() => import('./pages/about/About.jsx'));
const DocumentViewer = React.lazy(() => import('./pages/DocumentViewer.jsx'));
const Upload = React.lazy(() => import('./pages/upload/Upload.jsx'));
const NotFound = React.lazy(() => import('./pages/notFound/NotFound.jsx'));
const Admin = React.lazy(()=> import('./pages/admin/Admin.jsx'))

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
              <Route path="/cases" element={<Cases />} />
              <Route path="/judges" element={<Judges />} />
              <Route path="/about" element={<About />} />
              <Route path="/books" element={<Books />} />
              <Route path="/admin" element={<Admin />} />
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
                  <ProtectedRoute roles={[ 'admin', 'librarian' ]}>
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
