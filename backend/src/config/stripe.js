import Stripe from 'stripe'
import { ENV } from './env.js'

let stripeInstance = null;

export const stripe = new Proxy({}, {
    get(target, prop) {
        if (!stripeInstance) {
            const key = ENV.STRIPE_SECRET_KEY || 'mock_stripe_key_for_dev_purposes_only';
            stripeInstance = new Stripe(key);
        }
        const value = stripeInstance[prop];
        if (typeof value === 'function') {
            return value.bind(stripeInstance);
        }
        return value;
    }
});
