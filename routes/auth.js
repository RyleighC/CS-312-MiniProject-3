const express = require('express');
const userStore = require('../data/users');

const router = express.Router();

router.get('/signup', (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  res.render('signup', { error: null, formData: {} });
});

router.post('/signup', async (req, res) => {
  const { user_id, password, name } = req.body;

  if (!user_id?.trim() || !password || !name?.trim()) {
    return res.render('signup', {
      error: 'Please fill in all fields.',
      formData: { user_id, name },
    });
  }

  try {
    const existing = await userStore.findByUserId(user_id.trim());
    if (existing) {
      return res.render('signup', {
        error: 'That user ID is already taken. Please choose a different one.',
        formData: { user_id, name },
      });
    }

    await userStore.createUser({
      userId: user_id.trim(),
      password,
      name: name.trim(),
    });

    res.redirect('/signin');
  } catch (err) {
    console.error('Signup error:', err);
    res.render('signup', {
      error: 'Something went wrong. Please try again.',
      formData: { user_id, name },
    });
  }
});

router.get('/signin', (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  res.render('signin', { error: null, formData: {} });
});

router.post('/signin', async (req, res) => {
  const { user_id, password } = req.body;

  if (!user_id?.trim() || !password) {
    return res.render('signin', {
      error: 'Please enter your user ID and password.',
      formData: { user_id },
    });
  }

  try {
    const user = await userStore.authenticate(user_id.trim(), password);
    if (!user) {
      return res.render('signin', {
        error: 'Incorrect user ID or password. Please try again.',
        formData: { user_id },
      });
    }

    req.session.user = {
      userId: user.user_id,
      name: user.name,
    };

    res.redirect('/');
  } catch (err) {
    console.error('Signin error:', err);
    res.render('signin', {
      error: 'Something went wrong. Please try again.',
      formData: { user_id },
    });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
