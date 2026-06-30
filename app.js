require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const postsRouter = require('./routes/posts');
const authRouter = require('./routes/auth');
const { attachUser } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'inked-dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.use(attachUser);

app.use('/', authRouter);
app.use('/', postsRouter);

app.use((req, res) => {
  res.status(404).render('404', { message: 'Page not found.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Blog app running on port ${PORT}`);
});
