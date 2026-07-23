const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext) || file.mimetype === 'application/pdf' || file.mimetype.includes('word') || file.mimetype === 'text/plain') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, DOCX and TXT files are allowed'), false);
  }
};

const maxSize = (process.env.MAX_FILE_SIZE_MB || 5) * 1024 * 1024;

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: maxSize }
});

module.exports = upload;
