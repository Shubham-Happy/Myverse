import { customAlphabet } from 'nanoid';

// Crypto-safe random token generator (alphanumeric, 16 chars)
const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 16);

export const generateToken = () => nanoid();

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Format currency INR
export const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};
