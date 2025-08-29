import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const API_BASE_URL = 'http://localhost:5000';

function EditPostPage() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('');
    const [tags, setTags] = useState('');
    const [file, setFile] = useState(null);
    const [originalPost, setOriginalPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { postId } = useParams();
    const navigate = useNavigate();

    // State for the AI Assistant
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiCategory, setAiCategory] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const response = await api.get(`/posts/${postId}`);
                setTitle(response.data.title);
                setContent(response.data.content);
                setCategory(response.data.category);
                setTags(response.data.tags.join(', '));
                setOriginalPost(response.data);
            } catch (err) {
                setError('Could not load post data.');
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [postId]);

    const handleGenerate = async () => {
        if (!aiPrompt || !aiCategory) {
            setError('Please provide both a topic and a category for the AI.');
            return;
        }
        setIsGenerating(true);
        setError('');
        try {
            const res = await api.post('/generate-post', { description: aiPrompt, category: aiCategory });
            setTitle(res.data.title);
            setContent(res.data.content);
            setCategory(aiCategory);
        } catch (err) {
            setError('Failed to generate post with AI.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        let updatedData = { title, content, category, tags: tagsArray };

        if (file) {
            const formData = new FormData();
            formData.append('image', file);
            try {
                const res = await api.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                updatedData.coverImage = res.data.filePath;
            } catch (err) {
                setError('Image upload failed.');
                return;
            }
        }

        try {
            await api.put(`/posts/${postId}`, updatedData);
            navigate(`/post/${postId}`);
        } catch (err) {
            setError('Failed to update post.');
        }
    };

    const hasChanged = !originalPost || title !== originalPost.title || content !== originalPost.content || category !== originalPost.category || tags !== originalPost.tags.join(', ') || file;

    if (loading) return <p>Loading post for editing...</p>;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="card">
            {/* AI Assistant Section */}
            <div className="ai-assistant-box">
                <h2>AI Assistant</h2>
                <p>Use our new AI feature to edit your posts.</p>
                <div className="form-group">
                    <label htmlFor="ai-category">Category</label>
                    <input
                        type="text"
                        id="ai-category"
                        value={aiCategory}
                        onChange={(e) => setAiCategory(e.target.value)}
                        placeholder="e.g., Technology"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="ai-prompt">Topic</label>
                    <input
                        type="text"
                        id="ai-prompt"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="e.g., the future of React"
                    />
                </div>
                <button onClick={handleGenerate} className="button button-secondary" disabled={isGenerating}>
                    {isGenerating ? 'Generating...' : 'Generate New Content'}
                </button>
            </div>

            <hr className="post-divider" />

            <h2>Edit Post</h2>
            <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                    <label htmlFor="title">Title</label>
                    <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                 <div className="form-group">
                    <label htmlFor="category">Category</label>
                    <input type="text" id="category" value={category} onChange={(e) => setCategory(e.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="tags">Tags (comma-separated)</label>
                    <input type="text" id="tags" value={tags} onChange={(e) => setTags(e.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="content">Content</label>
                    <textarea id="content" rows="10" value={content} onChange={(e) => setContent(e.target.value)}></textarea>
                </div>
                {originalPost && originalPost.coverImage && (
                    <div className="form-group">
                        <label>Current Cover Image</label>
                        <img src={`${API_BASE_URL}${originalPost.coverImage}`} alt="Current cover" className="edit-image-preview" />
                    </div>
                )}
                <div className="form-group">
                    <label htmlFor="file-input">Change Cover Image (Optional)</label>
                    <input type="file" id="file-input" onChange={(e) => setFile(e.target.files[0])} />
                </div>
                <div className="form-buttons">
                    <button type="submit" className="button button-primary button-full" disabled={!hasChanged}>
                        Update Post
                    </button>
                    <button type="button" onClick={() => navigate('/')} className="button button-secondary button-full">
                        Back to Homepage
                    </button>
                </div>
                 {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
}

export default EditPostPage;
