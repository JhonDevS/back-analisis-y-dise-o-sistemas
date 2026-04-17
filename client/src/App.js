import {useState, useEffect} from 'react';
import './App.css';

function App() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [telefono, setTelefono] = useState('');
  const [fechaRegistro, setFechaRegistro] = useState('');
  const [activo, setActivo] = useState('');
  const [eliminado, setEliminado] = useState('');
  
  const [registros, setRegistros] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const response = await fetch('http://localhost:3001/usuarios');
      const data = await response.json();
      setRegistros(data);
    } catch (error) {
      alert('Error al cargar los usuarios:');
    }
  };
  const limpiarFormulario = () => {
    setNombre('');
    setCorreo('');
    setContrasena('');
    setTelefono('');
    setFechaRegistro('');
    setActivo('');
    setEliminado('');
  };  

  const registrarDatos = async (e) => {
    e.preventDefault();
    constpayload = {
      nombre,
      correo,
      contrasena,
      telefono,
      fecha_registro: fechaRegistro,
      activo,
      eliminado
    };
    if (editIndex !== null) {
     //method PUT para actualizar
      try {
        const usuario= registros[editIndex];
        
        const response = await fetch(`http://localhost:3001/usuarios/${usuario.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          const nuevosRegistros = [...registros];
          nuevosRegistros[editIndex] = { ...usuario, 
            nombre,
            correo, 
            contrasena, 
            telefono, 
            fecha_registro: fechaRegistro, 
            activo, 
            eliminado };
          setRegistros(nuevosRegistros);
          setEditIndex(null);
          alert('Usuario actualizado correctamente');
          limpiarFormulario();
        } else {
          const err= await response.json().catch(() => ({ }));
          alert(err.error || 'Error al actualizar el usuario:');
        }
      } catch (error) {
        alert('Error de conexión al actualizar el usuario:'); 
      }
     
    }else { 
      //method POST para crear  
      

    }       
           
  };














function App() {
  return (
    <div className="App">
      <header className="App-header">
       
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
    </div>
  );
}

export default App;
