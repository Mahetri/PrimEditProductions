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
// AUTOMATIC COUNTRY & CURRENCY
// ========================================

const CURRENCY_CACHE_TIME = 6 * 60 * 60 * 1000;

let exchangeRateCache = {
  rates: null,
  updatedAt: 0,
};

const countryCache = new Map();

function isPublicIp(ip) {
  if (!ip) return false;

  const cleanIp = ip.replace(/^::ffff:/, '');

  return (
    cleanIp !== '127.0.0.1' &&
    cleanIp !== '::1' &&
    !cleanIp.startsWith('192.168.') &&
    !cleanIp.startsWith('10.') &&
    !cleanIp.startsWith('172.')
  );
}

async function getVisitorCountry(ip) {
  if (!isPublicIp(ip)) {
    return {
      country: 'IN',
      currency: 'INR',
    };
  }

  const cached = countryCache.get(ip);

  if (
    cached &&
    Date.now() - cached.updatedAt < CURRENCY_CACHE_TIME
  ) {
    return cached.data;
  }

  try {
    const response = await fetch(
      `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
      { signal: AbortSignal.timeout(10000) }
    );

    const responseText = await response.text();

    console.log('IPAPI STATUS:', response.status);
    console.log('IPAPI RESPONSE:', responseText);

    if (!response.ok) {
      throw new Error(`IPAPI HTTP ${response.status}`);
    }

    const data = JSON.parse(responseText);

    if (data.error || !data.country_code || !data.currency) {
      throw new Error(
        data.reason || data.error || 'Invalid country information'
      );
    }

    const result = {
      country: data.country_code,
      currency: data.currency.toUpperCase(),
    };

    countryCache.set(ip, {
      data: result,
      updatedAt: Date.now(),
    });

    return result;

  } catch (error) {
    console.warn('COUNTRY DETECTION ERROR:', error);

    return {
      country: 'IN',
      currency: 'INR',
    };
  }
}

async function getLiveExchangeRates() {
  const cacheIsValid =
    exchangeRateCache.rates &&
    Date.now() - exchangeRateCache.updatedAt < CURRENCY_CACHE_TIME;

  if (cacheIsValid) {
    return exchangeRateCache.rates;
  }

  const response = await fetch(
    'https://open.er-api.com/v6/latest/INR',
    { signal: AbortSignal.timeout(8000) }
  );

  if (!response.ok) {
    throw new Error('Exchange rate service unavailable');
  }

  const data = await response.json();

  if (data.result !== 'success' || !data.rates) {
    throw new Error('Invalid exchange rate response');
  }

  exchangeRateCache = {
    rates: data.rates,
    updatedAt: Date.now(),
  };

  return data.rates;
}

app.get('/api/public/currency', async (req, res) => {
  try {
    const ip =
      req.headers['x-forwarded-for']
        ?.split(',')[0]
        ?.trim() || req.ip;

    console.log('Visitor IP:', ip);

    const visitor = await getVisitorCountry(ip);
    const rates = await getLiveExchangeRates();

    let currency = visitor.currency;

    if (!rates[currency]) {
      currency = 'USD';
    }

    res.json({
      success: true,
      country: visitor.country,
      currency,
      baseCurrency: 'INR',
      rate: rates[currency],
      rates,
      updatedAt: new Date(exchangeRateCache.updatedAt).toISOString(),
    });

  } catch (error) {
    console.error('CURRENCY API ERROR:', error);

    res.status(503).json({
      success: false,
      message: 'Currency information is temporarily unavailable.',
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
// ADMIN CUSTOM PLAN BOOKINGS
// ========================================

app.get(
  '/api/admin/custom-plans',
  authenticate,
  async (req, res) => {

    try {

      const [rows] = await pool.query(

        `SELECT *
         FROM bookings
         WHERE package_name = 'Custom Plan'
         AND calculator_details IS NOT NULL
         ORDER BY id DESC`

      );

      res.json({
        success: true,
        data: rows
      });

    } catch (error) {

      console.error(
        'CUSTOM PLAN FETCH ERROR:',
        error
      );

      res.status(500).json({
        success: false,
        message: 'Unable to fetch custom plans'
      });

    }

  }
);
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

// ========================================
// RENAME CATEGORY WITH LINKED ITEMS
// ========================================

app.put(
  '/api/admin/categories/:key/rename',
  authenticate,
  async (req, res) => {

    const tables = {
      project_categories: 'projects',
      thumbnail_categories: 'thumbnails'
    };

    const table = tables[req.params.key];

    const { format, oldName, newName } = req.body;

    if (
      !table ||
      !['short', 'long'].includes(format) ||
      typeof oldName !== 'string' ||
      typeof newName !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category details'
      });
    }

    const name = newName.trim();

    if (
      !oldName.trim() ||
      !name ||
      name.length > 100 ||
      name.toLowerCase() === 'all'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category name'
      });
    }

    let connection;

    try {
      connection = await pool.getConnection();

      await connection.beginTransaction();

      const [rows] = await connection.execute(
        `SELECT content
         FROM site_content
         WHERE section_key = ?
         FOR UPDATE`,
        [req.params.key]
      );

      if (!rows.length) {
        throw new Error('Category settings not found');
      }

      const content =
        typeof rows[0].content === 'string'
          ? JSON.parse(rows[0].content)
          : rows[0].content;

      const categories = content[format] || [];

      const [items] = await connection.execute(
        `SELECT DISTINCT niche
         FROM ${table}
         WHERE format = ?`,
        [format]
      );

      const existing = [
        ...categories,
        ...items.map(item => item.niche).filter(Boolean)
      ];

      const duplicate = existing.some(
        category =>
          category.toLowerCase() === name.toLowerCase() &&
          category.toLowerCase() !== oldName.toLowerCase()
      );

      if (duplicate) {
        await connection.rollback();

        return res.status(409).json({
          success: false,
          message: 'This category already exists'
        });
      }

      const found = existing.some(
        category =>
          category.toLowerCase() === oldName.toLowerCase()
      );

      if (!found) {
        await connection.rollback();

        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      const updatedCategories = categories.filter(
        category =>
          category.toLowerCase() !== oldName.toLowerCase()
      );

      updatedCategories.push(name);

      content[format] = [...new Set(updatedCategories)];

      const [updatedItems] = await connection.execute(
        `UPDATE ${table}
         SET niche = ?
         WHERE format = ?
         AND LOWER(niche) = LOWER(?)`,
        [name, format, oldName]
      );

      await connection.execute(
        `UPDATE site_content
         SET content = ?
         WHERE section_key = ?`,
        [JSON.stringify(content), req.params.key]
      );

      await connection.commit();

      return res.json({
        success: true,
        message: 'Category renamed successfully',
        data: content,
        updatedItems: updatedItems.affectedRows
      });

    } catch (error) {

      if (connection) {
        await connection.rollback();
      }

      console.error('CATEGORY RENAME ERROR:', error);

      return res.status(500).json({
        success: false,
        message: 'Unable to rename category'
      });

    } finally {

      if (connection) {
        connection.release();
      }

    }
  }
);

// ========================================
// SAFE DELETE CATEGORY
// ========================================

app.delete(
  '/api/admin/categories/:key',
  authenticate,
  async (req, res) => {

    const tables = {
      project_categories: 'projects',
      thumbnail_categories: 'thumbnails'
    };

    const table = tables[req.params.key];

    const { format, name } = req.body || {};

    if (
      !Object.hasOwn(tables, req.params.key) ||
      !['short', 'long'].includes(format) ||
      typeof name !== 'string' ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category details'
      });
    }

    let connection;

    try {
      connection = await pool.getConnection();

      await connection.beginTransaction();

      const [rows] = await connection.execute(
        `SELECT content
         FROM site_content
         WHERE section_key = ?
         FOR UPDATE`,
        [req.params.key]
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          success: false,
          message: 'Category settings not found'
        });
      }

      const [items] = await connection.execute(
        `SELECT COUNT(*) AS total
         FROM ${table}
         WHERE format = ?
         AND LOWER(niche) = LOWER(?)`,
        [format, name.trim()]
      );

      if (Number(items[0].total) > 0) {
        await connection.rollback();

        return res.status(409).json({
          success: false,
          message:
            'This category contains existing items. Move them before deleting.'
        });
      }

      const content =
        typeof rows[0].content === 'string'
          ? JSON.parse(rows[0].content)
          : rows[0].content;

      content[format] = (content[format] || []).filter(
        category =>
          category.toLowerCase() !==
          name.trim().toLowerCase()
      );

      await connection.execute(
        `UPDATE site_content
         SET content = ?
         WHERE section_key = ?`,
        [JSON.stringify(content), req.params.key]
      );

      await connection.commit();

      return res.json({
        success: true,
        message: 'Category deleted successfully',
        data: content
      });

    } catch (error) {

      if (connection) {
        await connection.rollback();
      }

      console.error('CATEGORY DELETE ERROR:', error);

      return res.status(500).json({
        success: false,
        message: 'Unable to delete category'
      });

    } finally {

      if (connection) {
        connection.release();
      }

    }
  }
);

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