import Contexto from "../context/Contexto";
import { useContext } from "react";
import { Navigate } from "react-router-dom";

const RutasPublicas = ({ children }) => {
    const { logged, token } = useContext(Contexto);
    return (!logged || !token ? <>{children}</> : <Navigate to="/" replace />);
};

export default RutasPublicas;