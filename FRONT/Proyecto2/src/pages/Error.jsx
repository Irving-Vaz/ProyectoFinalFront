import React from 'react';
import { NavLink } from 'react-router-dom';
import '../assets/CSS/Error.css';

const Error = () => {
  return (
    <div className='Error'>
        <h1>Eror 404</h1>
        <NavLink to="/" className="btn_regresar">Regresar al Home</NavLink>
    </div>
  )
}

export default Error
