import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { setStoredAuth } from '../utils/auth.js';
import './Auth.css';

export const JoinOrganizationPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    organizationName: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.joinOrganization(
        formData.email,
        formData.password,
        formData.organizationName
      );
      setStoredAuth(response.data.token, response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to join organization');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Join Organization</h1>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="organizationName">Organization Name</label>
            <input
              type="text"
              id="organizationName"
              name="organizationName"
              value={formData.organizationName}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="e.g., Tech Corp"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Joining...' : 'Join Organization'}
          </button>
        </form>

        <div className="auth-links">
          <p>
            Don't have an organization? <Link to="/register">Create one</Link>
          </p>
          <p>
            Have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default JoinOrganizationPage;
