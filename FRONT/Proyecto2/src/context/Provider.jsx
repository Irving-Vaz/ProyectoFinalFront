import Contexto from "./Contexto";
import { useReducer } from "react";
import MiReducer from "./MiReducer";
import type from "./type";

const inicio = () => {
    const sesionGuardada = localStorage.getItem("sesion");
    if (!sesionGuardada) {
        return {
            logged: false,
            usuario: null,
            token: null,
        };
    }

    try {
        const sesion = JSON.parse(sesionGuardada);
        return {
            logged: Boolean(sesion?.token && sesion?.usuario),
            usuario: sesion?.usuario ?? null,
            token: sesion?.token ?? null,
        };
    } catch {
        localStorage.removeItem("sesion");
        return {
            logged: false,
            usuario: null,
            token: null,
        };
    }
};

const Provider = ({ children }) => {
    const [logeado, dispatch] = useReducer(MiReducer, {}, inicio);
    const API = import.meta.env.VITE_API_URL;

    const login = (sesion) => {
        const datosSesion = {
            usuario: sesion.usuario,
            token: sesion.token,
        };
        localStorage.setItem("sesion", JSON.stringify(datosSesion));
        dispatch({
            type: type.login,
            payload: datosSesion,
        });
    };

    const cerrar_sesion = async () => {
        const tokenActual = logeado?.token;

        localStorage.removeItem("sesion");
        localStorage.removeItem("usuario");
        dispatch({
            type: type.logout,
            payload: null,
        });

        if (tokenActual) {
            try {
                await fetch(`${API}logout`, {
                    method: "POST",
                    headers: {
                        "Accept": "application/json",
                        "Authorization": `Bearer ${tokenActual}`,
                    },
                });
            } catch {
                
            }
        }
    };

    return (
        <Contexto.Provider value={{ ...logeado, login, cerrar_sesion }}>
            {children}
        </Contexto.Provider>
    );
};

export default Provider;