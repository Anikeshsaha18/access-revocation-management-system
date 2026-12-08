import jwt from 'jsonwebtoken';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: parseInt(process.env.JWT_EXPIRY) / 1000 }
  );
};

export default generateToken;   