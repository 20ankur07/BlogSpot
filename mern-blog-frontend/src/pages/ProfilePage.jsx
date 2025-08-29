import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import PostList from '../components/PostList'; // We can reuse the PostList component!

function ProfilePage() {
    const [posts, setPosts] = useState([]);
    const [authorName, setAuthorName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { userId } = useParams(); // Get the user ID from the URL

    useEffect(() => {
        const fetchUserPosts = async () => {
            try {
                const response = await api.get(`/posts/user/${userId}`);
                setPosts(response.data);
                // Set the author name from the first post (they're all the same author)
                if (response.data.length > 0) {
                    setAuthorName(response.data[0].author.username);
                }
            } catch (err) {
                setError('Could not fetch posts for this user.');
            } finally {
                setLoading(false);
            }
        };

        fetchUserPosts();
    }, [userId]);

    if (loading) return <p>Loading profile...</p>;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="profile-page-container">
            <h1 className="profile-title">Posts by {authorName}</h1>
            <Link to="/" className="back-link">← Back to All Posts</Link>
            
            {/* We can reuse our PostList component to display the posts! */}
            {/* This is a simple way, but we'll make it better by passing the posts directly */}
            <div className="profile-post-list">
                {posts.length > 0 ? (
                    posts.map(post => (
                        <Link to={`/post/${post._id}`} key={post._id} className="post-card-link">
                            <div className="card post-card">
                                <h3>{post.title}</h3>
                                <p className="post-meta">Published on {new Date(post.createdAt).toLocaleDateString()}</p>
                            </div>
                        </Link>
                    ))
                ) : (
                    <p>This user has not published any posts yet.</p>
                )}
            </div>
        </div>
    );
}

export default ProfilePage;
