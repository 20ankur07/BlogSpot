import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

function CreatePostPage() {
    const navigate = useNavigate();
    
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [file, setFile] = useState(null);
    const [category, setCategory] = useState('');
    const [tags, setTags] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // State for the AI Assistant
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiCategory, setAiCategory] = useState(''); // New state for AI category
    const [isGenerating, setIsGenerating] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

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
            // Automatically fill the main category field
            setCategory(aiCategory); 
        } catch (err) {
            setError('Failed to generate post with AI.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!title || !content || !category) {
            setError('Title, content, and category are required.');
            return;
        }

        let coverImage = '';
        if (file) {
            const formData = new FormData();
            formData.append('image', file);
            try {
                const res = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                coverImage = res.data.filePath;
            } catch (err) {
                setError('Image upload failed.');
                return;
            }
        }
        
        const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);

        try {
            await api.post('/posts', { title, content, coverImage, category, tags: tagsArray });
            navigate('/blog');
        } catch (err) {
            setError('Failed to create post.');
        }
    };

    return (
        <div className="create-post-container">
            <div className="card">
                <div className="ai-assistant-box">
                    <h2>AI Assistant</h2>
                    <p>Don't know what to write? Give the AI a topic and category!</p>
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
                            placeholder="e.g., the benefits of remote work"
                        />
                    </div>
                    <button onClick={handleGenerate} className="button button-secondary" disabled={isGenerating}>
                        {isGenerating ? 'Generating...' : 'Generate Post'}
                    </button>
                </div>

                <hr className="post-divider" />

                <h2>Create a New Post</h2>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="title">Title</label>
                        <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="category">Category</label>
                        <input type="text" id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., Technology" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="tags">Tags (comma-separated)</label>
                        <input type="text" id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., react, nodejs, webdev" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="file-input">Cover Image</label>
                        <input type="file" id="file-input" onChange={handleFileChange} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="content">Content</label>
                        <textarea id="content" rows="10" value={content} onChange={(e) => setContent(e.target.value)}></textarea>
                    </div>
                    <button type="submit" className="button button-primary button-full">Create Post</button>
                    {message && <p className="success-message">{message}</p>}
                    {error && <p className="error-message">{error}</p>}
                </form>
            </div>
        </div>
    );
}

export default CreatePostPage;
