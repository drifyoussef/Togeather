const mongoose = require('mongoose');
const User = require('../models/User');

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

// L'URI de connexion ne doit jamais être écrite en dur : elle contient un mot de passe.
function requireUri() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }
  return process.env.MONGODB_URI;
}

mongoose.connect(requireUri(), { useNewUrlParser: true, useUnifiedTopology: true });

const updateUserFields = async () => {
  try {
    const users = await User.find();
    for (const user of users) {
      // Met à jour les champs des utilisateurs
      if (!user.previews) {
        user.previews = [];
      }
      if (!user.messages) {
        user.messages = [];
      }
      if (user.isEmailConfirmed === undefined) user.isEmailConfirmed = false;

      await user.save();
    }
    console.log('Users updated successfully');
    mongoose.connection.close();
  } catch (err) {
    console.error('Error updating users:', err);
    mongoose.connection.close();
  }
};

// Appelle la fonction pour mettre à jour les champs des utilisateurs
updateUserFields();