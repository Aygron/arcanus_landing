// Contribute page interactions
(function () {
    'use strict';

    function initContributePage() {
        const checkbox = document.getElementById('accept-policy');
        const btn = document.getElementById('contribute-btn');
        const transferDetails = document.getElementById('transfer-details');
        const paymentTypeSelector = document.getElementById('payment-type-selector');
        const paymentTabs = document.querySelectorAll('.payment-tab');
        const paymentTypes = document.querySelectorAll('input[name="payment-type"]');

        if (!btn) return;

        let selectedMethod = 'mp';
        let selectedPaymentType = 'unique';

        const paymentLinks = {
            unique: 'https://link.mercadopago.com.ar/arcanusonline',
            subscription: 'https://mpago.la/1iBbKyc',
        };

        function updateAction() {
            const isTransfer = selectedMethod === 'transfer';
            const isAccepted = Boolean(checkbox && checkbox.checked);

            btn.classList.toggle('disabled', !isAccepted);
            btn.setAttribute('aria-disabled', String(!isAccepted));
            const labelEl = btn.querySelector('span');
            if (labelEl) {
                labelEl.textContent = isTransfer
                    ? 'Mostrar datos de transferencia'
                    : selectedPaymentType === 'subscription'
                        ? 'Contribuir con suscripción mensual'
                        : 'Contribuir con Mercado Pago';
            }

            if (!isTransfer) {
                btn.href = paymentLinks[selectedPaymentType];
                btn.target = '_blank';
            } else {
                btn.removeAttribute('href');
                btn.removeAttribute('target');
            }

            if (paymentTypeSelector) paymentTypeSelector.hidden = isTransfer;
            if (transferDetails) transferDetails.hidden = !(isTransfer && isAccepted);
        }

        if (checkbox) checkbox.addEventListener('change', updateAction);

        btn.classList.add('disabled');
        btn.addEventListener('click', (event) => {
            if (!checkbox || !checkbox.checked) {
                event.preventDefault();
                alert('Debés aceptar la política de contribución para continuar.');
                return;
            }
            if (selectedMethod === 'transfer') {
                event.preventDefault();
                if (transferDetails) {
                    transferDetails.hidden = false;
                    transferDetails.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });

        paymentTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                paymentTabs.forEach((item) => item.classList.remove('active'));
                tab.classList.add('active');
                selectedMethod = tab.dataset.method;
                updateAction();
            });
        });

        paymentTypes.forEach((type) => {
            type.addEventListener('change', () => {
                selectedPaymentType = type.value;
                document.querySelectorAll('.type-option').forEach((option) => option.classList.remove('active'));
                const wrapper = type.closest('.type-option');
                if (wrapper) wrapper.classList.add('active');
                updateAction();
            });
        });

        updateAction();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initContributePage);
    } else {
        initContributePage();
    }
})();
