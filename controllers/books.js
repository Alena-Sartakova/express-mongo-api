const Book = require('../models/Books');
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  SERVER_ERROR: 500
};

// Получение всех книг
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().select('-__v');
    res.status(HTTP_STATUS.OK).json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (error) {
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};

// Получение книги по ID
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).select('-__v');
    
    if (!book) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Книга не найдена'
      });
    }
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: book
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

// Создание книги
exports.createBook = async (req, res) => {
  try {
    const { title, author, year } = req.body;

    // Валидация данных
    const errors = [];
    if (!title || title.length < 2) errors.push('Название должно содержать минимум 2 символа');
    if (!author || author.length < 2) errors.push('Автор должен содержать минимум 2 символа');
    if (!year || isNaN(year)) errors.push('Год должен быть числом');
    
    if (errors.length > 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        errors
      });
    }

    const newBook = await Book.create({ title, author, year });
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: newBook
    });
    
  } catch (error) {
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};

// Обновление книги
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-__v');

    if (!book) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Книга не найдена'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: book
    });
    
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Некорректный формат ID'
      });
    }
    if (error.name === 'ValidationError') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: error.message
      });
    }
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
};

// Удаление книги
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    
    if (!book) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Книга не найдена'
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
