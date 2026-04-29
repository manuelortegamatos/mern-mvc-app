import privateAxios from './privateAxios.js';

// Create an Axios instance for authenticated requests
export const sendSMS = async (smsData) => {
    try {   
        const response = await privateAxios.post(`/api/sms/send`, smsData);
        return response.data;
    } catch (error) {
        console.error('Error sending SMS:', error);
        throw error;
    }

};  