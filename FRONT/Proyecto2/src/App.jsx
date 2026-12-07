import {HashRouter,BrowserRouter, Routes, Route} from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Error from './pages/Error';
import Usuario from './pages/Usuario';
import Personaje from './pages/Personaje';
import RutasPrivadas from './routes/RutasPrivadas';
import RutasPublicas from './routes/RutasPublicas';
import Libros from './pages/Libros';


const App = () => {
  return (
    <HashRouter>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<RutasPublicas><Login/></RutasPublicas>} />
        <Route path='/registro' element={<RutasPublicas><Registro/></RutasPublicas>} />
        <Route path='*' element={<Error/>} />
        <Route path='/usuario/:nombre' element={<RutasPrivadas><Usuario/></RutasPrivadas>} />
        <Route path='/libros' element={<RutasPrivadas><Libros/></RutasPrivadas>} />
        <Route path='/personaje/:id' element={<Personaje/>} />
       </Routes>
    </BrowserRouter>
    </HashRouter>
  )
}

export default App;





