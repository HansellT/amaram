import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import DashboardCliente from './pages/DashboardCliente';
import Registro from './pages/Registro';

// 🌟 MODIFICADO: Ahora el Layout recibe e inyecta "onCarritoClick" al Navbar
const Layout = ({ children, estaLogueado, cerrarSesion, precioTotal, onCarritoClick }) => {
  const location = useLocation();
  
  // Ocultamos el Navbar en las rutas de administración (/admin)
  const ocultarNavbar = location.pathname.startsWith('/admin');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fa' }}>
      {!ocultarNavbar && (
        <Navbar 
          estaLogueado={estaLogueado} 
          cerrarSesion={cerrarSesion} 
          precioTotal={precioTotal} 
          onCarritoClick={onCarritoClick} // 🌟 Conexión clave establecida
        />
      )}
      <main style={{ flex: 1, padding: '20px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
};

// 🔒 Protector de Rutas para Administradores
const RutaAdmin = ({ children }) => {
  const token = sessionStorage.getItem('token');
  const rol = sessionStorage.getItem('rol');
  const esAdmin = (rol === 'ADMINISTRADOR' || rol === 'PERSONAL');
  return (token && esAdmin) ? children : <Navigate to="/admin" replace />;
};

// 🔒 Protector de Rutas para Clientes
const RutaCliente = ({ children }) => {
  const token = sessionStorage.getItem('token');
  const rol = sessionStorage.getItem('rol');
  return (token && rol === 'CLIENTE') ? children : <Navigate to="/login" replace />;
};

function App() {
  const [carrito, setCarrito] = useState([]);
  const [estaLogueado, setEstaLogueado] = useState(!!sessionStorage.getItem('token'));
  
  // 🌟 NUEVO ESTADO GLOBAL: Controla si el Sidebar de Amazon se ve o no
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // Escuchar cambios de sesión para actualizar el Navbar dinámicamente
  useEffect(() => {
    const revisarSesion = () => {
      setEstaLogueado(!!sessionStorage.getItem('token'));
    };
    window.addEventListener('storage', revisarSesion);
    return () => window.removeEventListener('storage', revisarSesion);
  }, []);

  // Modificamos para sumar dinámicamente las cantidades en el total de soles de la cabecera
  const precioTotal = carrito.reduce((suma, p) => suma + (Number(p.precio_unitario || 0) * (p.cantidad || 1)), 0);
  
  const cerrarSesion = () => {
    sessionStorage.clear();
    setEstaLogueado(false);
    window.location.href = '/';
  };

  return (
    <BrowserRouter>
      {/* 🌟 LE PASAMOS LA FUNCIÓN AL LAYOUT PARA QUE ABRA EL CARRITO */}
      <Layout 
        estaLogueado={estaLogueado} 
        cerrarSesion={cerrarSesion} 
        precioTotal={precioTotal}
        onCarritoClick={() => setCarritoAbierto(true)} 
      >
        <Routes>
          {/* Rutas Públicas */}
          {/* 🌟 Se le inyectan los estados de control del Sidebar al Inicio y Catálogo */}
          <Route 
            path="/" 
            element={
              <Inicio 
                carritoAbierto={carritoAbierto} 
                setCarritoAbierto={setCarritoAbierto} 
                productosEnCarrito={carrito} 
                setProductosEnCarrito={setCarrito} 
              />
            } 
          />
          
          <Route 
            path="/catalogo" 
            element={
              <Catalogo 
                carritoAbierto={carritoAbierto} 
                setCarritoAbierto={setCarritoAbierto} 
                productosEnCarrito={carrito} 
                setProductosEnCarrito={setCarrito} 
              />
            } 
          />
          
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/registro" element={<Registro />} />
          
          {/* 🛍️ Ruta de Cliente Protegida */}
          <Route 
            path="/dashboard-cliente" 
            element={
              <RutaCliente>
                <DashboardCliente />
              </RutaCliente>
            } 
          />
          
          {/* ⚙️ Ruta de Administración Protegida */}
          <Route 
            path="/admin/dashboard" 
            element={
              <RutaAdmin>
                <Dashboard />
              </RutaAdmin>
            } 
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;