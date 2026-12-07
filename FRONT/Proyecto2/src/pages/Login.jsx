import { useForm } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import Contexto from "../context/Contexto";
import { useContext } from "react";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faUserLock } from "@fortawesome/free-solid-svg-icons";
import '../assets/CSS/Login.css';

const Login = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const { login } = useContext(Contexto);
    const navegacion = useNavigate();
    const API = import.meta.env.VITE_API_URL;

    const Validaciones = {
        password: {
            required: "La contraseña es necesaria",
            minLength: {
                value: 6,
                message: "La contraseña debe tener al menos 6 caracteres"
            }
        },
        correo: {
            required: "El correo electrónico es necesario",
        }
    };

    const onSubmit = (datos) => {
        fetch(`${API}login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                correo: datos.correo,
                password: datos.password
            })
        })
        .then(respuesta => respuesta.json())
        .then(respuestaJson => {
            if (respuestaJson.status) {
                login(respuestaJson);
                Swal.fire({
                    icon: "success",
                    title: "¡Acceso correcto!",
                    text: "Estás siendo redirigido",
                    timer: 1200,
                    showConfirmButton: false
                });
                navegacion("/", { replace: true });
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Error al iniciar sesión",
                    text: respuestaJson.mensaje || "Credenciales incorrectas"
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
        <div className="pagina-login">
            <form onSubmit={handleSubmit(onSubmit)} className="row justify-content-center">
                <div className="tarjeta-login">
                    <div className="encabezado-login">
                        <FontAwesomeIcon icon={faUserLock} className="icono-login" />
                        <h2>Bienvenido</h2>
                        <p>Ingresa tus datos para continuar</p>
                    </div>

                    <div className="mb-4">
                        {errors.correo && (
                            <span className="mensaje-error">
                                <FontAwesomeIcon icon={faTriangleExclamation} className="me-2" />
                                {errors.correo.message}
                            </span>
                        )}
                        <label htmlFor="correo">Usuario</label>
                        <input
                            id="correo"
                            {...register("correo", Validaciones.correo)}
                            type="email"
                            className="form-control campo-login"
                            placeholder="ejemplo@correo.com"
                        />
                    </div>

                    <div className="mb-4">
                        {errors.password && (
                            <span className="mensaje-error">
                                <FontAwesomeIcon icon={faTriangleExclamation} className="me-2" />
                                {errors.password.message}
                            </span>
                        )}
                        <label htmlFor="password">Contraseña</label>
                        <input
                            id="password"
                            {...register("password", Validaciones.password)}
                            type="password"
                            className="form-control campo-login"
                            placeholder="Ingresa tu contraseña"
                        />
                    </div>

                    <button type="submit" className="btn-login">Iniciar sesión</button>
                    <NavLink to="/registro" className="btn btn-primary mt-2 mb-2 w-100">Registrarse</NavLink>
                    <NavLink to="/" className="btn btn-outline-light btn-sm w-100">Volver al inicio</NavLink>
                    <p className="texto-login">Irving Méndez</p>
                </div>
            </form>
        </div>
    );
};

export default Login;