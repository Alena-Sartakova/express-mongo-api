const User = require('../models/Users');
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  SERVER_ERROR: 500
};

// Получение всех пользователей
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-__v');
    res.status(HTTP_STATUS.OK).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};

// Получение пользователя по ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user
    });
    
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Некорректный формат ID'
      });
    }
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};

// Создание пользователя
exports.createUser = async (req, res) => {
  try {
    const { name, surname, username } = req.body;

    // Явная проверка наличия всех обязательных полей
    if (!name || !surname || !username) {
      return res.status(400).json({
        success: false,
        errors: ['Все поля обязательны для заполнения']
      });
    }

    // Улучшенная валидация с сообщениями
    const errors = [];
    if (name.length < 2) errors.push('Имя должно содержать минимум 2 символа');
    if (surname.length < 2) errors.push('Фамилия должна содержать минимум 2 символа');
    if (username.length < 5) errors.push('Логин должен содержать минимум 5 символов');

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Проверка уникальности логина
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Логин уже занят'
      });
    }

    const newUser = await User.create({
      name: name.trim(),
      surname: surname.trim(),
      username: username.toLowerCase().trim() // Нормализация данных
    });

    res.status(201).json({
      success: true,
      data: {
        id: newUser._id,
        name: newUser.name,
        surname: newUser.surname,
        username: newUser.username
      }
    });
  } catch (error) {
    console.error(`${new Date().toISOString()} Error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Внутренняя ошибка сервера',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Обновление пользователя
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-__v');

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user
    });
    
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Некорректный формат ID'
      });
    }
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};

// Удаление пользователя
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {}
    });
    
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Некорректный формат ID'
      });
    }
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};
