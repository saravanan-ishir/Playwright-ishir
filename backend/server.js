// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'supersecretkey'; // For demo only, use env var in production
const crypto = require('crypto');
const { GoogleGenerativeAI } = require('@google/generative-ai');
let etherealAccount = null;
let transporter = null;
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 4001;
const FEEDBACK_FILE = path.join(__dirname, 'feedback.json');
const USERS_FILE = path.join(__dirname, 'users.json');

// SQLite database setup
const DB_PATH = path.join(__dirname, 'appdata.db');
const db = new sqlite3.Database(DB_PATH);

let database_initialized = false;

db.serialize(() => {
  if (!database_initialized) {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      feedback TEXT NOT NULL,
      image TEXT NOT NULL,
      assignedTo TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      previewUrl TEXT,
      resolved INTEGER DEFAULT 0,
      comments TEXT DEFAULT '[]',
      hasNewCommentForTester INTEGER DEFAULT 0,
      aiAnalysis TEXT
    )`);
    
    // Add aiAnalysis column if it doesn't exist (for existing databases)
    db.run("ALTER TABLE feedback ADD COLUMN aiAnalysis TEXT", (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('Error adding aiAnalysis column:', err.message);
      }
    });
    database_initialized = true;

    // Migrate existing users from users.json to SQLite
    if (fs.existsSync(USERS_FILE)) {
      const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
      const stmt = db.prepare("INSERT OR IGNORE INTO users (email, password, role) VALUES (?, ?, ?)");
      for (const email in users) {
        stmt.run(email, users[email].password, users[email].role);
      }
      stmt.finalize();
      console.log('Migrated existing users from users.json to SQLite.');
      fs.unlinkSync(USERS_FILE); // Delete JSON file after migration
    }

    // Migrate existing feedback from feedback.json to SQLite
    if (fs.existsSync(FEEDBACK_FILE)) {
      const feedbackData = JSON.parse(fs.readFileSync(FEEDBACK_FILE, 'utf-8'));
      const stmt = db.prepare("INSERT OR IGNORE INTO feedback (id, email, feedback, image, assignedTo, timestamp, previewUrl, resolved, comments, hasNewCommentForTester) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
      for (const item of feedbackData) {
        stmt.run(item.id, item.email, item.feedback, item.image, item.assignedTo, item.timestamp, item.previewUrl || null, item.resolved ? 1 : 0, JSON.stringify(item.comments || []), item.hasNewCommentForTester ? 1 : 0);
      }
      stmt.finalize();
      console.log('Migrated existing feedback from feedback.json to SQLite.');
      fs.unlinkSync(FEEDBACK_FILE); // Delete JSON file after migration
    }
  }
});

app.use(cors({
  origin: '*', // Allow all origins for development
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' })); // Allow large images

// Helper: Save feedback to file - now using SQLite
function saveFeedback(feedback, callback) {
  const { email, feedback: text, image, assignedTo, timestamp, previewUrl, resolved, comments, hasNewCommentForTester, aiAnalysis } = feedback;
  db.run(
    "INSERT INTO feedback (email, feedback, image, assignedTo, timestamp, previewUrl, resolved, comments, hasNewCommentForTester, aiAnalysis) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [email, text, image, assignedTo, timestamp, previewUrl, resolved ? 1 : 0, JSON.stringify(comments || []), hasNewCommentForTester ? 1 : 0, aiAnalysis],
    function(err) {
      if (err) {
        console.error('Error saving feedback:', err.message);
        return callback(err);
      }
      callback(null, this.lastID);
    }
  );
}

// These functions will now interact with SQLite
// function saveUsers(users) {
//   fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
// }
// function getUsers() {
//   if (fs.existsSync(USERS_FILE)) {
//     return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
//   }
//   return {};
// }

// Email configuration - Choose one option:

// Option 1: Gmail SMTP (recommended for real emails)
// You'll need to set up an App Password in your Gmail account
// Set environment variable: export EMAIL_USER=your-email@gmail.com
// Set environment variable: export EMAIL_PASS=your-app-password

// Option 2: Ethereal (test emails only - for development)
// This captures emails but doesn't send them to real users

async function setupMailer() {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  
  if (emailUser && emailPass) {
    // Use Gmail SMTP for real emails
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass
      }
    });
    console.log('Gmail SMTP configured for real email notifications');
  } else {
    // Fallback to Ethereal for testing
    etherealAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: etherealAccount.smtp.host,
      port: etherealAccount.smtp.port,
      secure: etherealAccount.smtp.secure,
      auth: {
        user: etherealAccount.user,
        pass: etherealAccount.pass
      }
    });
    console.log('⚠️  Ethereal test email account created:', etherealAccount.user);
    console.log('⚠️  Emails will be captured but NOT sent to real users');
    console.log('⚠️  To enable real emails, set EMAIL_USER and EMAIL_PASS environment variables');
  }
}
setupMailer();

async function sendAssignmentEmail(to, feedback, from) {
  if (!transporter) return null;
  
  try {
    // Format AI analysis for email if available
    let aiAnalysisHtml = '';
    let aiAnalysisText = '';
    
    if (feedback.aiAnalysis) {
      const formattedAnalysis = formatAIAnalysisForEmail(feedback.aiAnalysis);
      aiAnalysisHtml = `
        <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff;">
          <h3 style="color: #007bff; margin-top: 0;">🤖 AI Analysis Report</h3>
          ${formattedAnalysis.html}
        </div>
      `;
      aiAnalysisText = `\n\nAI Analysis Report:\n${formattedAnalysis.text}`;
    }
    
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER || 'UI/UX Feedback <no-reply@example.com>',
      to,
      subject: 'New Feedback Assigned to You' + (feedback.aiAnalysis ? ' (with AI Analysis)' : ''),
      text: `You have been assigned new feedback by ${from}.\n\nComment: ${feedback.feedback}${aiAnalysisText}\n\nLogin to view details.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Feedback Assignment</h2>
          <p>You have been assigned new feedback by <b>${from}</b>.</p>
          
          <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="margin-top: 0; color: #333;">📝 Feedback Details</h3>
            <p><b>Comment:</b> ${feedback.feedback}</p>
            <p><small>Submitted: ${new Date(feedback.timestamp).toLocaleString()}</small></p>
          </div>
          
          ${aiAnalysisHtml}
          
          <div style="margin-top: 20px; padding: 15px; background: #e3f2fd; border-radius: 8px;">
            <p style="margin: 0;"><b>🔗 Action Required:</b> Please login to view the full details and respond to this feedback.</p>
          </div>
        </div>
      `
    });
    
    if (etherealAccount) {
      // This is a test email - log the preview URL
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`📧 Test email captured for ${to}. Preview: ${previewUrl}`);
      return previewUrl;
    } else {
      console.log(`📧 Real email sent to ${to}`);
      return info.messageId;
    }
  } catch (error) {
    console.error('❌ Failed to send assignment email:', error.message);
    return null;
  }
}

// Function to format AI analysis for email
function formatAIAnalysisForEmail(analysis) {
  if (!analysis) return { html: '', text: '' };
  
  // Split the analysis into sections
  const sections = analysis.split('##');
  let html = '';
  let text = '';
  
  sections.forEach(section => {
    if (!section.trim()) return;
    
    const lines = section.trim().split('\n');
    const title = lines[0].trim();
    const content = lines.slice(1).join('\n').trim();
    
    if (title.includes('🔴 HIGH PRIORITY')) {
      html += `
        <div style="margin: 10px 0; padding: 10px; background: #fef2f2; border-left: 4px solid #dc2626; border-radius: 4px;">
          <h4 style="color: #dc2626; margin: 0 0 8px 0;">🔴 HIGH PRIORITY ISSUES</h4>
          <div style="color: #374151;">${formatContentForEmail(content)}</div>
        </div>
      `;
      text += `\n🔴 HIGH PRIORITY ISSUES:\n${content}\n`;
    } else if (title.includes('🟡 MEDIUM PRIORITY')) {
      html += `
        <div style="margin: 10px 0; padding: 10px; background: #fffbeb; border-left: 4px solid #d97706; border-radius: 4px;">
          <h4 style="color: #d97706; margin: 0 0 8px 0;">🟡 MEDIUM PRIORITY ISSUES</h4>
          <div style="color: #374151;">${formatContentForEmail(content)}</div>
        </div>
      `;
      text += `\n🟡 MEDIUM PRIORITY ISSUES:\n${content}\n`;
    } else if (title.includes('🟢 LOW PRIORITY')) {
      html += `
        <div style="margin: 10px 0; padding: 10px; background: #f0fdf4; border-left: 4px solid #059669; border-radius: 4px;">
          <h4 style="color: #059669; margin: 0 0 8px 0;">🟢 LOW PRIORITY ISSUES</h4>
          <div style="color: #374151;">${formatContentForEmail(content)}</div>
        </div>
      `;
      text += `\n🟢 LOW PRIORITY ISSUES:\n${content}\n`;
    } else if (title.includes('📊 SUMMARY')) {
      html += `
        <div style="margin: 10px 0; padding: 10px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 4px;">
          <h4 style="color: #2563eb; margin: 0 0 8px 0;">📊 SUMMARY</h4>
          <div style="color: #374151;">${formatContentForEmail(content)}</div>
        </div>
      `;
      text += `\n📊 SUMMARY:\n${content}\n`;
    }
  });
  
  return { html, text };
}

// Function to format content for email
function formatContentForEmail(content) {
  if (!content) return '';
  
  return content
    .split('\n')
    .map(line => {
      line = line.trim();
      if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line) {
        return `<p style="margin: 4px 0;">${line}</p>`;
      }
      return '';
    })
    .filter(line => line)
    .join('')
    .replace(/<li>/g, '<ul style="margin: 8px 0; padding-left: 20px;"><li>')
    .replace(/<\/li>/g, '</li></ul>')
    .replace(/<\/ul><ul style="margin: 8px 0; padding-left: 20px;">/g, '')
    .replace(/<ul style="margin: 8px 0; padding-left: 20px;"><\/ul>/g, '');
}

// New email notification functions
async function sendResolutionEmail(to, feedback, resolvedBy) {
  if (!transporter) return null;
  
  try {
    const status = feedback.resolved ? 'resolved' : 'reopened';
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER || 'UI/UX Feedback <no-reply@example.com>',
      to,
      subject: `Feedback ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      text: `Your feedback has been ${status} by ${resolvedBy}.\n\nOriginal Comment: ${feedback.feedback}\n\nLogin to view details and any comments.`,
      html: `<p>Your feedback has been <b>${status}</b> by <b>${resolvedBy}</b>.</p><p><b>Original Comment:</b> ${feedback.feedback}</p><p>Login to view details and any comments.</p>`
    });
    
    if (etherealAccount) {
      // This is a test email - log the preview URL
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`📧 Test resolution email captured for ${to}. Preview: ${previewUrl}`);
      return previewUrl;
    } else {
      console.log(`📧 Real resolution email sent to ${to}`);
      return info.messageId;
    }
  } catch (error) {
    console.error('❌ Failed to send resolution email:', error.message);
    return null;
  }
}

async function sendCommentNotificationEmail(to, feedback, commentAuthor, commentText) {
  if (!transporter) return null;
  
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER || 'UI/UX Feedback <no-reply@example.com>',
      to,
      subject: 'New Comment on Your Feedback',
      text: `${commentAuthor} has added a comment to your feedback.\n\nComment: ${commentText}\n\nOriginal Feedback: ${feedback.feedback}\n\nLogin to view the full conversation.`,
      html: `<p><b>${commentAuthor}</b> has added a comment to your feedback.</p><p><b>Comment:</b> ${commentText}</p><p><b>Original Feedback:</b> ${feedback.feedback}</p><p>Login to view the full conversation.</p>`
    });
    
    if (etherealAccount) {
      // This is a test email - log the preview URL
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`📧 Test comment email captured for ${to}. Preview: ${previewUrl}`);
      return previewUrl;
    } else {
      console.log(`📧 Real comment email sent to ${to}`);
      return info.messageId;
    }
  } catch (error) {
    console.error('❌ Failed to send comment email:', error.message);
    return null;
  }
}

// Create user
app.post('/api/users', requireAuth, async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.run("INSERT INTO users (email, password, role) VALUES (?, ?, ?)", [email, hashedPassword, role], function(err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: 'User already exists.' });
        }
        console.error('Error creating user:', err.message);
        return res.status(500).json({ error: 'Internal server error.' });
      }
      res.status(201).json({ success: true, id: this.lastID });
    });
  } catch (error) {
    console.error('Error hashing password:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password.' });
  }
  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (err) {
      console.error('Error fetching user:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1h' } // Token expires in 1 hour
    );
    res.json({ success: true, email: user.email, role: user.role, token });
  });
});

// JWT auth middleware
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Authentication token missing.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Attach user payload to request
    next();
  } catch (err) {
    console.error('requireAuth: Token verification failed:', err.message);
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

// Update feedback POST to support threaded comments, hasNewCommentForTester, and AI analysis
app.post('/api/feedback', async (req, res) => {
  const { email, feedback, image, assignedTo, aiAnalysis } = req.body;
  if (!email || !feedback || !image || !assignedTo) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }
  const timestamp = new Date().toISOString();
  const newFeedback = {
    email,
    feedback,
    image,
    assignedTo,
    timestamp,
    resolved: false,
    comments: [],
    hasNewCommentForTester: false,
    aiAnalysis: aiAnalysis || null // Store AI analysis if provided
  };

  saveFeedback(newFeedback, async (err, id) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to save feedback.' });
    }
    
    // Send email notification to assigned developer with AI analysis
    try {
      await sendAssignmentEmail(assignedTo, newFeedback, email);
    } catch (emailError) {
      console.error('Failed to send assignment email:', emailError);
      // Don't fail the request if email fails
    }
    
    res.json({ success: true, id });
  });
});
// Filter feedback by assignedTo or return all for admin
app.get('/api/feedback', requireAuth, (req, res) => {
  const { assignedTo } = req.query;
  const userRole = req.user.role;
  const userEmail = req.user.email;
  
  let sql = "SELECT * FROM feedback";
  let params = [];
  
  // Filter based on user role and query parameters
  if (assignedTo) {
    // If assignedTo is specified in query, filter by it
    sql += " WHERE assignedTo = ?";
    params.push(assignedTo);
  } else if (userRole === 'developer') {
    // Developers only see feedback assigned to them
    sql += " WHERE assignedTo = ?";
    params.push(userEmail);
  } else if (userRole === 'tester') {
    // Testers only see feedback they submitted
    sql += " WHERE email = ?";
    params.push(userEmail);
  }
  // Admins see all feedback (no additional WHERE clause)
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error('Error fetching feedback:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    const feedbackWithParsedComments = rows.map(row => ({
      ...row,
      comments: JSON.parse(row.comments)
    }));
    res.json(feedbackWithParsedComments);
  });
});
// PATCH feedback (mark as resolved, add comment, handle notification flag)
app.patch('/api/feedback/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { resolved, comment, commentAuthor, hasNewCommentForTester } = req.body;

  db.get("SELECT * FROM feedback WHERE id = ?", [id], async (err, feedbackItem) => {
    if (err) {
      console.error('Error fetching feedback for patch:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    if (!feedbackItem) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }

    let updatedResolved = feedbackItem.resolved;
    if (typeof resolved === 'boolean') {
      updatedResolved = resolved ? 1 : 0;
    }

    let updatedComments = JSON.parse(feedbackItem.comments || '[]');
    if (comment && commentAuthor) {
      updatedComments.push({ author: commentAuthor, text: comment, timestamp: new Date().toISOString() });
    }

    let updatedHasNewCommentForTester = feedbackItem.hasNewCommentForTester;
    if (typeof hasNewCommentForTester === 'boolean') {
        updatedHasNewCommentForTester = hasNewCommentForTester ? 1 : 0;
    }
    
    const sql = `UPDATE feedback SET resolved = ?, comments = ?, hasNewCommentForTester = ? WHERE id = ?`;
    db.run(sql, [updatedResolved, JSON.stringify(updatedComments), updatedHasNewCommentForTester, id], async function(err) {
      if (err) {
        console.error('Error updating feedback:', err.message);
        return res.status(500).json({ error: 'Internal server error.' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Feedback not found or no changes.' });
      }

      // Send email notifications
      try {
        const updatedFeedback = {
          ...feedbackItem,
          resolved: updatedResolved === 1,
          comments: updatedComments,
          hasNewCommentForTester: updatedHasNewCommentForTester === 1
        };

        // Send resolution notification
        if (typeof resolved === 'boolean' && resolved !== feedbackItem.resolved) {
          const notificationRecipient = req.user.role === 'developer' ? feedbackItem.email : feedbackItem.assignedTo;
          await sendResolutionEmail(notificationRecipient, updatedFeedback, req.user.email);
        }

        // Send comment notification
        if (comment && commentAuthor) {
          const notificationRecipient = commentAuthor === 'developer' ? feedbackItem.email : feedbackItem.assignedTo;
          await sendCommentNotificationEmail(notificationRecipient, updatedFeedback, commentAuthor, comment);
        }
      } catch (emailError) {
        console.error('Failed to send email notifications:', emailError);
        // Don't fail the request if email fails
      }

      res.json({ success: true });
    });
  });
});
// Update GET endpoint to fetch a single feedback item by unique id
app.get('/api/feedback/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const feedbackId = parseInt(id, 10); // Ensure ID is an integer
  if (isNaN(feedbackId)) {
    return res.status(400).json({ error: 'Invalid feedback ID.' });
  }
  db.get("SELECT * FROM feedback WHERE id = ?", [feedbackId], (err, row) => {
    if (err) {
      console.error('Error fetching single feedback:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }
    const feedbackWithParsedComments = {
      ...row,
      comments: JSON.parse(row.comments)
    };
    res.json(feedbackWithParsedComments);
  });
});
// List users
app.get('/api/users', requireAuth, (req, res) => {
  const { role } = req.query; // Get role from query parameter
  let sql = "SELECT id, email, role FROM users";
  let params = [];

  if (role) {
    sql += " WHERE role = ?";
    params.push(role);
  }

  // Authorization check: Only admins can view all users or specific roles other than 'developer' for testers
  if (req.user.role !== 'admin') {
    // Testers and Developers can only fetch other developers (for assignment)
    if (role === 'developer' && req.user.role === 'tester') {
      // Allowed to proceed with `role=developer` filter
    } else if (role === 'developer' && req.user.role === 'developer') {
      // Developers can also fetch other developers
    }else if (req.user.role === 'developer' && !role) {
      // Developers can view all users for internal purposes
    }else if (req.user.role === 'tester' && !role) {
      // Testers cannot view all users without a specific role filter
      return res.status(403).json({ error: 'Forbidden: Testers can only query for specific roles.' });
    } else if (req.user.role === 'admin' && !role) {
      // Admins can see all users - no further filtering needed
    } else if (!role) { // If no role specified, non-admins should only see themselves
      sql += " WHERE email = ?";
      params.push(req.user.email);
    } else if (role && role !== 'developer') {
      // Non-admins cannot query for roles other than 'developer'
      return res.status(403).json({ error: 'Forbidden: You can only query for developers.' });
    }
  }
  console.log('Executing SQL for users:', sql, params);
  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error('Error fetching users:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    console.log('Users fetched:', rows); // Log the fetched users
    res.json(rows);
  });
});

// Delete user (admin only)
app.delete('/api/users/:email', requireAuth, (req, res) => {
  const { email } = req.params;
  // Ensure only admin or the user themselves can delete
  if (req.user.role !== 'admin' && req.user.email !== email) {
    return res.status(403).json({ error: 'Unauthorized to delete this user.' });
  }
  db.run("DELETE FROM users WHERE email = ?", [email], function(err) {
    if (err) {
      console.error('Error deleting user:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ success: true });
  });
});

// Update user (admin only)
app.patch('/api/users/:email', requireAuth, async (req, res) => {
  const { email } = req.params;
  const { newEmail, newRole, newPassword } = req.body;

  let updates = [];
  let params = [];

  if (newEmail) {
    updates.push("email = ?");
    params.push(newEmail);
  }
  if (newRole) {
    updates.push("role = ?");
    params.push(newRole);
  }
  if (newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    updates.push("password = ?");
    params.push(hashedPassword);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update.' });
  }

  params.push(email); // Original email for WHERE clause

  const sql = `UPDATE users SET ${updates.join(', ')} WHERE email = ?`;

  db.run(sql, params, function(err) {
    if (err) {
      console.error('Error updating user:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ success: true });
  });
});

// AI Analyze endpoint (requires Google Gemini API key in env)
app.post('/api/analyze', requireAuth, async (req, res) => {
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Image is required.' });
  }
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Changed from gemini-pro to gemini-1.5-flash
    const parts = [
      { text: `Analyze this image for UI/UX feedback and categorize issues by priority level.

Please provide your analysis in the following structured format:

## 🔴 HIGH PRIORITY ISSUES
- [List critical issues that severely impact functionality or user experience]

## 🟡 MEDIUM PRIORITY ISSUES  
- [List moderate issues that affect usability but aren't critical]

## 🟢 LOW PRIORITY ISSUES
- [List minor issues, suggestions, or improvements]

## 📊 SUMMARY
Brief overview of the overall UI/UX quality and key recommendations.

For each issue, consider:
- Impact on user experience
- Severity of the problem
- Ease of implementation
- Business impact

Focus on actionable, specific feedback that developers can implement.` },
      {
        inlineData: {
          mimeType: "image/png",
          data: image.split(',')[1]
        }
      }
    ];
    const result = await model.generateContent({ contents: [{ parts }] });
    const response = await result.response;
    const text = response.text();
    res.json({ analysis: text });
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze image with AI.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Feedback backend running on http://localhost:${PORT}`);
});