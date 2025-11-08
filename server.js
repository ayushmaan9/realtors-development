
// backend/server.js
// Rayvaanah Realtors API Server
// ---
// SECURE, MODULAR, AND PROFESSIONAL
// ---

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const helmet = require('helmet'); // Security: Sets HTTP headers
const { rateLimit } = require('express-rate-limit'); // Security: Prevents spam
const { body, validationResult } = require('express-validator'); // Security: Validates data
require('dotenv').config(); // Loads secret keys from .env file

// --- Initialization ---
const app = express();
const PORT = process.env.PORT || 3000;

// --- Security Middleware ---
app.use(helmet()); // 1. Apply security headers
app.use(cors({ origin: 'https://rayvaanahrealtors.com' })); // 2. Allow *only* your domain
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 3. Rate Limiter
const apiLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 100, // Limit each IP to 100 requests per 15 mins
	message: 'Too many requests from this IP, please try again after 15 minutes',
	standardHeaders: true,
	legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// --- Email Transporter ---
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.secureserver.net', // GoDaddy default
    port: process.env.SMTP_PORT || 465,
    secure: true, 
    auth: {
        user: process.env.EMAIL_USER, // Your info@rayvaanahrealtors.com
        pass: process.env.EMAIL_PASSWORD // Your email password
    }
});

// --- Database Connection ---
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected Successfully.'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Lead Database Structure
const LeadSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    interestType: String, // 'real_estate_lucknow' or 'construction_bihar'
    message: String,
    source: String,
    page: String,
    utm_source: String,
    referenceNumber: String,
    createdAt: { type: Date, default: Date.now }
});
const Lead = mongoose.model('Lead', LeadSchema);

// --- API Endpoints ---
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// --- LEAD SUBMISSION ENDPOINT ---
app.post(
    '/api/submit-lead',
    
    // 1. Server-Side Validation
    [ 
        body('email').isEmail().normalizeEmail().withMessage('Invalid email format'),
        body('phone').notEmpty().trim().escape().withMessage('Phone is required'),
        body('firstName').notEmpty().trim().escape().withMessage('First name is required'),
        body('interestType').notEmpty().trim().escape().withMessage('Interest type is required'),
    ],
    
    async (req, res) => {
        
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid data provided.'
            });
        }

        try {
            const leadData = req.body;
            const referenceNumber = generateReferenceNumber('RR');
            
            // 2. Save to Database
            const lead = new Lead({ ...leadData, referenceNumber });
            await lead.save();
            
            // 3. Send Admin Email
            await sendAdminNotification(leadData, referenceNumber);
            
            // 4. Send User Confirmation Email
            await sendUserConfirmation(leadData, referenceNumber);
            
            console.log(`✅ New Lead Saved: ${referenceNumber} | ${leadData.email} | ${leadData.interestType}`);
            
            // 5. Send Success Response
            res.status(200).json({
                success: true,
                referenceNumber,
                message: 'Lead submitted successfully'
            });
            
        } catch (error) {
            console.error('Lead submission error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error. Please try again.'
            });
        }
    }
);

// --- Helper Functions ---
function generateReferenceNumber(prefix = 'RR') {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}-${year}${month}${day}-${random}`;
}

// Admin Notification Email
async function sendAdminNotification(leadData, referenceNumber) {
    
    let subjectLine = `New Lead: ${referenceNumber}`;
    let division = "General";
    
    if (leadData.interestType === 'real_estate_lucknow') {
        subjectLine = `🔔 New Lucknow Real Estate Lead - ${referenceNumber}`;
        division = "Real Estate (Lucknow)";
    } else if (leadData.interestType === 'construction_bihar') {
        subjectLine = `🚧 New Bihar Construction Lead - ${referenceNumber}`;
        division = "Construction (Bihar)";
    }

    const emailBody = `
        <div style="font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6;">
            <h2 style="color: #0A4D3C;">New Lead Notification</h2>
            <p>You have received a new lead from your website.</p>
            <hr style="border:0; border-top: 1px solid #eee;">
            <p><strong>Reference #:</strong> ${referenceNumber}</p>
            <p><strong>Division:</strong> <strong style="color: #DDB95C;">${division}</strong></p>
            <p><strong>Name:</strong> ${leadData.firstName || ''} ${leadData.lastName || ''}</p>
            <p><strong>Email:</strong> <a href="mailto:${leadData.email}">${leadData.email}</a></p>
            <p><strong>Phone:</strong> <a href="tel:${leadData.phone}">${leadData.phone}</a></p>
            <p><strong>Message:</strong></p>
            <p style="background: #f8f9fa; border: 1px solid #dee2e6; padding: 15px; border-radius: 8px;">
                ${leadData.message || '<em>No message provided.</em>'}
            </p>
            <hr style="border:0; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #adb5bd;">
                <strong>Source:</strong> ${leadData.source || 'Unknown'}<br>
                <strong>Page:</strong> ${leadData.page || 'Unknown'}
            </p>
        </div>
    `;
    
    const mailOptions = {
        from: `"Rayvaanah Leads" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL, // Your info@... email
        subject: subjectLine,
        html: emailBody
    };
    
    await transporter.sendMail(mailOptions);
}

// User Confirmation Email
async function sendUserConfirmation(leadData, referenceNumber) {
    const emailBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #0A4D3C; padding: 20px;">
                <h1 style="margin: 0; color: #DDB95C; font-family: 'Bodoni Moda', serif;">Rayvaanah Realtors</h1>
            </div>
            <div style="padding: 30px; line-height: 1.6;">
                <p>Dear ${leadData.firstName || 'Valued Client'},</p>
                <p>Thank you for your inquiry. We have received your request (Ref: ${referenceNumber}) and our team will get back to you within 24 hours.</p>
                <p>Best regards,<br>
                <strong>The Rayvaanah Realtors Team</strong><br>
                <a href="https://rayvaanahrealtors.com" style="color: #0A4D3C;">rayvaanahrealtors.com</a>
                </p>
            </div>
            <div style="background: #f8f9fa; color: #777; padding: 20px; text-align: center; font-size: 12px; border-top: 1px solid #eee;">
                <p style="margin: 5px 0;"><strong>Lucknow Office:</strong> Shalimar Gallant Mahanagar M-1202, Lucknow, UP 226006</p>
                <p style="margin: 5px 0;"><strong>Bihar Office:</strong> +91 8235238238</p>
            </div>
        </div>
    `;
    
    const mailOptions = {
        from: `"Rayvaanah Realtors" <${process.env.EMAIL_USER}>`,
        to: leadData.email,
        subject: `Thank You for Your Inquiry - Ref: ${referenceNumber}`,
        html: emailBody
    };
    
    await transporter.sendMail(mailOptions);
}

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`🚀 Rayvaanah API Server running on port ${PORT}`);
    console.log(`📧 Email configured: ${process.env.EMAIL_USER ? 'Yes' : 'No'}`);
});