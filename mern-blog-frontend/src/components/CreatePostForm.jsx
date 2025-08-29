import React, { useState } from 'react';
import api from '../utils/api';

function CreatePostForm({ onPostCreated }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [file, setFile] = useState(null);
    const [category, setCategory] = useState(''); // New state for category
    const [tags, setTags] = useState(''); // New state for tags (as a string)
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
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
                const res = await api.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                coverImage = res.data.filePath;
            } catch (err) {
                setError('Image upload failed.');
                return;
            }
        }

        // Convert the comma-separated tags string into an array
        const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);

        try {
            await api.post('/posts', { title, content, coverImage, category, tags: tagsArray });
            
            setTitle('');
            setContent('');
            setFile(null);
            setCategory('');
            setTags('');
            document.getElementById('file-input').value = '';
            setMessage('Post created successfully!');
            onPostCreated();

            setTimeout(() => setMessage(''), 3000);

        } catch (err) {
            setError('Failed to create post.');
        }
    };

    return (
        <div className="card">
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
                    <textarea id="content" rows="5" value={content} onChange={(e) => setContent(e.target.value)}></textarea>
                </div>
                <button type="submit" className="button button-primary button-full">Create Post</button>
                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
}

export default CreatePostForm;
