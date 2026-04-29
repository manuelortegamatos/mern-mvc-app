
//server/config/carrierGateways.js

/*
* Mapping of carries to their email-to-SMS gateways. 
* This allows us to send SMS via email for users who provide their phone number and carrier.    
 */
export const gateways = {

    verizon: "@vtext.com",
    tmobile: "@tmomail.net",
    att: "@txt.att.net",
    sprint: "@messaging.sprintpcs.com",
    // Add more carriers and their gateways as needed
};

/**
 *  Keyword associated with each carrier to help normalize carrier names from API responses.
 * This allows us to handle variations in carrier names and still map them to the correct gateway.
 * For example, "T-Mobile" and "TMO" would both be recognized as "tmobile". 
 */

const CARRIER_KEYWORDS ={
    verizon: ["verizon", "visible"],
    tmobile: ["t-mobile","tmobile","mint","metropcs"],
    att: ["at&t", "att", "cricket"],
    sprint: ["sprint", "boost"],
    // Add more carriers and their associated keywords as needed
}

/**
 * Normalizes the carrier name for consistent mapping to SMS gateways.
 * @param {string} carrierName - The name of the carrier to normalize.
 * @returns {string} - The normalized carrier name.
 */

export function normalizeCarrier(carrierName){
    // Basic validation to ensure we have a string to work with
    if(!carrierName || typeof carrierName !== "string") return "tmobile";
   
    const normalizedName = carrierName.toLowerCase().trim();

    //Iterate over the defined carries to find a match

    for (const key in CARRIER_KEYWORDS){
        //Find if the normalized name includes any keyword for the current carrier.
        if (CARRIER_KEYWORDS[key].some(keyword => normalizedName.includes(keyword))) return key;
        //returns verizon, tmobile, att, or sprint.
    }

    // Final fallback if no carrier matches, we default to tmobile which is a common carrier and often used as a fallback for SMS gateways.
    return "tmobile"; 

}

/**
 * Retrieves the SMS gateway for a given carrier name.
 * @param {string} carrierName - The name of the carrier.
 * @returns {string} - The email-to-SMS gateway for the carrier.
 */

export function getGatewayForCarrier(carrierName){

    const normalizedCarrier = normalizeCarrier(carrierName);

    // Default to tmobile gateway if carrier is not recognized
    return gateways[normalizedCarrier] || gateways["tmobile"]; 
}   