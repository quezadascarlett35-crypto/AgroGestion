import { useState } from "react";
import "./Login.css";

export default function Login({ onLoginSuccess }) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarClave, setMostrarClave] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setAviso("");

    if (!usuario.trim() || !password.trim()) {
      setError("Completa el usuario o correo y la contraseña.");
      return;
    }

    setError("");
    setAviso(
      "Vista de prototipo: la autenticación con hash en el backend aún está pendiente."
    );

    if (typeof onLoginSuccess === "function") {
      onLoginSuccess({ usuario: usuario.trim(), rol: "Administrador" });
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-badge">AG</div>
          <div>
            <h1>AgroGestión</h1>
            <p>Constanza, La Vega</p>
          </div>
        </div>

        <span className="login-status">Prototipo · Auth backend pendiente</span>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <label htmlFor="usuario">Correo o usuario *</label>
          <input
            id="usuario"
            type="text"
            placeholder="ej. admin@agro gestion.do"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
          />

          <label htmlFor="password">Contraseña *</label>
          <div className="password-wrap">
            <input
              id="password"
              type={mostrarClave ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setMostrarClave((prev) => !prev)}
            >
              {mostrarClave ? "Ocultar" : "Ver"}
            </button>
          </div>

          {error && <div className="login-alert error">{error}</div>}
          {aviso && <div className="login-alert info">{aviso}</div>}

          <button type="submit" className="login-submit">
            Iniciar sesión
          </button>
        </form>
      </div>
    </div>
  );
}