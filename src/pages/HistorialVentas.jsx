import React, { useState, useEffect } from 'react';
import axios from 'axios';

const HistorialVentas = () => {
  const [ventas, setVentas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const obtenerHistorial = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        
        const respuesta = await axios.get('http://localhost:3000/api/ventas/historial', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Forzamos que sea un arreglo para evitar bloqueos
        if (respuesta.data && Array.isArray(respuesta.data)) {
          setVentas(respuesta.data);
        } else {
          setVentas([]);
        }
      } catch (err) {
        console.error('Error al solicitar historial:', err);
        setError(err.response?.data?.error || err.message || 'Error al conectar con el servidor');
      } finally {
        setCargando(false);
      }
    };

    obtenerHistorial();
  }, []);

  const formatearFecha = (fechaRaw) => {
    if (!fechaRaw) return '-';
    try {
      return new Date(fechaRaw).toLocaleString('es-PE', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  };

  const formatearMoneda = (monto) => `S/ ${parseFloat(monto || 0).toFixed(2)}`;

  // Función para quitar prefijos feos como chr_qr_ y mostrar solo el número limpio (ej. 1251555)
  const formatearReferencia = (idTransaccion) => {
    if (!idTransaccion) return '-';
    // Si empieza con el prefijo de nuestro backend, lo limpiamos
    if (idTransaccion.startsWith('chr_qr_')) {
      return idTransaccion.replace('chr_qr_', '');
    }
    return idTransaccion;
  };

  // Filtrado ultra seguro (evita colgarse si cliente_nombre es null)
  const ventasFiltradas = Array.isArray(ventas) 
    ? ventas.filter(v => {
        const nombre = v?.cliente_nombre ? String(v.cliente_nombre).toLowerCase() : '';
        const email = v?.cliente_email ? String(v.cliente_email).toLowerCase() : '';
        const termino = busqueda.toLowerCase();
        return nombre.includes(termino) || email.includes(termino);
      })
    : [];

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', width: '100%', boxSizing: 'border-box' }}>
      
      {/* Encabezado fijo */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '28px', color: '#1e293b', margin: '0 0 5px 0', fontWeight: 'bold' }}>🛒 Historial de Ventas</h2>
        <p style={{ color: '#64748b', margin: '0', fontSize: '14px' }}>Monitorea las transacciones de la tienda AMARAM.</p>
      </div>

      {/* Alerta si el backend falló */}
      {error && (
        <div style={{ backgroundColor: '#fef2f2', borderLeft: '4px solid #ef4444', padding: '12px', borderRadius: '6px', marginBottom: '20px', color: '#991b1b' }}>
          ⚠️ Error: {error}
        </div>
      )}

      {/* Buscador */}
      <div style={{ marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="🔍 Buscar por cliente..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ width: '100%', maxWidth: '400px', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
        />
      </div>

      {/* Tabla e indicadores de carga */}
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '14px 16px', color: '#475569' }}>ID Venta</th>
              <th style={{ padding: '14px 16px', color: '#475569' }}>Cliente</th>
              <th style={{ padding: '14px 16px', color: '#475569' }}>Fecha</th>
              <th style={{ padding: '14px 16px', color: '#475569' }}>Método</th>
              <th style={{ padding: '14px 16px', color: '#475569' }}>Estado</th>
              <th style={{ padding: '14px 16px', color: '#475569' }}>Referencia / ID Transacción</th>
              <th style={{ padding: '14px 16px', color: '#475569', textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="7" style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                  🔄 Cargando datos desde el servidor...
                </td>
              </tr>
            ) : ventasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                  📭 No hay ninguna venta registrada actualmente.
                </td>
              </tr>
            ) : (
              ventasFiltradas.map((v, idx) => (
                <tr key={v.venta_id || v.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 'bold' }}>#{v.id || idx}</td>
                  <td style={{ padding: '14px 16px' }}>{v.cliente_nombre || 'Cliente General'}</td>
                  <td style={{ padding: '14px 16px' }}>{formatearFecha(v.fecha)}</td>
                  
                  {/* Renderizado del Método de Pago Seguro e In-line */}
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      padding: '5px 12px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      backgroundColor: v.metodo_pago === 'QR' ? '#fdf2f8' : '#eff6ff',
                      color: v.metodo_pago === 'QR' ? '#9d174d' : '#1e40af',
                      border: v.metodo_pago === 'QR' ? '1px solid #fbcfe8' : '1px solid #bfdbfe'
                    }}>
                      {v.metodo_pago === 'QR' ? '🔮 QR (Yape/Plin)' : '💳 TARJETA'}
                    </span>
                  </td>

                  {/* Renderizado del Estado de la Venta */}
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      padding: '5px 12px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      backgroundColor: '#f0fdf4',
                      color: '#16a34a',
                      border: '1px solid #bbf7d0'
                    }}>
                      ● {v.estado || 'PAGADO'}
                    </span>
                  </td>

                  {/* Renderizado de la Referencia / ID de Transacción Limpia */}
                  <td style={{ padding: '14px 16px', fontFamily: 'monospace', color: '#64748b', fontSize: '13px' }}>
                    {formatearReferencia(v.transaccion_id)}
                  </td>

                  <td style={{ padding: '14px 16px', color: '#10b981', fontWeight: '600', textAlign: 'right' }}>
                    {formatearMoneda(v.total)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default HistorialVentas;