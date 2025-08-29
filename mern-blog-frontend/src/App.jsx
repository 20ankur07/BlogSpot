import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import './App.css';
import api from './utils/api';

// Import Pages and Components
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import PostPage from './pages/PostPage';
import EditPostPage from './pages/EditPostPage';
import ProfilePage from './pages/ProfilePage';
import SavedPostsPage from './pages/SavedPostsPage';
import LandingPage from './pages/LandingPage';
import CreatePostPage from './pages/CreatePostPage';

// A new wrapper component to get the location
function AppContent() {
    const location = useLocation();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [savedPosts, setSavedPosts] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedUser = jwtDecode(token);
            setUser(decodedUser.user);
            setIsAuthenticated(true);
            fetchUserData();
        }
    }, []);

    const fetchUserData = async () => {
        try {
            const res = await api.get('/auth/user');
            setSavedPosts(res.data.savedPosts);
        } catch (err) {
            console.error("Could not fetch user data", err);
        }
    };

    const handleLogin = (token) => {
        localStorage.setItem('token', token);
        const decodedUser = jwtDecode(token);
        setUser(decodedUser.user);
        setIsAuthenticated(true);
        fetchUserData();
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
        setSavedPosts([]);
    };

    return (
        <div className="app-container">
            <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} location={location} />
            <main className="main-content">
                <Routes>
                    <Route 
                        path="/" 
                        element={isAuthenticated ? <Navigate to="/blog" /> : <LandingPage onLogin={handleLogin} />} 
                    />
                    <Route path="/blog" element={<HomePage isAuthenticated={isAuthenticated} currentUser={user} />} />
                    <Route path="/create-post" element={<CreatePostPage />} />
                    <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
                    <Route path="/signup" element={<SignupPage onSignup={handleLogin} />} />
                    <Route path="/post/:postId" element={<PostPage currentUser={user} savedPosts={savedPosts} onSaveToggle={fetchUserData} />} />
                    <Route path="/post/:postId/edit" element={<EditPostPage />} />
                    <Route path="/profile/:userId" element={<ProfilePage />} />
                    <Route path="/saved-posts" element={<SavedPostsPage />} />
                </Routes>
            </main>
        </div>
    );
}


function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

export default App;
