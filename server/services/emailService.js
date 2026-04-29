import transporter from '../config/emailConfig.js';

const sendwelcomeEmail = async (user) => {

    const firstName = user.firstName;
    const userEmail = user.email;
    const generatedUserName = user.email.split('@')[0];      
    const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: '"Welcome to our cleaning service!"',
    html: `
        <p>Hi ${firstName},</p>
        <p>Thank you for registering for our cleaning service.</p>
        <p>Your credentials for logging in are:</p>
        <p><strong>User (Email):</strong> ${userEmail}</p>
        <p><strong>UserName :</strong> ${generatedUserName}</p>
        <p>Please log in and consider changing your password to a more secure one.</p>
        <p>We hope to see you soon!</p>
    `
};
    await transporter.sendMail(mailOptions);
};

export default sendwelcomeEmail;