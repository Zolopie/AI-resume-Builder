const express = require('express');
const router = express.Router();
const multer = require('multer');

const { analyzeResume } = require('../controllers/analyzeController');

// store file temporarily
const upload = multer({ dest: 'uploads/' });

router.post('/', upload.single('resume'), analyzeResume);

module.exports = router;