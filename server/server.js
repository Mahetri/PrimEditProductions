import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ========================================
// UPLOADS
// ========================================

const uploadDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use('/uploads', express.static(uploadDir));

// ========================================
// DATABASE
// ========================================

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'prime_productions',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ========================================
// RESOURCES
// ========================================

const resources = {
  projects: {
    table: 'projects',
    fields: [
      'niche', 'format', 'title', 'description', 'icon',
      'media_url', 'media_type', 'thumbnail_url',
      'external_url', 'sort_order', 'is_published'
    ]
  },

  thumbnails: {
    table: 'thumbnails',
    fields: [
      'niche', 'format', 'before_text', 'after_text',
      'before_image', 'after_image', 'image_url',
      'sort_order', 'is_published'
    ]
  },

  services: {
    table: 'services',
    fields: [
      'title', 'icon', 'description', 'tags', 'points',
      'turnaround', 'sort_order', 'is_published'
    ],
    jsonFields: ['tags', 'points']
  },

  pricing: {
    table: 'pricing_plans',
    fields: [
      'name', 'description', 'features', 'button_text',
      'plan_style', 'price_inr', 'price_usd',
      'sort_order', 'is_published'
    ],
    jsonFields: ['features']
  },

  milestones: {
    table: 'milestones',
    fields: [
      'title', 'description', 'sort_order', 'is_published'
    ]
  },

  testimonials: {
    table: 'testimonials',
    fields: [
      'client_name', 'client_role', 'message',
      'rating', 'image_url', 'sort_order', 'is_published'
    ]
  }
};

// ========================================
// AUTHENTICATION
// ========================================

function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Please login first'
    });
  }

  try {
    const token = header.split(' ')[1];

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing');
    }

    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired login'
    });
  }
}

// ========================================
// HEALTH CHECK
// ========================================

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      success: true,
      message: 'Prime Productions API is running',
      database: 'connected'
    });

  } catch (error) {
    console.error('HEALTH ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Database connection failed'
    });
  }
});

// ========================================
// ADMIN LOGIN
// ========================================

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const [rows] = await pool.execute(
      'SELECT * FROM admins WHERE email = ? LIMIT 1',
      [email.trim().toLowerCase()]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const admin = rows[0];

    const validPassword = await bcrypt.compare(
      password,
      admin.password
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing in server/.env');
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: admin.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error('LOGIN ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// ========================================
// CURRENT ADMIN
// ========================================

app.get('/api/auth/me', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role FROM admins WHERE id = ? LIMIT 1',
      [req.admin.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    res.json({
      success: true,
      admin: rows[0]
    });

  } catch (error) {
    console.error('ADMIN PROFILE ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to load admin profile'
    });
  }
});

// ========================================
// PUBLIC CONTENT
// ========================================

app.get('/api/public/:resource', async (req, res) => {
  try {
    const config = resources[req.params.resource];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const [rows] = await pool.query(
      `SELECT * FROM ${config.table}
       WHERE is_published = 1
       ORDER BY sort_order ASC, id DESC`
    );

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error('PUBLIC CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch content'
    });
  }
});

// ========================================
// ADMIN GET CONTENT
// ========================================

app.get('/api/admin/:resource', authenticate, async (req, res, next) => {
  // Let the dedicated bookings endpoint handle this URL.
  if (req.params.resource === 'bookings') {
    return next();
  }

  try {
    const config = resources[req.params.resource];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const [rows] = await pool.query(
      `SELECT * FROM ${config.table}
       ORDER BY sort_order ASC, id DESC`
    );

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error('ADMIN GET CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch content'
    });
  }
});

// ========================================
// ADMIN CREATE CONTENT
// ========================================

app.post('/api/admin/:resource', authenticate, async (req, res, next) => {
  if (req.params.resource === 'upload') {
    return next();
  }

  try {
    const config = resources[req.params.resource];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const fields = config.fields.filter(
      field => req.body[field] !== undefined
    );

    if (!fields.length) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields supplied'
      });
    }

    const values = fields.map(field => {
      const value = req.body[field];

      return config.jsonFields?.includes(field)
        ? JSON.stringify(value)
        : value;
    });

    const placeholders = fields.map(() => '?').join(', ');

    const [result] = await pool.execute(
      `INSERT INTO ${config.table}
       (${fields.join(', ')})
       VALUES (${placeholders})`,
      values
    );

    res.status(201).json({
      success: true,
      message: 'Content created',
      id: result.insertId
    });

  } catch (error) {
    console.error('CREATE CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to create content'
    });
  }
});

// ========================================
// ADMIN UPDATE CONTENT
// ========================================

app.put('/api/admin/:resource/:id', authenticate, async (req, res) => {
  try {
    const config = resources[req.params.resource];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const fields = config.fields.filter(
      field => req.body[field] !== undefined
    );

    if (!fields.length) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields supplied'
      });
    }

    const values = fields.map(field => {
      const value = req.body[field];

      return config.jsonFields?.includes(field)
        ? JSON.stringify(value)
        : value;
    });

    const setClause = fields
      .map(field => `${field} = ?`)
      .join(', ');

    const [result] = await pool.execute(
      `UPDATE ${config.table}
       SET ${setClause}
       WHERE id = ?`,
      [...values, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      message: 'Content updated'
    });

  } catch (error) {
    console.error('UPDATE CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update content'
    });
  }
});

// ========================================
// ADMIN DELETE CONTENT
// ========================================

app.delete('/api/admin/:resource/:id', authenticate, async (req, res, next) => {
  if (req.params.resource === 'bookings') {
    return next();
  }

  try {
    const config = resources[req.params.resource];

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const [result] = await pool.execute(
      `DELETE FROM ${config.table} WHERE id = ?`,
      [req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      message: 'Content deleted'
    });

  } catch (error) {
    console.error('DELETE CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to delete content'
    });
  }
});

// ========================================
// SITE CONTENT
// ========================================

app.get('/api/public/site-content/:key', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT content FROM site_content
       WHERE section_key = ? LIMIT 1`,
      [req.params.key]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Site content not found'
      });
    }

    res.json({
      success: true,
      data: rows[0].content
    });

  } catch (error) {
    console.error('PUBLIC SITE CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch site content'
    });
  }
});

app.get('/api/admin/site-content/:key', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT section_key, content
       FROM site_content
       WHERE section_key = ? LIMIT 1`,
      [req.params.key]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Site content not found'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });

  } catch (error) {
    console.error('ADMIN SITE CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch site content'
    });
  }
});

app.put('/api/admin/site-content/:key', authenticate, async (req, res) => {
  try {
    const { content } = req.body;

    if (content === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Content is required'
      });
    }

    await pool.execute(
      `INSERT INTO site_content (section_key, content)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE content = VALUES(content)`,
      [req.params.key, JSON.stringify(content)]
    );

    res.json({
      success: true,
      message: 'Site content saved successfully'
    });

  } catch (error) {
    console.error('SAVE SITE CONTENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to save site content'
    });
  }
});

// ========================================
// FILE UPLOAD
// ========================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const uniqueName =
      Date.now() + '-' +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, uniqueName);
  }
});

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime'
];

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(
        'Only JPG, PNG, WEBP, GIF, MP4 and WEBM files are allowed'
      ));
    }
  }
});

app.post(
  '/api/admin/upload',
  authenticate,
  upload.single('file'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a file'
      });
    }

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      mimetype: req.file.mimetype
    });
  }
);

// ========================================
// ADMIN BOOKINGS
// ========================================

app.get('/api/admin/bookings', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM bookings ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error('GET BOOKINGS ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch bookings'
    });
  }
});

app.patch(
  '/api/admin/bookings/:id/status',
  authenticate,
  async (req, res) => {
    try {
      const allowedStatuses = [
        'new',
        'contacted',
        'in_progress',
        'completed',
        'cancelled'
      ];

      const { status } = req.body;

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid booking status'
        });
      }

      const [result] = await pool.execute(
        'UPDATE bookings SET status = ? WHERE id = ?',
        [status, req.params.id]
      );

      if (!result.affectedRows) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      res.json({
        success: true,
        message: 'Booking status updated'
      });

    } catch (error) {
      console.error('UPDATE BOOKING STATUS ERROR:', error);

      res.status(500).json({
        success: false,
        message: 'Unable to update booking'
      });
    }
  }
);

app.delete('/api/admin/bookings/:id', authenticate, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM bookings WHERE id = ?',
      [req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      message: 'Booking deleted'
    });

  } catch (error) {
    console.error('DELETE BOOKING ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to delete booking'
    });
  }
});

// ========================================
// PUBLIC BOOKING FORM
// ========================================


app.post('/api/bookings', async (req, res) => {
  try {
    const {
      name,
      contact,
      email,
      countryCode,
      service,
      date,
      time,
      note,
      packageName,
      package_name,
      packagePrice,
      package_price,
      format,
      quantity,
      calculatorDetails,
      calculator_details
    } = req.body;

    const cleanName = String(name || '').trim();
    const cleanContact = String(contact || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanService = String(service || '').trim();

    if (!cleanName || !cleanService) {
      return res.status(400).json({
        success: false,
        message: 'Name and service are required.'
      });
    }

    if (!cleanContact && !cleanEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a contact number or email.'
      });
    }

    // Validate email separately
    if (
      cleanEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    // Validate and format phone number
    let savedContact = '';

    if (cleanContact) {
      const dialCode = String(countryCode || '+91').trim();

      const phoneInput = cleanContact.startsWith('+')
        ? cleanContact
        : `${dialCode}${cleanContact.replace(/\D/g, '')}`;

      const phoneNumber = parsePhoneNumberFromString(phoneInput);

      if (!phoneNumber || !phoneNumber.isValid()) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid contact number.'
        });
      }

      savedContact = phoneNumber.number;
    }

    const savedEmail = cleanEmail
      ? cleanEmail.toLowerCase()
      : null;

    const selectedPackageName =
      packageName ?? package_name ?? null;

    const selectedPackagePrice =
      packagePrice ?? package_price ?? null;

    const selectedCalculatorDetails =
      calculatorDetails ?? calculator_details ?? null;

    const parsedPrice =
      selectedPackagePrice === '' ||
      selectedPackagePrice === null ||
      selectedPackagePrice === undefined
        ? null
        : Number(selectedPackagePrice);

    const parsedQuantity =
      quantity === '' ||
      quantity === undefined ||
      quantity === null
        ? null
        : Number(quantity);

    if (
      parsedPrice !== null &&
      (!Number.isFinite(parsedPrice) || parsedPrice < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid package price.'
      });
    }

    if (
      parsedQuantity !== null &&
      (!Number.isInteger(parsedQuantity) || parsedQuantity < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quantity.'
      });
    }

    const allowedFormats = [
      'short',
      'long',
      'short-form',
      'long-form'
    ];

    if (
      format &&
      !allowedFormats.includes(String(format).toLowerCase())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid video format.'
      });
    }

    const calculatorJson =
      selectedCalculatorDetails == null
        ? null
        : JSON.stringify(selectedCalculatorDetails);

    const [result] = await pool.execute(
      `INSERT INTO bookings
      (
        name,
        contact,
        email,
        service,
        package_name,
        package_price,
        format,
        quantity,
        calculator_details,
        booking_date,
        booking_time,
        note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanName,
        savedContact,
        savedEmail,
        cleanService,
        selectedPackageName,
        parsedPrice,
        format ? String(format).toLowerCase() : null,
        parsedQuantity,
        calculatorJson,
        date || null,
        time || null,
        note || null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Booking request saved successfully.',
      id: result.insertId
    });

  } catch (error) {
    console.error('BOOKING SUBMISSION ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to save booking. Please try again.'
    });
  }
});


// ========================================
// ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {
  console.error('SERVER ERROR:', error);

  res.status(400).json({
    success: false,
    message: error.message || 'Request failed'
  });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Prime Productions API running at http://localhost:${PORT}`
  );
});