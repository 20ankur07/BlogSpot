import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const API_BASE_URL = 'http://localhost:5000';

function SavedPostsPage() {
    const [savedPosts, setSavedPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSavedPosts = async () => {
            try {
                const response = await api.get('/users/saved-posts');
                setSavedPosts(response.data);
            } catch (err) {
                setError('Could not fetch saved posts.');
            } finally {
                setLoading(false);
            }
        };

        fetchSavedPosts();
    }, []);

    if (loading) return <p>Loading saved posts...</p>;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="saved-posts-container">
            <h1>Your Saved Posts</h1>
            <div className="post-list">
                {savedPosts.length > 0 ? (
                    savedPosts.map(post => (
                        <Link to={`/post/${post._id}`} key={post._id} className="post-card-link">
                            <div className="card post-card">
                                {post.coverImage && (
                                    <img src={`${API_BASE_URL}${post.coverImage}`} alt={post.title} className="post-cover-image" />
                                )}
                                <h3>{post.title}</h3>
                                <p className="post-meta">by {post.author.username}</p>
                            </div>
                        </Link>
                    ))
                ) : (
                    <p>You haven't saved any posts yet.</p>
                )}
            </div>
        </div>
    );
}

export default SavedPostsPage;
