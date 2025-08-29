import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PostList from '../components/PostList';
// CreatePostForm is no longer needed here
import api from '../utils/api';

function HomePage({ isAuthenticated, currentUser }) {
    const [refreshKey, setRefreshKey] = useState(0);
    
    const [searchInput, setSearchInput] = useState('');
    const [categoryInput, setCategoryInput] = useState('');

    const [activeSearchTerm, setActiveSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('');

    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const getCategories = async () => {
            try {
                const response = await api.get('/posts');
                const uniqueCategories = [...new Set(response.data.map(post => post.category))].filter(cat => cat);
                setCategories(uniqueCategories);
            } catch (err) {
                console.error("Could not fetch categories", err);
            }
        };
        getCategories();
    }, [refreshKey]);

    const handleSearch = (e) => {
        e.preventDefault();
        setActiveSearchTerm(searchInput);
        setActiveCategory(categoryInput);
    };

    const handleClear = () => {
        setSearchInput('');
        setCategoryInput('');
        setActiveSearchTerm('');
        setActiveCategory('');
    };

    return (
        <div className="home-layout">
            <div className="posts-column">
                <form className="filters-container card" onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Search posts..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="search-input"
                    />
                    <select
                        value={categoryInput}
                        onChange={(e) => setCategoryInput(e.target.value)}
                        className="category-select"
                    >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    <button type="submit" className="button button-primary">Search</button>
                    <button type="button" onClick={handleClear} className="button button-secondary">Clear</button>
                </form>

                <PostList 
                    key={`${refreshKey}-${activeSearchTerm}-${activeCategory}`}
                    currentUser={currentUser} 
                    searchTerm={activeSearchTerm}
                    selectedCategory={activeCategory}
                />
            </div>
            <div className="sidebar-column">
                {/* The CreatePostForm has been removed from here */}
                {!isAuthenticated && (
                    <div className="card">
                        <h2>Join the Conversation</h2>
                        <p>Please <Link to="/login" className="inline-link">login</Link> or <Link to="/signup" className="inline-link">sign up</Link> to create a post.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default HomePage;
