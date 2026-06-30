const express = require('express');
const blogStore = require('../data/blogs');
const { requireAuth, requireOwnership } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const posts = await blogStore.getAllBlogs();
    res.render('index', {
      posts,
      error: null,
      formData: {},
    });
  } catch (err) {
    console.error('Failed to load posts:', err);
    res.status(500).render('index', {
      posts: [],
      error: 'Unable to load posts. Check your database connection.',
      formData: {},
    });
  }
});

router.post('/posts', requireAuth, async (req, res) => {
  const { title, content } = req.body;
  const user = req.session.user;

  if (!title?.trim() || !content?.trim()) {
    const posts = await blogStore.getAllBlogs();
    return res.render('index', {
      posts,
      error: 'Please fill in the title and content.',
      formData: { title, content },
    });
  }

  try {
    await blogStore.createBlog({
      creatorName: user.name,
      creatorUserId: user.userId,
      title,
      body: content,
    });
    res.redirect('/');
  } catch (err) {
    console.error('Failed to create post:', err);
    const posts = await blogStore.getAllBlogs();
    res.render('index', {
      posts,
      error: 'Unable to save your post. Please try again.',
      formData: { title, content },
    });
  }
});

router.get('/posts/:id/edit', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const post = await blogStore.getBlogById(id);

    if (!post) {
      return res.status(404).render('404', { message: 'Post not found.' });
    }

    if (!requireOwnership(post, req.session.user)) {
      return res.status(403).render('404', {
        message: 'You can only edit posts you created.',
      });
    }

    res.render('edit', { post, error: null });
  } catch (err) {
    console.error('Failed to load edit form:', err);
    res.status(500).render('404', { message: 'Unable to load this post.' });
  }
});

router.post('/posts/:id', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { title, content } = req.body;

  try {
    const post = await blogStore.getBlogById(id);

    if (!post) {
      return res.status(404).render('404', { message: 'Post not found.' });
    }

    if (!requireOwnership(post, req.session.user)) {
      return res.status(403).render('404', {
        message: 'You can only edit posts you created.',
      });
    }

    if (!title?.trim() || !content?.trim()) {
      return res.render('edit', {
        post: { ...post, title, content },
        error: 'Please fill in all fields.',
      });
    }

    await blogStore.updateBlog(id, { title, body: content });
    res.redirect('/');
  } catch (err) {
    console.error('Failed to update post:', err);
    res.status(500).render('404', { message: 'Unable to update this post.' });
  }
});

router.post('/posts/:id/delete', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const post = await blogStore.getBlogById(id);

    if (!post) {
      return res.status(404).render('404', { message: 'Post not found.' });
    }

    if (!requireOwnership(post, req.session.user)) {
      return res.status(403).render('404', {
        message: 'You can only delete posts you created.',
      });
    }

    await blogStore.deleteBlog(id);
    res.redirect('/');
  } catch (err) {
    console.error('Failed to delete post:', err);
    res.status(500).render('404', { message: 'Unable to delete this post.' });
  }
});

module.exports = router;
