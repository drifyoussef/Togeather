// filepath: /c:/Users/youss/Desktop/Togeather/back/scripts/createAdminUser.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

// L'URI de connexion ne doit jamais être écrite en dur : elle contient un mot de passe.
function requireUri() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }
  return process.env.MONGODB_URI;
}

// Connect to MongoDB
mongoose.connect(requireUri());

const createAdminUser = async () => {
  try {
    const email = 'togeathercontact@gmail.com';
    const password = process.env.PASSWORD_ADMIN;
    const hashedPassword = await bcrypt.hash(password, 10);

    const adminUser = new Admin({
      email: email,
      password: hashedPassword,
      isAdmin: true,
    });

    await adminUser.save();
    console.log('Admin user created successfully');
    mongoose.connection.close();
  } catch (error) {
    console.error('Error creating admin user:', error);
    mongoose.connection.close();
  }
};

createAdminUser();