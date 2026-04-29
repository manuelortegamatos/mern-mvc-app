//server/services/smsService.js
import {gateways,normalizeCarrier} from '../config/carrierGateways.js';
import detectCarrier from '../middleware/carrierMiddleware.js';
import transporter from '../config/emailConfig.js';

const sendWelcomeSms = async (user) => {

    if(!user.phone){
        throw new Error("Phone number is required to send SMS.");
    }
    // Note: If detectCarrier is asynchronous, it must be awaited.
    const { carrier, source } = await detectCarrier(user.phone);
    const normalized = normalizeCarrier(carrier);
    // Fallback to default gateway if carrier is not recognized
    const gateway = gateways[normalized] || gateways["tmobile"]; 

    // Remove all non-digit characters from the phone number
    const smsNumber = user.phone.replace(/\D/g, "");
    const smsAddress = `${smsNumber}${gateway}`;
    
    const welcomeMessage = `Hi ${user.firstName || 'Valued Customer'}, Welcome! We're excited to have you with us. Your account has been successfully created. Enjoy the experience! `;
    console.log(`sending to ${user.phone} via ${carrier} (${source}): ${smsAddress}`);

    await transporter.sendMail({
        from: transporter.options.auth.user,
        to: smsAddress,
        subject: "Registration Successful", // Subject is usually ignored for SMS gateways
        text: welcomeMessage, // Use the passed message
    });

    console.log("SMS sent successfully!");
};
export default sendWelcomeSms;
