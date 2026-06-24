function DashboardCliente() {
  const usuario = JSON.parse(sessionStorage.getItem('usuario'));

  return (
    <div style={{ padding: '40px' }}>
      <h1>Hola, {usuario.nombre}! 👋</h1>
      <p>Bienvenido a tu panel. Aquí puedes ver tus pedidos recientes.</p>
      
      {/* Sección de Pedidos */}
      <div style={{ marginTop: '30px', border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
        <h3>Mis Pedidos</h3>
        {/* Aquí iría una tabla o lista que consuma un GET a /api/mis-pedidos */}
        <p>Aún no tienes pedidos registrados.</p>
      </div>
    </div>
  );
}
export default DashboardCliente;