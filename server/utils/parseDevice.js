import {UAParser} from 'ua-parser-js';

export const parseDevice = (userAgentString) => {
    const parser = new UAParser(userAgentString);
    const info = parser.getResult();
    return `${info.os.name} ${info.os.version || ""} • ${info.browser.name} ${info.browser.version}`;
}