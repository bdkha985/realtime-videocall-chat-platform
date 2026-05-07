const bcrypt = require('bcrypt');
const User = require('../models/user.model');

const seedData = async () => {
  try {
    const saltRounds = 10;
    const commonPassword = await bcrypt.hash('123456', saltRounds);

    // 1. Seed Admin
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const adminPassword = await bcrypt.hash('admin', saltRounds);
      const adminUser = new User({
        username: 'admin',
        email: 'admin@chatapp.com',
        password: adminPassword,
        role: 'admin',
        isVerified: true,
        isActive: true,
        avatar: '',
        status: 'offline'
      });
      await adminUser.save();
      console.log('Đã tạo tài khoản admin: admin@chatapp.com / admin');
    }

    // 2. Seed Test Users
    const testUsers = [
      { username: 'test1', email: 'test1@gmail.com' },
      { username: 'test2', email: 'test2@gmail.com' },
      { username: 'test3', email: 'test3@gmail.com' },
      { username: 'test4', email: 'test4@gmail.com' },
    ];

    for (const u of testUsers) {
      const existingUser = await User.findOne({ username: u.username });
      if (!existingUser) {
        const newUser = new User({
          ...u,
          password: commonPassword,
          role: 'user',
          isVerified: true,
          isActive: true,
          status: 'offline'
        });
        await newUser.save();
        console.log(`Đã tạo user: ${u.username} / 123456`);
      }
    }

  } catch (error) {
    console.error('Lỗi khi seed data:', error.message);
  }
};

module.exports = seedData;
