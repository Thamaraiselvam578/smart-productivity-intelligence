export const generateRandId = (length: number, timestamp?: Boolean) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    if (timestamp) {
        length = length - 13 < 13 ? 13 : length - 13;
    }
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * (charactersLength)));
    }
    if (timestamp) {
        result += String(new Date().getTime());
    }
    return result;
}