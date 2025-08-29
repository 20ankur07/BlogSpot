import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

function LoginPage({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await api.post('/auth/login', { email, password });
            onLogin(response.data.token);
            navigate('/blog');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to login.');
        }
    };

    return (
        <div className="auth-card">
            <h2>Login</h2>
            <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                {error && <p className="error-message">{error}</p>}
                <button type="submit" className="button button-primary button-full">Login</button>
            </form>

            <div className="test-credentials">
                <p><strong>For Testing:</strong></p>
                <p>Email: testuser@example.com</p>
                <p>Password: password123</p>
            </div>

            <p className="signup-prompt">
                New here? <Link to="/signup">Sign up to continue</Link>
            </p>
        </div>
    );
}

export default LoginPage;

