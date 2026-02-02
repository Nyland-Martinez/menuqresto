import { Link } from "react-router-dom";

const PNotFound = () => {
  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
      <div className="bg-white p-5 rounded shadow text-center" style={{ maxWidth: '500px' }}>
        <h1 className="display-4 text-danger mb-3">404</h1>
        <p className="text-secondary mb-4">
          Página no encontrada.
        </p>
        <Link to="/home" className="btn btn-primary px-4 py-2">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
};

export default PNotFound;