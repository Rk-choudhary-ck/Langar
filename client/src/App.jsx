import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar    from './components/Navbar';
import Home      from './pages/Home';
import Register  from './pages/Register';
import Login     from './pages/Login';
import MapView   from './pages/MapView';
import AddLangar from './pages/AddLangar';
import MyLangars from './pages/MyLangars';
import Verify    from './pages/Verify';
import './index.css';

const Guard = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <Loader/>;
  return isLoggedIn ? children : <Navigate to="/login"/>;
};

const Loader = () => (
  <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'80vh' }}>
    <div className="spinner"/>
  </div>
);

const AppInner = () => {
  const { loading } = useAuth();
  if (loading) return <Loader/>;
  return (
    <>
      <Navbar/>
      <Routes>
        <Route path="/"           element={<Home/>}/>
        <Route path="/register"   element={<Register/>}/>
        <Route path="/login"      element={<Login/>}/>
        <Route path="/map"        element={<MapView/>}/>
        <Route path="/add"        element={<Guard><AddLangar/></Guard>}/>
        <Route path="/my-langars" element={<Guard><MyLangars/></Guard>}/>
        <Route path="/verify"     element={<Guard><Verify/></Guard>}/>
        <Route path="*"           element={<Navigate to="/"/>}/>
      </Routes>
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppInner/>
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: '#1A1A2E', color: '#fff', borderRadius: 12, fontFamily: 'Mukta, sans-serif' },
            success: { iconTheme: { primary: '#FF6B00', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
