import Contexto from "../context/Contexto";
import { useContext } from "react";
import { Navigate } from "react-router-dom";

const RutasPrivadas = ({ children }) => {
    const { logged, token } = useContext(Contexto);
    return (logged && token ? <>{children}</> : <Navigate to="/login" replace />);
};

export default RutasPrivadas;