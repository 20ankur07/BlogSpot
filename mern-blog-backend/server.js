// server.js

// 1. IMPORT DEPENDENCIES
require('dotenv').config(); // Load environment variables
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fetch = require('node-fetch');


// 2. INITIALIZE EXPRESS APP
const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'your_jwt_secret_key';
const API_KEY = process.env.GEMINI_API_KEY; // Use the key from .env

// 3. MIDDLEWARE
app.use(cors({ origin: 'http://localhost:5174' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// 4. MULTER CONFIGURATION
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage: storage });


// 5. CONNECT TO MONGODB
mongoose.connect('process.env.MONGO_URI')
.then(() => {
    console.log("MongoDB Atlas connected successfully.");
})
.catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
});

// 6. DEFINE MODELS
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }]
});
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, await bcrypt.genSalt(10));
    next();
});
const User = mongoose.model('User', userSchema);

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverImage: { type: String, required: false },
  category: { type: String, trim: true }, 
  tags: [{ type: String, trim: true }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

postSchema.index({ title: 'text', content: 'text' });
const Post = mongoose.model('Post', postSchema);
Post.createIndexes().then(() => {
    console.log("Post indexes created successfully.");
}).catch(err => {
    console.error("Error creating post indexes:", err);
});


// 7. AUTHENTICATION MIDDLEWARE
const authMiddleware = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};


// 8. DEFINE API ROUTES
app.post('/api/upload', authMiddleware, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ msg: 'No file uploaded.' });
    res.json({ filePath: `/uploads/${req.file.filename}` });
});

app.post('/api/auth/signup', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });
        user = new User({ username, email, password });
        await user.save();
        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: 3600 }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: 3600 }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

app.get('/api/auth/user', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.get('/api/posts', async (req, res) => {
    try {
        const { search, category } = req.query;
        let query = {};
        if (search) {
            query.$text = { $search: search };
        }
        if (category) {
            query.category = category;
        }
        const posts = await Post.find(query).populate('author', ['username']).sort({ createdAt: -1 });
        res.json(posts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.get('/api/posts/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('author', ['username']);
        if (!post) return res.status(404).json({ msg: 'Post not found' });
        res.json(post);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Post not found' });
        res.status(500).send('Server Error');
    }
});

app.get('/api/posts/user/:userId', async (req, res) => {
    try {
        const posts = await Post.find({ author: req.params.userId }).populate('author', ['username']).sort({ createdAt: -1 });
        if (!posts) {
            return res.status(404).json({ msg: 'Posts not found' });
        }
        res.json(posts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.post('/api/posts', authMiddleware, async (req, res) => {
  const { title, content, coverImage, category, tags } = req.body;
  try {
    const newPost = new Post({ title, content, coverImage, category, tags, author: req.user.id });
    const post = await newPost.save();
    res.json(post);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

app.put('/api/posts/:id', authMiddleware, async (req, res) => {
    const { title, content, coverImage, category, tags } = req.body;
    try {
        let post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ msg: 'Post not found' });
        if (post.author.toString() !== req.user.id) return res.status(401).json({ msg: 'User not authorized' });
        post.title = title;
        post.content = content;
        post.category = category;
        post.tags = tags;
        if (coverImage) post.coverImage = coverImage;
        await post.save();
        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.delete('/api/posts/:id', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ msg: 'Post not found' });
        if (post.author.toString() !== req.user.id) return res.status(401).json({ msg: 'User not authorized' });
        await post.deleteOne();
        res.json({ msg: 'Post removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Post not found' });
        res.status(500).send('Server Error');
    }
});

app.put('/api/posts/:postId/like', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ msg: 'Post not found' });
        if (post.likes.includes(req.user.id)) {
            post.likes = post.likes.filter(userId => userId.toString() !== req.user.id);
        } else {
            post.likes.push(req.user.id);
        }
        await post.save();
        res.json(post.likes);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.put('/api/posts/:postId/save', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ msg: 'Post not found' });
        if (user.savedPosts.includes(req.params.postId)) {
            user.savedPosts = user.savedPosts.filter(postId => postId.toString() !== req.params.postId);
        } else {
            user.savedPosts.push(req.params.postId);
        }
        await user.save();
        res.json(user.savedPosts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.get('/api/users/saved-posts', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate({
            path: 'savedPosts',
            populate: {
                path: 'author',
                select: 'username'
            }
        });
        if (!user) return res.status(404).json({ msg: 'User not found' });
        res.json(user.savedPosts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- AI POST GENERATION ROUTE ---
app.post('/api/generate-post', authMiddleware, async (req, res) => {
    const { description, category } = req.body;
    if (!description) {
        return res.status(400).json({ msg: 'Description is required.' });
    }

    if (!API_KEY) {
        return res.status(500).json({ msg: 'AI API key is not configured.' });
    }

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
    
    const prompt = `
        You are an expert blog post writer.
        Your task is to generate a blog post based on the provided topic and category.
        The category is crucial for context. For example, if the category is "car" and the topic is "911", you should write about the Porsche 911, not the emergency number.
        
        Category: "${category || 'General'}"
        Topic: "${description}"

        Please generate a creative and engaging title, and well-written, informative content for the blog post.
        Return the response as a single, clean JSON object with two keys: "title" and "content". Do not include any other text or markdown formatting like \`\`\`json.
    `;

    try {
        const apiResponse = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!apiResponse.ok) {
            console.error('Gemini API Error Response:', await apiResponse.text());
            throw new Error(`API request failed with status ${apiResponse.status}`);
        }

        const data = await apiResponse.json();
        
        if (!data.candidates || !data.candidates[0].content.parts[0].text) {
             throw new Error('Invalid response structure from AI API.');
        }

        const text = data.candidates[0].content.parts[0].text;
        
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const generatedPost = JSON.parse(cleanedText);

        res.json(generatedPost);

    } catch (error) {
        console.error('Error generating blog post:', error);
        res.status(500).json({ msg: 'Failed to generate blog post.' });
    }
});


// 9. START THE SERVER
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});
