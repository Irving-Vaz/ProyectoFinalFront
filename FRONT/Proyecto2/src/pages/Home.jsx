import { useContext } from 'react';
import '../assets/CSS/Home.css';
import { NavLink, useNavigate } from 'react-router-dom';
import Contexto from "../context/Contexto";
import Swal from 'sweetalert2';

const Home = () => {
  const { logged, token, usuario, cerrar_sesion } = useContext(Contexto);
  const navegacion = useNavigate();
  const sesionActiva = Boolean(logged && token);

  const logout = async () => {
    await cerrar_sesion();
    Swal.fire({
      icon: "success",
      title: "¡Cerrando sesión!",
      text: "Sesión cerrada correctamente",
      timer: 1200,
      showConfirmButton: false
    });
    navegacion("/", { replace: true });
  };

  return (
    <div className="pagina-inicio">
      <nav className="navbar-inicio">
        <h2 className="texto-naranja">Biblioteca</h2>
        <div className="opciones-nav">
          {sesionActiva ? (
            <>
              <NavLink to="/libros" className="btn-registro">
                Ir al API de Libros
              </NavLink>
              <button onClick={logout} className="btn-login">
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn-login">
                Iniciar sesión
              </NavLink>
              <NavLink to="/registro" className="btn-registro">
                Registrarse
              </NavLink>
            </>
          )}
        </div>
      </nav>

      <main className="contenido-inicio">
        <h1>Bienvenido</h1>
        {sesionActiva ? (
          <>
            <p>
              Hola, <strong>{usuario?.nombre || usuario?.correo}</strong>. Ya tienes una sesión activa.
            </p>
            <div className="opciones-nav">
              <NavLink to="/libros" className="btn-registro">
                Entrar a la tabla de libros
              </NavLink>
            </div>
          </>
        ) : (
          <>
            <p>
              Inicia sesión o crea una cuenta para acceder al catálogo y gestionar los libros.
            </p>
            <div className="opciones-nav">
              <NavLink to="/login" className="btn-login">
                Iniciar sesión
              </NavLink>
              <NavLink to="/registro" className="btn-registro">
                Registrarse
              </NavLink>
            </div>
          </>
        )}
      </main>

      <footer className="footer-inicio">
        <p>Irving Méndez &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};

export default Home;