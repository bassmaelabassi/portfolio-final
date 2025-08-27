const Contact = require('../models/Contact');
const transporter = require('../config/mail');

const submitContact = async (req, res) => {
    try {
        const { name, email, message, subject } = req.body;

        // Validate email format
        if (!email.endsWith('@gmail.com')) {
            return res.status(400).json({
                success: false,
                message: 'Only Gmail addresses are allowed'
            });
        }

        const contact = await Contact.create({
            name,
            email,
            message,
            subject: subject || 'No subject'
        });

        // Send confirmation email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: `Thank you for your message, ${name}!`,
            html: `
                <h2>Thank you for contacting me!</h2>
                <p>Dear ${name},</p>
                <p>I have received your message and will get back to you as soon as possible.</p>
                <p>Best regards,</p>
                <p>Bassma El Abassi</p>
            `
        });

        res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: contact
        });
    } catch (error) {
        console.error('Contact submission error:', error);
      
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: Object.values(error.errors).map(err => err.message)
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Duplicate entry'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error sending message',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = {
    submitContact
}; 