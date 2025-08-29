import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './LandingPage.css';

const API_BASE_URL = 'http://localhost:5000';

function LandingPage() {
    const [latestPosts, setLatestPosts] = useState([]);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const response = await api.get('/posts');
                setLatestPosts(response.data.slice(0, 3));
            } catch (err) {
                console.error("Failed to fetch latest posts", err);
            }
        };
        fetchPosts();
    }, []);

    return (
        <div className="landing-container">
            <div className="landing-grid">
                {/* Left Side: Intro Content */}
                <div className="intro-section">
                    <h1 className="landing-title">Welcome to BlogSpot.</h1>
                    <p className="landing-subtitle">
                        Unleash your creativity with the power of AI. Instantly generate compelling blog posts from a simple idea, edit with ease, and share your stories with the world.
                    </p>
                    {/* THE FIX: This button now links to the login page */}
                    <Link to="/login" className="button button-primary hero-button">
                        Let's Blog
                    </Link>
                </div>

                {/* Right Side: Post Showcase */}
                <div className="posts-showcase-section">
                    <h2 className="showcase-title">Latest Articles</h2>
                    <div className="showcase-posts-grid">
                        {latestPosts.map(post => (
                            <Link to={`/post/${post._id}`} key={post._id} className="showcase-post-card">
                                {post.coverImage && (
                                    <img src={`${API_BASE_URL}${post.coverImage}`} alt={post.title} />
                                )}
                                <div className="showcase-post-content">
                                    <span className="showcase-post-category">{post.category}</span>
                                    <h3>{post.title}</h3>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LandingPage;
