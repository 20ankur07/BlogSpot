import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const API_BASE_URL = 'http://localhost:5000';

function PostPage({ currentUser, savedPosts, onSaveToggle }) {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { postId } = useParams();
    const navigate = useNavigate();

    // Derived state to check if the current user has liked or saved this post
    const isLiked = post?.likes?.includes(currentUser?.id);
    const isSaved = savedPosts?.includes(postId);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const response = await api.get(`/posts/${postId}`);
                setPost(response.data);
            } catch (err) {
                setError('Post not found.');
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [postId]);

    const handleLike = async () => {
        if (!currentUser) return alert('Please log in to like a post.');
        try {
            const res = await api.put(`/posts/${postId}/like`);
            setPost({ ...post, likes: res.data }); // Update the likes array in the local state
        } catch (err) {
            console.error("Failed to like the post", err);
        }
    };

    const handleSave = async () => {
        if (!currentUser) return alert('Please log in to save a post.');
        try {
            await api.put(`/posts/${postId}/save`);
            onSaveToggle(); // Tell the App component to re-fetch the user's saved posts
        } catch (err) {
            console.error("Failed to save the post", err);
        }
    };

    if (loading) return <p>Loading post...</p>;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="post-page-container">
            <Link to="/" className="back-link">← Back to Posts</Link>
            {post && (
                <div className="card full-post-card">
                    <p className="post-category-full">{post.category}</p>
                    <h1>{post.title}</h1>
                    <p className="post-meta">
                        By <Link to={`/profile/${post.author._id}`} className="author-link">{post.author.username}</Link> on {new Date(post.createdAt).toLocaleDateString()}
                    </p>

                    {/* Interaction Bar */}
                    <div className="interaction-bar">
                        <div className="like-section">
                            <button onClick={handleLike} className={`button-like ${isLiked ? 'liked' : ''}`}>
                                ❤️ Like
                            </button>
                            <span>{post.likes.length} Likes</span>
                        </div>
                        <button onClick={handleSave} className={`button-save ${isSaved ? 'saved' : ''}`}>
                            {isSaved ? '✓ Saved' : 'Save for Later'}
                        </button>
                    </div>

                    {post.coverImage && (
                        <img 
                            src={`${API_BASE_URL}${post.coverImage}`} 
                            alt={post.title} 
                            className="full-post-cover-image"
                        />
                    )}
                    <div className="post-content" style={{ whiteSpace: 'pre-wrap' }}>
                        {post.content}
                    </div>
                    {post.tags && post.tags.length > 0 && (
                        <div className="tags-container">
                            {post.tags.map(tag => (
                                <span key={tag} className="tag">{tag}</span>
                            ))}
                        </div>
                    )}
                    <hr className="post-divider" />
                    <button onClick={() => navigate('/')} className="button button-secondary">
                        Back to Homepage
                    </button>
                </div>
            )}
        </div>
    );
}

export default PostPage;
