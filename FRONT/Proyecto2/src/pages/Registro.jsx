import { useForm } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faUserPen } from "@fortawesome/free-solid-svg-icons";
import '../assets/CSS/Registro.css';

const Formulario = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const navegacion = useNavigate();
    const API = import.meta.env.VITE_API_URL;

    const Validaciones = {
        nombre: {
            required: "El campo de nombre es obligatorio",
            pattern: {
                value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                message: "El nombre solo permite letras y espacios"
            }
        },
        APaterno: {
            required: "El apellido paterno es requerido",
            pattern: {
                value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                message: "Solo se permiten letras y espacios"
            }
        },
        AMaterno: {
            required: "El apellido materno es requerido",
            pattern: {
                value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                message: "Solo se permiten letras y espacios"
            }
        },
        correo: {
            required: "El correo electrónico es necesario"
        },
        password: {
            required: "La contraseña es necesaria",
            minLength: {
                value: 8,
                message: "La contraseña debe tener al menos 8 caracteres"
            }
        },
        FNacimiento: {
            required: "La fecha de nacimiento es necesaria"
        }
    };

    const onSubmit = (datos) => {
        fetch(`${API}registro`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(datos)
        })
        .then(respuesta => respuesta.json())
        .then(respuestaJson => {
            if (respuestaJson.status) {
                Swal.fire({
                    icon: "success",
                    title: "¡Cuenta creada!",
                    text: respuestaJson.mensaje || "Ahora puedes iniciar sesión",
                    timer: 1500,
                    showConfirmButton: false
                });
                navegacion("/login", { replace: true });
            } else {
                Swal.fire({
                    icon: "error",
                    title: "No se pudo registrar",
                    text: respuestaJson.mensaje || "Verifica los datos"
                });
            }
        })
        .catch(() => {
            Swal.fire({
                icon: "error",
                title: "Error de conexión",
                text: "No se pudo conectar con el servidor"
            });
        });
    };

    return (
        <div className="pagina-formulario">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="tarjeta-formulario">
                    <div className="encabezado-formulario">
                        <FontAwesomeIcon icon={faUserPen} className="icono-registro" />
                        <h2>Crear cuenta</h2>
                    </div>

                    <div className="row">
                        <div className="col-md-12 mb-3">
                            <label htmlFor="nombre">Nombre</label>
                            <input id="nombre" {...register("nombre", Validaciones.nombre)} type="text" className="form-control campo-naranja" placeholder="Ingresa tu nombre" />
                            {errors.nombre && <span className="mensaje-error"><FontAwesomeIcon icon={faTriangleExclamation} className="me-2" /> {errors.nombre.message}</span>}
                        </div>

                        <div className="col-md-6 mb-3">
                            <label htmlFor="APaterno">Apellido paterno</label>
                            <input id="APaterno" {...register("APaterno", Validaciones.APaterno)} type="text" className="form-control campo-naranja" placeholder="Apellido paterno" />
                            {errors.APaterno && <span className="mensaje-error"><FontAwesomeIcon icon={faTriangleExclamation} className="me-2" /> {errors.APaterno.message}</span>}
                        </div>

                        <div className="col-md-6 mb-3">
                            <label htmlFor="AMaterno">Apellido materno</label>
                            <input id="AMaterno" {...register("AMaterno", Validaciones.AMaterno)} type="text" className="form-control campo-naranja" placeholder="Apellido materno" />
                            {errors.AMaterno && <span className="mensaje-error"><FontAwesomeIcon icon={faTriangleExclamation} className="me-2" /> {errors.AMaterno.message}</span>}
                        </div>

                        <div className="col-md-12 mb-3">
                            <label htmlFor="correo">Correo electrónico</label>
                            <input id="correo" {...register("correo", Validaciones.correo)} type="email" className="form-control campo-naranja" placeholder="ejemplo@correo.com" />
                            {errors.correo && <span className="mensaje-error"><FontAwesomeIcon icon={faTriangleExclamation} className="me-2" />{errors.correo.message}</span>}
                        </div>

                        <div className="col-md-12 mb-3">
                            <label htmlFor="password">Contraseña</label>
                            <input id="password" {...register("password", Validaciones.password)} type="password" className="form-control campo-naranja" placeholder="Mínimo 8 caracteres" />
                            {errors.password && <span className="mensaje-error"><FontAwesomeIcon icon={faTriangleExclamation} className="me-2" />{errors.password.message}</span>}
                        </div>

                        <div className="col-md-12 mb-3">
                            <label htmlFor="FNacimiento">Fecha de nacimiento</label>
                            <input id="FNacimiento" {...register("FNacimiento", Validaciones.FNacimiento)} type="date" className="form-control campo-naranja" />
                            {errors.FNacimiento && <span className="mensaje-error"><FontAwesomeIcon icon={faTriangleExclamation} className="me-2" /> {errors.FNacimiento.message}</span>}
                        </div>
                    </div>

                    <button type="submit" className="btn-enviar mb-2">Crear cuenta</button>
                    <NavLink to="/login" className="btn btn-outline-secondary mb-2 w-100">Ya tengo cuenta</NavLink>
                    <NavLink to="/" className="btn btn-outline-light btn-sm w-100">Volver al inicio</NavLink>

                    <p className="texto-inferior">Irving Mendez</p>
                </div>
            </form>
        </div>
    );
};

export default Formulario;