import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';
import { purchaseWithWiPay } from './WiPayService';
import { showToast } from '../components/Toast';

// Initialize RevenueCat (Only on Native Mobile)
export const initSubscriptionService = async () => {
    if (Capacitor.isNativePlatform()) {
        try {
            await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
            
            // You will need to replace these with your actual Public API Keys from the RevenueCat Dashboard
            if (Capacitor.getPlatform() === 'ios') {
                await Purchases.configure({ apiKey: import.meta.env.VITE_REVENUECAT_IOS_KEY || 'appl_YOUR_APPLE_KEY' });
            } else if (Capacitor.getPlatform() === 'android') {
                await Purchases.configure({ apiKey: import.meta.env.VITE_REVENUECAT_ANDROID_KEY || 'goog_YOUR_GOOGLE_KEY' });
            }
            console.log('RevenueCat initialized for native platform.');
        } catch (error) {
            console.error('Failed to initialize RevenueCat:', error);
        }
    } else {
        console.log('Running on Web. RevenueCat is bypassed. WiPay will be used for subscriptions.');
    }
};

// Handle Purchasing based on Platform
export const purchasePlan = async (planId) => {
    if (Capacitor.isNativePlatform()) {
        try {
            console.log('Triggering Apple/Google native purchase flow via RevenueCat...');
            
            // --- ACTUAL IMPLEMENTATION ---
            // 1. Fetch available packages from RevenueCat
            // const offerings = await Purchases.getOfferings();
            
            // 2. Map the planId to your RevenueCat package
            // const packageToBuy = offerings.current.availablePackages.find(p => p.identifier === planId);
            
            // 3. Prompt the native UI
            // const { customerInfo } = await Purchases.purchasePackage({ aPackage: packageToBuy });
            
            // 4. Return true if entitlement exists
            // return typeof customerInfo.entitlements.active['pro_plan'] !== 'undefined';

            // --- PLACEHOLDER ---
            showToast('Initializing Apple StoreKit / Google Play Billing...', 'info');
            return true; 
        } catch (error) {
            if (!error.userCancelled) {
                console.error('Purchase failed:', error);
                showToast('Purchase failed: ' + error.message, 'error');
            }
            return false;
        }
    } else {
        // Web flow -> strictly push to WiPay
        console.log('Triggering Web purchase flow via WiPay...');
        return purchaseWithWiPay(planId);
    }
};
