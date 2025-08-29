import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const API_BASE_URL = 'http://localhost:5000';

function PostList({ currentUser, searchTerm, selectedCategory }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteMessage, setDeleteMessage] = useState('');

  useEffect(() => {
    fetchPosts();
  }, [searchTerm, selectedCategory]); // Re-fetch posts when search or category changes

  const fetchPosts = async () => {
    setLoading(true);
    try {
        // Pass search and category as query parameters
      const response = await api.get('/posts', { 
          params: { search: searchTerm, category: selectedCategory } 
      });
      setPosts(response.data);
    } catch (err) {
      setError('Failed to fetch posts.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, postId) => {
      e.preventDefault(); 
      e.stopPropagation();
      if (window.confirm('Are you sure you want to delete this post?')) {
          try {
              await api.delete(`/posts/${postId}`);
              setDeleteMessage('Post deleted successfully!');
              fetchPosts(); 
              setTimeout(() => setDeleteMessage(''), 3000);
          } catch (err) {
              setDeleteMessage('Failed to delete the post.');
              setTimeout(() => setDeleteMessage(''), 3000);
          }
      }
  };

  const handleLike = async (e, postId) => {
      e.preventDefault();
      e.stopPropagation();
      if (!currentUser) return alert('Please log in to like a post.');
      try {
          await api.put(`/posts/${postId}/like`);
          fetchPosts();
      } catch (err) {
          console.error("Failed to like the post", err);
      }
  };

  if (loading) return <p>Loading posts...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="post-list">
       <h2>Latest Posts</h2>
       {deleteMessage && <p className="success-message">{deleteMessage}</p>}
      {posts.length > 0 ? (
        posts.map(post => {
          const isLiked = post.likes.includes(currentUser?.id);
          return (
            <Link to={`/post/${post._id}`} key={post._id} className="post-card-link">
              <div className="card post-card">
                {post.coverImage && (
                  <img src={`${API_BASE_URL}${post.coverImage}`} alt={post.title} className="post-cover-image"/>
                )}
                <div className="post-header">
                  <h3>{post.title}</h3>
                  {currentUser && currentUser.id === post.author._id && (
                      <div className="post-actions">
                          <Link to={`/post/${post._id}/edit`} className="button-edit">Edit</Link>
                          <button onClick={(e) => handleDelete(e, post._id)} className="button-delete">Delete</button>
                      </div>
                  )}
                </div>
                <p className="post-category">{post.category}</p>
                <p className="post-meta">
                  by <Link to={`/profile/${post.author._id}`} className="author-link">{post.author.username}</Link> on {new Date(post.createdAt).toLocaleDateString()}
                </p>
                <p>{post.content.substring(0, 150)}...</p>
                <div className="post-card-footer">
                    <button onClick={(e) => handleLike(e, post._id)} className={`button-like ${isLiked ? 'liked' : ''}`}>
                        ❤️ Like
                    </button>
                    <span>{post.likes.length} Likes</span>
                </div>
              </div>
            </Link>
          )
        })
      ) : (
        <p>No posts found. Try adjusting your search or filters.</p>
      )}
    </div>
  );
}

export default PostList;
