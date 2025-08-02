/**
 * Recursively converts all BigInts in an object to Numbers.
 * This is necessary before sending data to Socket.IO or using JSON.stringify.
 * @param {object} obj The object to process.
 * @returns {object} A new object with all BigInts converted.
 */
export function convertBigIntsToNumbers(obj) {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }

    if (Array.isArray(obj)) {
        return obj.map(item => convertBigIntsToNumbers(item));
    }

    const newObj = {};
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];
            if (typeof value === 'bigint') {
                newObj[key] = Number(value);
            } else if (typeof value === 'object') {
                newObj[key] = convertBigIntsToNumbers(value);
            } else {
                newObj[key] = value;
            }
        }
    }
    return newObj;
}