import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Boton from '../components/Boton';
import Campo from '../components/Campo';
import BotonSocial from '../components/BotonSocial';
import { hayApi } from '../api';
import logo from '../assets/logo.png';

export default function Acceso({ modo }) {
  const reg = modo === 'registro';
  const { registrar, entrar, entrarSocial } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ usuario: '', correo: '', clave: '' });
  const [error, setError] = useState('');
  const cambia = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const ir = async (fn) => {
    setError('');
    try {
      await fn();
      nav('/bienvenida', { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="caja">
      <img src={logo} alt="" width="120" height="120" />
      <h1 className="tit">{reg ? <>Iniciemos tu nueva<br />Aventura</> : 'Bienvenido Viajero'}</h1>
      <form className="form" onSubmit={(e) => { e.preventDefault(); ir(() => (reg ? registrar(f) : entrar(f))); }}>
        <Campo etiqueta={reg ? 'Nombre de usuario' : 'Usuario'} placeholder="Nombre de usuario" value={f.usuario} onChange={cambia('usuario')} autoComplete="username" required />
        {reg && <Campo etiqueta="Correo" type="email" placeholder="Escribe tu correo" value={f.correo} onChange={cambia('correo')} autoComplete="email" required />}
        <Campo etiqueta="Contraseña" type="password" placeholder="Escribe tu contraseña" value={f.clave} onChange={cambia('clave')} autoComplete={reg ? 'new-password' : 'current-password'} required />
        {!reg && <a className="olvide" href="#/login" onClick={(e) => { e.preventDefault(); alert('Función próximamente.'); }}>Olvidé mi contraseña</a>}
        {error && <p className="error" role="alert">{error}</p>}
        <Boton tipo="submit">{reg ? 'Comencemos' : 'Entrar'}</Boton>
      </form>
      <div className="o"><span>o</span></div>
      <BotonSocial onClick={() => ir(() => entrarSocial('google'))}>{reg ? 'Regístrate con Google' : 'Iniciar sesión con Google'}</BotonSocial>
      {!hayApi && <small className="demo">Modo demostración: las cuentas se guardan solo en este dispositivo.</small>}
      <Link className="enlace" to={reg ? '/login' : '/registro'} replace>{reg ? 'Ya tengo cuenta' : 'Crear cuenta'}</Link>
    </section>
  );
}
