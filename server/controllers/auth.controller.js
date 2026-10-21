const { signupUser, loginUser, getUserById } = require('../services/authStore');

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters long.' });
    }

    const data = await signupUser({ name, email, password });
    return res.status(201).json({ success: true, ...data });
  } catch (error) {
    console.error('Signup error:', error.message);
    return res.status(400).json({ error: error.message || 'Signup failed.' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const data = await loginUser({ email, password });
    return res.json({ success: true, ...data });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(400).json({ error: error.message || 'Login failed.' });
  }
};

const getMe = async (req, res) => {
  try {
    return res.json({ success: true, user: req.user });
  } catch (error) {
    console.error('Get me error:', error.message);
    return res.status(500).json({ error: 'Failed to fetch user info.' });
  }
};

module.exports = {
  signup,
  login,
  getMe
};
