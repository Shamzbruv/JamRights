import { showToast } from '../components/Toast';

export const purchaseWithWiPay = async (planId) => {
    console.log('Initiating WiPay checkout for plan:', planId);
    
    showToast(`Redirecting to secure WiPay Checkout Gateway...`, 'info');

    const total = planId === 'pro' ? '9.99' : '0.00';
    if (total === '0.00') {
        showToast('Plan does not require payment.', 'info');
        return true;
    }

    const wipayUrl = 'https://jm.wipayfinancial.com/plugins/payments/request';
    const returnUrl = window.location.origin + '/?purchase=success';
    
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = wipayUrl;

    const fields = {
        account_number: '7002610799',
        api_key: 'sbkp0sey714',
        order_id: `JR-${Date.now()}`,
        total: total,
        currency: 'USD',
        environment: 'live',
        return_url: returnUrl,
        origin: 'icreatesolutionsandservices.com',
    };

    for (const [key, value] of Object.entries(fields)) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
    }

    document.body.appendChild(form);
    form.submit();

    return true;
};
