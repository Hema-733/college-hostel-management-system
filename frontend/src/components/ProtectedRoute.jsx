// frontend/src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  if (!token) {
    // No token = not logged in
    return <Navigate to="/login" />;
  }

  // Has token = show page
  return children;
}