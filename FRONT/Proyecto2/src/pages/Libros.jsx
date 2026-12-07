import { useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faBook,faPenToSquare,faTrash,faRightFromBracket,faPlus,faXmark,faTriangleExclamation,faArrowLeft} from '@fortawesome/free-solid-svg-icons';
import Contexto from '../context/Contexto';
import '../assets/CSS/Libros.css';

const Libros = () => {
  const { usuario, token, cerrar_sesion } = useContext(Contexto);
  const navegacion = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  const [libros, setLibros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [libroEditando, setLibroEditando] = useState(null);

  const {register,handleSubmit,reset,setValue,formState: { errors }} = useForm();

  const headersAuth = useCallback(() => ({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  }), [token]);

  const manejarNoAutorizado = useCallback(async () => {
    await cerrar_sesion();
    Swal.fire({
      icon: 'warning',
      title: 'Sesión no válida',
      text: 'Por favor inicia sesión nuevamente',
      timer: 1500,
      showConfirmButton: false
    });
    navegacion('/login', { replace: true });
  }, [cerrar_sesion, navegacion]);

  const obtenerLibros = useCallback(async () => {
    try {
      const respuesta = await fetch(`${API}libros`, {
        method: 'GET',
        headers: headersAuth()
      });

      if (respuesta.status === 401) {
        await manejarNoAutorizado();
        return;
      }

      const data = await respuesta.json();
      const lista = Array.isArray(data) ? data : (data.libros ?? data.data ?? []);
      setLibros(lista);
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No se pudieron cargar los libros desde la API'
      });
    } finally {
      setCargando(false);
    }
  }, [API, headersAuth, manejarNoAutorizado]);

  useEffect(() => {
    if (!token) {
      navegacion('/login', { replace: true });
      return;
    }

    let activo = true;

    fetch(`${API}libros`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })
      .then(async (respuesta) => {
        if (!activo) return;
        if (respuesta.status === 401) {
          await manejarNoAutorizado();
          return;
        }
        const data = await respuesta.json();
        const lista = Array.isArray(data) ? data : (data.libros ?? data.data ?? []);
        if (activo) {
          setLibros(lista);
        }
      })
      .catch(() => {
        if (activo) {
          Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: 'No se pudieron cargar los libros desde la API'
          });
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [API, token, navegacion, manejarNoAutorizado]);

  const parsearJsonSeguro = async (respuesta) => {
    const texto = await respuesta.text();
    if (!texto) return null;
    try {
      return JSON.parse(texto);
    } catch {
      return null;
    }
  };

  const onSubmit = async (datos) => {
    const idEditar = libroEditando?._id || libroEditando?.id;
    const url = idEditar ? `${API}libros/${idEditar}` : `${API}libros`;
    const metodo = idEditar ? 'PUT' : 'POST';
    const payload = {
      titulo: datos.titulo.trim(),
      autor: datos.autor.trim(),
      genero: datos.genero?.trim() || null,
      anio_publicacion: datos.anio_publicacion ? Number(datos.anio_publicacion) : null
    };

    try {
      const respuesta = await fetch(url, {
        method: metodo,
        headers: headersAuth(),
        body: JSON.stringify(payload)
      });

      if (respuesta.status === 401) {
        await manejarNoAutorizado();
        return;
      }

      const data = await parsearJsonSeguro(respuesta);

      if (respuesta.ok && data?.status !== false) {
        Swal.fire({
          icon: 'success',
          title: idEditar ? 'Libro actualizado' : 'Libro registrado',
          text: data?.mensaje || 'Operación realizada con éxito',
          timer: 1300,
          showConfirmButton: false
        });
        cancelarEdicion();
        obtenerLibros();
      } else {
        Swal.fire({
          icon: 'error',
          title: 'No se pudo guardar',
          text: data?.mensaje || data?.message || 'Revisa los datos enviados'
        });
      }
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'Error de red',
        text: 'No se pudo conectar con el servidor'
      });
    }
  };

  const prepararEdicion = (libro) => {
    setLibroEditando(libro);
    setValue('titulo', libro.titulo || '');
    setValue('autor', libro.autor || '');
    setValue('genero', libro.genero || '');
    setValue('anio_publicacion', libro.anio_publicacion ?? '');
  };

  const cancelarEdicion = () => {
    setLibroEditando(null);
    reset({
      titulo: '',
      autor: '',
      genero: '',
      anio_publicacion: ''
    });
  };

  const eliminarLibro = async (libro) => {
    const idLibro = libro._id || libro.id;

    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar libro?',
      text: `Se eliminará "${libro.titulo}" de la base de datos`,
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (!confirmacion.isConfirmed) return;

    try {
      const respuesta = await fetch(`${API}libros/${idLibro}`, {
        method: 'DELETE',
        headers: headersAuth()
      });

      if (respuesta.status === 401) {
        await manejarNoAutorizado();
        return;
      }

      const data = respuesta.status === 204 ? null : await parsearJsonSeguro(respuesta);

      if (respuesta.ok && data?.status !== false) {
        Swal.fire({
          icon: 'success',
          title: 'Eliminado',
          text: data?.mensaje || 'El libro fue eliminado',
          timer: 1200,
          showConfirmButton: false
        });
        obtenerLibros();
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data?.mensaje || data?.message || 'No se pudo eliminar el libro'
        });
      }
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No se pudo conectar con la API'
      });
    }
  };

  const logout = async () => {
    await cerrar_sesion();
    Swal.fire({
      icon: 'success',
      title: '¡Cerrando sesión!',
      text: 'Estás siendo redirigido',
      timer: 1200,
      showConfirmButton: false
    });
    navegacion('/login', { replace: true });
  };

  return (
    <div className="pagina-libros">
      <div className="container">
        <div className="barra-libros d-flex flex-wrap justify-content-between align-items-center">
          <div>
            <h3 className="titulo-libros"><FontAwesomeIcon icon={faBook} className="me-2" />Gestión de Libros</h3>
            <small className="subtitulo-libros">Usuario: <strong>{usuario?.nombre || usuario?.correo}</strong></small>
          </div>

          <div className="d-flex gap-2 mt-2 mt-md-0"><NavLink to="/" className="btn-secundario-libros"><FontAwesomeIcon icon={faArrowLeft} className="me-2" />Inicio</NavLink>
            <button onClick={logout} className="btn-salir-libros"><FontAwesomeIcon icon={faRightFromBracket} className="me-2" />Cerrar sesión
            </button>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="tarjeta-libros">
              <div className="encabezado-tarjeta-libros">
                <h5>{libroEditando ? 'Editar libro' : 'Registrar nuevo libro'}</h5>
              </div>
              <div className="cuerpo-tarjeta-libros">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="mb-3">
                    <label htmlFor="titulo">Título</label>
                    <input id="titulo" type="text" className="form-control campo-libros" {...register('titulo', { required: 'El título es obligatorio' })}/> {errors.titulo && (
                      <span className="mensaje-error-libros"><FontAwesomeIcon icon={faTriangleExclamation} className="me-1" /> {errors.titulo.message}</span>)}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="autor">Autor</label>
                    <input id="autor" type="text" className="form-control campo-libros" {...register('autor', { required: 'El autor es obligatorio' })}/>
                     {errors.autor && (<span className="mensaje-error-libros"><FontAwesomeIcon icon={faTriangleExclamation} className="me-1" />{errors.autor.message}</span> )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="genero">Género</label>
                    <input id="genero" type="text" className="form-control campo-libros" {...register('genero')} />
                    {errors.genero && (<span className="mensaje-error-libros"><FontAwesomeIcon icon={faTriangleExclamation} className="me-1" />
                        {errors.genero.message}</span>)}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="anio_publicacion">Año de publicación</label>
                    <input id="anio_publicacion" type="number" className="form-control campo-libros" {...register('anio_publicacion', {
                        min: { value: 1000, message: 'Ingresa un año válido' },
                        max: { value: 2100, message: 'Ingresa un año válido' }
                      })}
                    />
                    {errors.anio_publicacion && ( <span className="mensaje-error-libros"><FontAwesomeIcon icon={faTriangleExclamation} className="me-1" /> {errors.anio_publicacion.message} </span>)}
                  </div>

                  <div className="d-grid gap-2 mt-4">
                    <button type="submit" className="btn-naranja-libros"><FontAwesomeIcon icon={libroEditando ? faPenToSquare : faPlus} className="me-2" />{libroEditando ? 'Actualizar libro' : 'Guardar libro'}</button>

                    {libroEditando && (
                      <button type="button" onClick={cancelarEdicion} className="btn-secundario-libros"><FontAwesomeIcon icon={faXmark} className="me-2" />
                        Cancelar edición
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="tarjeta-libros">
              <div className="encabezado-tarjeta-libros d-flex justify-content-between align-items-center">
                <h5>Listado de libros</h5>
                <span className="badge-registros">{libros.length} registros</span>
              </div>
              <div className="cuerpo-tarjeta-libros table-responsive">
                {cargando ? (
                  <p className="estado-tabla-vacia">Cargando libros...</p>
                ) : libros.length === 0 ? (
                  <p className="estado-tabla-vacia">
                    No hay libros registrados todavía. Agrega el primero desde el formulario.
                  </p>
                ) : (
                  <table className="table table-striped table-hover align-middle tabla-libros">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Título</th>
                        <th>Autor</th>
                        <th>Género</th>
                        <th>Año</th>
                        <th className="text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {libros.map((libro, index) => (
                        <tr key={libro._id || libro.id || index}>
                          <td>{index + 1}</td>
                          <td>{libro.titulo}</td>
                          <td>{libro.autor}</td>
                          <td>{libro.genero || '—'}</td>
                          <td>{libro.anio_publicacion || '—'}</td>
                          <td className="text-center">
                            <button
                              onClick={() => prepararEdicion(libro)}
                              className="btn-accion-editar me-2"
                              title="Editar"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} />
                            </button>
                            <button
                              onClick={() => eliminarLibro(libro)}
                              className="btn-accion-eliminar"
                              title="Eliminar"
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="texto-inferior-libros">Irving Méndez</p>
      </div>
    </div>
  );
};

export default Libros;