//services/welcomeService.js
import sendwelcomeEmail from './emailService.js'; 
import sendWelcomeSms from './smsService.js';

const sendWelcomeNotification = async (user) => {
       await Promise.all([
        sendwelcomeEmail(user), // Ensure password is passed if needed
        sendWelcomeSms(user)
    ]); 
};

export default sendWelcomeNotification;
