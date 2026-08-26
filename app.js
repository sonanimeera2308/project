(function () {
    'use strict';

    // ============================================================
    // PAWS STORE INITIALIZATION
    // ============================================================
    const S = window.PawsStore;

    // Stop execution if PawsStore is not available
    if (!S) return;


    // ============================================================
    // HELPER FUNCTIONS
    // ============================================================

    // Escape HTML characters to prevent unwanted HTML injection
    const esc = (v) =>
        String(v ?? '').replace(
            /[&<>"']/g,
            c => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[c])
        );

    // Show toast message if showToast() exists,
    // otherwise use normal browser alert
    const toast = (msg) =>
        window.showToast ? window.showToast(msg) : alert(msg);

    // Check whether an email address is valid
    const emailOk = (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);


    // ============================================================
    // FORM HANDLERS
    // Handles:
    // 1. Donation form
    // 2. Volunteer registration form
    // 3. Contact form
    // ============================================================

    function wireForms() {

        // --------------------------------------------------------
        // DONATION FORM
        // --------------------------------------------------------

        const donate = document.getElementById('registration');

        if (
            donate &&
            document.title.toLowerCase().includes('donate')
        ) {
            const paymentMethod = document.getElementById('paymentMethod');
            const onlineBox = document.getElementById('onlinePaymentInfo');
            const receiptBox = document.getElementById('receiptActions');

            function getPaymentSettings() {
                return S.safeGet(
                    S.KEYS.paymentSettings,
                    {
                        organizationName: 'Paws of Hope',
                        phone: '+91 99232 45678',
                        email: 'pawsofhope@gmail.com',
                        bankName: 'Your Bank Name',
                        accountName: 'Paws of Hope',
                        accountNumber: 'XXXXXXXXXXXX',
                        ifsc: 'XXXX0000000',
                        upiId: 'pawsofhope@upi'
                    }
                );
            }

            function renderPaymentInfo() {
                if (!onlineBox) return;
                const method = paymentMethod?.value || '';
                const settings = getPaymentSettings();

                if (method !== 'Online') {
                    onlineBox.hidden = true;
                    return;
                }

                onlineBox.hidden = false;
                const fields = {
                    org: settings.organizationName || 'Paws of Hope',
                    bank: settings.bankName || 'N/A',
                    account: settings.accountName || 'N/A',
                    number: settings.accountNumber || 'N/A',
                    ifsc: settings.ifsc || 'N/A',
                    upi: settings.upiId || 'N/A',
                    phone: settings.phone || 'N/A'
                };

                onlineBox.innerHTML = `
                    <div class="payment-info-card">
                        <div class="payment-info-title">
                            <i class="fas fa-building-columns"></i>
                            Online Payment Details
                        </div>
                        <p>Pay using the bank/UPI details below. If you pay by UPI or bank transfer, enter the transaction/reference ID below.</p>
                        <div class="payment-info-grid">
                            <div><span>Account Name</span><strong>${esc(fields.account)}</strong></div>
                            <div><span>Bank</span><strong>${esc(fields.bank)}</strong></div>
                            <div><span>Account Number</span><strong>${esc(fields.number)}</strong></div>
                            <div><span>IFSC</span><strong>${esc(fields.ifsc)}</strong></div>
                            <div><span>UPI ID</span><strong>${esc(fields.upi)}</strong></div>
                            <div><span>Support Mobile</span><strong>${esc(fields.phone)}</strong></div>
                        </div>
                    </div>
                `;
            }

            if (paymentMethod) {
                paymentMethod.addEventListener('change', renderPaymentInfo);
                renderPaymentInfo();
            }

            donate.addEventListener(
                'submit',
                e => {
                    e.preventDefault();
                    e.stopImmediatePropagation();

                    const name = document.getElementById('donorName')?.value.trim();
                    const email = document.getElementById('donorEmail')?.value.trim();
                    const phone = document.getElementById('donorPhone')?.value.trim();
                    const amount = Number(document.getElementById('donorAmount')?.value);
                    const type = document.getElementById('donationType')?.value;
                    const method = document.getElementById('paymentMethod')?.value;
                    const reference = document.getElementById('paymentReference')?.value.trim();
                    const message = document.getElementById('donorMessage')?.value.trim();

                    if (!name || !emailOk(email) || !phone || !amount || amount < 1 || !type || !method) {
                        toast('Please complete all required donation details.');
                        return;
                    }

                    if (method === 'Online' && !reference) {
                        toast('Please enter the online payment / transaction reference ID.');
                        return;
                    }

                    const donation = {
                        id: S.id(),
                        receiptNo: 'POH-' + Date.now().toString(36).toUpperCase(),
                        name,
                        email,
                        phone,
                        amount,
                        type,
                        paymentMethod: method,
                        paymentReference: reference || 'N/A',
                        message,
                        status: method === 'Cash' ? 'Cash Received' : 'Payment Recorded',
                        date: new Date().toISOString()
                    };

                    S.addData('donations', donation);
                    renderDonationReceipt(donation);

                    toast('Donation recorded successfully. Your receipt is ready below.');
                    donate.reset();
                    if (onlineBox) onlineBox.hidden = true;
                },
                { capture: true }
            );

            function amountInWords(num) {
                const n = Math.floor(Number(num) || 0);
                if (n === 0) return 'Zero Rupees Only';
                const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
                const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
                const under1000 = x => {
                    let o = '';
                    if (x >= 100) { o += ones[Math.floor(x / 100)] + ' Hundred'; x %= 100; if (x) o += ' '; }
                    if (x >= 20) { o += tens[Math.floor(x / 10)]; if (x % 10) o += ' ' + ones[x % 10]; }
                    else if (x) o += ones[x];
                    return o;
                };
                let out = '';
                const crore = Math.floor(n / 10000000);
                const lakh = Math.floor((n % 10000000) / 100000);
                const thousand = Math.floor((n % 100000) / 1000);
                const rest = n % 1000;
                if (crore) out += under1000(crore) + ' Crore ';
                if (lakh) out += under1000(lakh) + ' Lakh ';
                if (thousand) out += under1000(thousand) + ' Thousand ';
                if (rest) out += under1000(rest);
                return out.trim() + ' Rupees Only';
            }

            function receiptHtml(donation) {
                const settings = getPaymentSettings();
                const date = new Date(donation.date).toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' });
                const amount = Number(donation.amount || 0);
                return `<!doctype html><html><head><meta charset="utf-8"><title>Donation Receipt ${esc(donation.receiptNo)}</title>
                <style>@page{size:A4 portrait;margin:16mm}*{box-sizing:border-box}body{margin:0;background:#f3f1eb;color:#20251f;font-family:Arial,Helvetica,sans-serif}.sheet{max-width:780px;margin:24px auto;background:#fff;padding:34px 38px;border:1px solid #d9d4c9}.header{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #355c4a;padding-bottom:18px}.org{font-size:24px;font-weight:800;color:#355c4a}.sub{font-size:12px;color:#666;margin-top:4px}.title{text-align:right;font-size:20px;font-weight:800;color:#b95c31}.copy{font-size:11px;margin-top:6px;color:#777}.meta{display:grid;grid-template-columns:1fr 1fr;border:1px solid #ddd;margin-top:22px}.meta div{padding:10px 12px;border-bottom:1px solid #ddd}.meta div:nth-child(odd){border-right:1px solid #ddd}.meta div:nth-last-child(-n+2){border-bottom:0}.label{display:block;font-size:10px;color:#777;text-transform:uppercase;letter-spacing:.4px;margin-bottom:4px}.value{font-weight:700;font-size:13px}.particulars{width:100%;border-collapse:collapse;margin-top:22px}.particulars th,.particulars td{border:1px solid #d8d4ca;padding:11px 12px}.particulars th{background:#eef4ef;text-align:left;font-size:11px;text-transform:uppercase}.particulars td{font-size:13px}.amount{text-align:right}.total td{font-weight:800;font-size:15px}.words{margin-top:16px;padding:12px;background:#f7f5ef;border-left:4px solid #b95c31;font-size:12px}.payment{margin-top:18px;padding:13px;border:1px dashed #cfc7b8;font-size:12px}.footer{display:flex;justify-content:space-between;gap:20px;margin-top:34px;padding-top:15px;border-top:1px solid #ddd;color:#666;font-size:11px}.thanks{text-align:center;margin-top:24px;color:#355c4a;font-weight:700}@media print{body{background:#fff}.sheet{margin:0;max-width:none;border:0;padding:0}}</style></head><body><main class="sheet">
                <header class="header"><div><div class="org">🐾 ${esc(settings.organizationName || 'Paws of Hope')}</div><div class="sub">${esc(settings.email || '')}</div><div class="sub">${esc(settings.phone || '')}</div></div><div><div class="title">DONATION RECEIPT</div><div class="copy">Donor's Copy</div></div></header>
                <section class="meta"><div><span class="label">Receipt No.</span><span class="value">${esc(donation.receiptNo)}</span></div><div><span class="label">Date & Time</span><span class="value">${esc(date)}</span></div><div><span class="label">Donor Name</span><span class="value">${esc(donation.name || '')}</span></div><div><span class="label">Mobile Number</span><span class="value">${esc(donation.phone || '')}</span></div><div><span class="label">Email</span><span class="value">${esc(donation.email || '')}</span></div><div><span class="label">Donation Type</span><span class="value">${esc(donation.type || '')}</span></div></section>
                <table class="particulars"><thead><tr><th style="width:70px">No.</th><th>Particulars</th><th class="amount">Amount (₹)</th></tr></thead><tbody><tr><td>1</td><td>${esc(donation.type || 'Donation')}</td><td class="amount">${amount.toLocaleString('en-IN',{minimumFractionDigits:2})}</td></tr><tr class="total"><td colspan="2" class="amount">TOTAL</td><td class="amount">${amount.toLocaleString('en-IN',{minimumFractionDigits:2})}</td></tr></tbody></table>
                <div class="words"><strong>Rupees :</strong> ${esc(amountInWords(amount))}</div>
                <div class="payment"><strong>Payment Mode:</strong> ${esc(donation.paymentMethod || 'N/A')} &nbsp;&nbsp; <strong>Reference:</strong> ${esc(donation.paymentReference || 'N/A')}</div>
                ${donation.message ? `<div class="payment"><strong>Donor Message:</strong> ${esc(donation.message)}</div>` : ''}
                <div class="thanks">Thank you for supporting animal rescue and welfare.</div><footer class="footer"><span>Electronically generated receipt — no signature required.</span><span>${esc(settings.organizationName || 'Paws of Hope')}</span></footer></main></body></html>`;
            }

            function renderDonationReceipt(donation) {
                if (!receiptBox) return;
                receiptBox.hidden = false;
                receiptBox.innerHTML = `
                    <div class="receipt-ready-card">
                        <div><strong><i class="fas fa-circle-check"></i> Receipt Generated</strong><span>${esc(donation.receiptNo)}</span></div>
                        <div class="receipt-actions-buttons">
                            <button type="button" class="btn btn-secondary" id="viewReceiptBtn"><i class="fas fa-eye"></i> View / Print</button>
                            <button type="button" class="btn btn-amber" id="downloadReceiptBtn"><i class="fas fa-download"></i> Download Receipt</button>
                        </div>
                    </div>
                `;
                const html = receiptHtml(donation);
                document.getElementById('viewReceiptBtn').onclick = () => {
                    const w = window.open('', '_blank');
                    if (!w) return toast('Please allow pop-ups to view the receipt.');
                    w.document.write(html); w.document.close();
                    setTimeout(() => w.print(), 350);
                };
                document.getElementById('downloadReceiptBtn').onclick = () => {
                    const blob = new Blob([html], {type:'text/html;charset=utf-8'});
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url; a.download = `${donation.receiptNo}.html`;
                    document.body.appendChild(a); a.click(); a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                };
            }
        }



        // --------------------------------------------------------
        // VOLUNTEER REGISTRATION FORM
        // --------------------------------------------------------

        const vol =
            document.getElementById('registrationForm');

        if (vol) {
            vol.addEventListener(
                'submit',
                e => {
                    e.preventDefault();
                    e.stopImmediatePropagation();

                    const name =
                        document.getElementById('name')?.value.trim();

                    const email =
                        document.getElementById('email')?.value.trim();

                    const phone =
                        document.getElementById('phone')?.value.trim();

                    const role =
                        document.getElementById('volunteerType')?.value;

                    // Validate volunteer form
                    if (
                        !name ||
                        !emailOk(email) ||
                        !phone ||
                        !role
                    ) {
                        toast(
                            'Please fill all volunteer fields correctly.'
                        );
                        return;
                    }

                    // Save volunteer registration
                    S.addData('volunteers', {
                        id: S.id(),
                        name,
                        email,
                        phone,
                        volunteerType: role,
                        status: 'Pending',
                        date: new Date().toISOString()
                    });

                    toast(
                        'Volunteer registration submitted successfully.'
                    );

                    // Reset form
                    vol.reset();

                    // Show success message if element exists
                    const m = document.getElementById('message');

                    if (m) {
                        m.textContent =
                            'Registration saved successfully.';
                    }
                },
                { capture: true }
            );
        }


        // --------------------------------------------------------
        // CONTACT FORM
        // --------------------------------------------------------

        const contact =
            document.querySelector('form.donation-form');

        if (
            contact &&
            document.title.toLowerCase().includes('contact')
        ) {
            contact.addEventListener(
                'submit',
                e => {
                    e.preventDefault();
                    e.stopImmediatePropagation();

                    const name =
                        document.getElementById('cName')?.value.trim();

                    const email =
                        document.getElementById('cEmail')?.value.trim();

                    const subject =
                        document.getElementById('cSubject')?.value.trim();

                    const message =
                        document.getElementById('cMessage')?.value.trim();

                    // Validate contact form
                    if (
                        !name ||
                        !emailOk(email) ||
                        !subject ||
                        !message
                    ) {
                        toast(
                            'Please complete all contact fields.'
                        );
                        return;
                    }

                    // Save contact message
                    S.addData('messages', {
                        id: S.id(),
                        name,
                        email,
                        subject,
                        message,
                        read: false,
                        date: new Date().toISOString()
                    });

                    toast('Message sent successfully.');

                    // Clear contact form
                    contact.reset();
                },
                { capture: true }
            );
        }
    }


    // ============================================================
    // PUBLIC PET SECTION
    // Displays all pets which are not adopted
    // ============================================================

    function renderPublicPets() {

        const grid = document.getElementById('petGrid');

        // Stop if pet grid does not exist on current page
        if (!grid) return;

        let pets = S.getData('pets');

        // Stop if there are no pets
        if (!pets.length) return;

        // Get user's favorite pets
        let fav = S.getData('favorites');

        // Display names for species
        const labels = {
            dog: 'Dog',
            cat: 'Cat',
            other: 'Other'
        };

        // Display names for pet sizes
        const sizes = {
            small: 'Small',
            medium: 'Medium',
            large: 'Large'
        };


        // --------------------------------------------------------
        // CREATE PET CARDS
        // --------------------------------------------------------

        grid.innerHTML = pets
            .filter(p => p.status !== 'Adopted')
            .map(
                p => `
                    <div
                        class="pet-card reveal in-view"
                        id="${esc(p.id)}"
                        data-species="${esc(p.species)}"
                        data-size="${esc(p.size)}"
                        data-name="${esc(p.name.toLowerCase())}"
                    >

                        <div class="pet-media">

                            <span class="pet-badge">
                                ${esc(p.tag || p.status || 'Available')}
                            </span>

                            <button
                                type="button"
                                class="pet-fav ${fav.includes(p.id) ? 'active' : ''}"
                                data-id="${esc(p.id)}"
                                aria-label="Favorite ${esc(p.name)}"
                            >
                                <i
                                    class="fa-${fav.includes(p.id) ? 'solid' : 'regular'} fa-heart"
                                ></i>
                            </button>

                            <img
                                src="${esc(p.img)}"
                                alt="${esc(p.name)}"
                                loading="lazy"
                            >

                        </div>


                        <div class="pet-body">

                            <h3>
                                ${esc(p.name)}
                            </h3>

                            <div class="pet-meta">
                                <span>
                                    ${esc(
                                        labels[p.species] || p.species
                                    )}
                                </span>

                                <span>
                                    ${esc(
                                        sizes[p.size] || p.size
                                    )}
                                </span>
                            </div>

                            <p>
                                ${esc(
                                    (
                                        p.bio ||
                                        p.description ||
                                        ''
                                    ).slice(0, 100)
                                )}
                            </p>

                            <button
                                type="button"
                                class="btn pet-view"
                                data-id="${esc(p.id)}"
                            >
                                View Profile
                            </button>

                        </div>

                    </div>
                `
            )
            .join('');

        // Re-apply the active search/species/size filter (owned by
        // script.js) now that the grid markup has been rebuilt.
        if (window.applyPetFilters) {
            window.applyPetFilters();
        }


        // --------------------------------------------------------
        // FAVORITE BUTTON
        // Adds or removes pet from favorites
        // --------------------------------------------------------

        grid
            .querySelectorAll('.pet-fav')
            .forEach(
                b =>
                    (b.onclick = () => {

                        const i =
                            fav.indexOf(b.dataset.id);

                        // Add to favorites
                        if (i < 0) {
                            fav.push(b.dataset.id);
                        }

                        // Remove from favorites
                        else {
                            fav.splice(i, 1);
                        }

                        // Save updated favorites
                        S.setData('favorites', fav);

                        // Toggle just this button/icon instead of
                        // rebuilding the whole grid, so the active
                        // search/filter state isn't lost.
                        const isFav = fav.includes(b.dataset.id);
                        b.classList.toggle('active', isFav);
                        const icon = b.querySelector('i');
                        if (icon) {
                            icon.className =
                                'fa-' + (isFav ? 'solid' : 'regular') + ' fa-heart';
                        }
                    })
            );


        // --------------------------------------------------------
        // VIEW PROFILE BUTTON
        // Opens pet profile + adoption form
        // --------------------------------------------------------

        grid
            .querySelectorAll('.pet-view')
            .forEach(
                b =>
                    (b.onclick = () => {

                        const p =
                            pets.find(
                                x =>
                                    String(x.id) ===
                                    b.dataset.id
                            );

                        if (!p) return;


                        // Create temporary form element
                        const form =
                            document.createElement('form');


                        // Create adoption modal
                        form.innerHTML = `
                            <div class="app-modal">

                                <div class="app-modal-card">

                                    <button
                                        type="button"
                                        class="app-close"
                                    >
                                        ×
                                    </button>

                                    <img
                                        src="${esc(p.img)}"
                                        alt="${esc(p.name)}"
                                    >

                                    <h2>
                                        ${esc(p.name)}
                                    </h2>

                                    <p>
                                        ${esc(
                                            p.description ||
                                            p.bio ||
                                            ''
                                        )}
                                    </p>

                                    <div class="app-pet-details">

                                        <div>
                                            <label>Species</label>
                                            <span>${esc(labels[p.species] || p.species || 'N/A')}</span>
                                        </div>

                                        <div>
                                            <label>Breed</label>
                                            <span>${esc(p.breed || 'N/A')}</span>
                                        </div>

                                        <div>
                                            <label>Age</label>
                                            <span>${esc(p.age || 'N/A')}</span>
                                        </div>

                                        <div>
                                            <label>Gender</label>
                                            <span>${esc(p.gender || 'N/A')}</span>
                                        </div>

                                        <div>
                                            <label>Size</label>
                                            <span>${esc(sizes[p.size] || p.size || 'N/A')}</span>
                                        </div>

                                        <div>
                                            <label>Health</label>
                                            <span>${esc(p.health || 'N/A')}</span>
                                        </div>

                                        <div>
                                            <label>Vaccinated</label>
                                            <span>${p.vaccinated ? 'Yes' : 'No'}</span>
                                        </div>

                                        <div>
                                            <label>Status</label>
                                            <span>${esc(p.status || 'Available')}</span>
                                        </div>

                                    </div>

                                    <h3 class="app-modal-subhead">Start Your Adoption Inquiry</h3>

                                    <input
                                        required
                                        name="name"
                                        placeholder="Your Name"
                                    >

                                    <input
                                        required
                                        type="email"
                                        name="email"
                                        placeholder="Your Email"
                                    >

                                    <input
                                        required
                                        name="phone"
                                        placeholder="Phone"
                                    >

                                    <textarea
                                        required
                                        name="reason"
                                        placeholder="Why would you be a great fit?"
                                    ></textarea>

                                    <button
                                        class="btn btn-amber"
                                    >
                                        Submit Adoption Request
                                    </button>

                                </div>

                            </div>
                        `;


                        // Add modal to page
                        document.body.appendChild(form);

                        form.className =
                            'app-modal-wrap';


                        // Close button
                        form.querySelector(
                            '.app-close'
                        ).onclick = () =>
                            form.remove();


                        // Close modal when clicking outside card
                        form.onclick = e => {
                            if (e.target === form) {
                                form.remove();
                            }
                        };


                        // ------------------------------------------------
                        // ADOPTION FORM SUBMISSION
                        // ------------------------------------------------

                        form.onsubmit = e => {

                            e.preventDefault();
                            e.stopImmediatePropagation();

                            const d =
                                new FormData(form);


                            // Save adoption request
                            S.addData('adoptions', {
                                id: S.id(),
                                petId: p.id,
                                petName: p.name,
                                name: d.get('name'),
                                email: d.get('email'),
                                phone: d.get('phone'),
                                reason: d.get('reason'),
                                status: 'Pending',
                                date: new Date().toISOString()
                            });


                            // Reserve the pet while the request is pending.
                            if (p.status === 'Available') {
                                S.updateData(
                                    'pets',
                                    p.id,
                                    {
                                        status: 'Pending'
                                    }
                                );
                            }


                            toast(
                                'Adoption request submitted successfully.'
                            );


                            // Close modal
                            form.remove();

                            // Refresh pet list
                            renderPublicPets();
                        };
                    })
            );
    }


    // ============================================================
    // CROSS-TAB DATA SYNCHRONIZATION
    // ------------------------------------------------------------
    // If Admin changes PawsStore in another browser tab, refresh
    // the public pet grid immediately without changing the UI.
    // ============================================================

    window.addEventListener('storage', event => {
        if (!window.PawsStore) return;

        const keys = window.PawsStore.KEYS || {};
        const changedKeys = Object.values(keys);

        if (changedKeys.includes(event.key)) {
            if (document.getElementById('petGrid')) {
                renderPublicPets();
            }
        }
    });


    // ============================================================
    // ADD CUSTOM APPLICATION STYLES
    // Adds modal + admin panel responsive CSS dynamically
    // ============================================================

    function addStyles() {

        // Prevent duplicate styles
        if (
            document.getElementById('appStyles')
        ) {
            return;
        }


        const s =
            document.createElement('style');

        s.id = 'appStyles';


        // Custom CSS used by application
        s.textContent = `
            /* =========================================
               ADOPTION MODAL
            ========================================= */

            .app-modal-wrap {
                position: fixed;
                inset: 0;
                background: rgba(20, 30, 24, .65);
                z-index: 9999;
                display: grid;
                place-items: center;
                padding: 20px;
            }

            .app-modal-card {
                background: #fffdf8;
                border-radius: 24px;
                max-width: 560px;
                width: 100%;
                padding: 26px;
                position: relative;
                max-height: 90vh;
                overflow: auto;
            }

            .app-modal-card img {
                width: 100%;
                height: 220px;
                object-fit: cover;
                border-radius: 16px;
                margin-bottom: 16px;
            }

            .app-modal-card input,
            .app-modal-card textarea {
                width: 100%;
                padding: 12px;
                margin: 7px 0;
                border: 1px solid #ddd6c8;
                border-radius: 10px;
            }

            .app-close {
                position: absolute;
                right: 15px;
                top: 12px;
                border: 0;
                background: #fff;
                font-size: 28px;
                z-index: 2;
            }

            .app-pet-details {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
                margin: 4px 0 18px;
                padding: 14px 16px;
                background: #f8f5ee;
                border: 1px solid #e8e2d7;
                border-radius: 14px;
            }

            .app-pet-details > div {
                display: flex;
                flex-direction: column;
                gap: 2px;
            }

            .app-pet-details label {
                font-size: 11px;
                font-weight: 700;
                letter-spacing: .04em;
                text-transform: uppercase;
                color: #355c4a;
            }

            .app-pet-details span {
                font-size: 14px;
                color: #333;
            }

            .app-modal-subhead {
                margin: 4px 0 4px;
                font-size: 16px;
                color: #244438;
            }


            /* =========================================
               ADMIN LAYOUT
            ========================================= */

            .admin-layout {
                display: flex;
                min-height: 100vh;
                background: #f7f3ea;
            }

            .admin-side {
                width: 250px;
                background: #244438;
                color: white;
                padding: 24px;
                position: fixed;
                inset: 0 auto 0 0;
            }

            .admin-side a {
                display: block;
                color: white;
                padding: 11px 12px;
                border-radius: 10px;
                margin: 5px 0;
            }

            .admin-side a:hover,
            .admin-side a.active {
                background: #355c4a;
            }

            .admin-main {
                margin-left: 250px;
                width: calc(100% - 250px);
                padding: 32px;
            }


            /* =========================================
               ADMIN DASHBOARD CARDS
            ========================================= */

            .admin-cards {
                display: grid;
                grid-template-columns:
                    repeat(
                        auto-fit,
                        minmax(170px, 1fr)
                    );
                gap: 16px;
            }

            .admin-card,
            .admin-panel {
                background: #fffdf8;
                border: 1px solid #ddd6c8;
                border-radius: 18px;
                padding: 20px;
                box-shadow:
                    0 8px 25px
                    rgba(32, 37, 31, .06);
            }

            .admin-card strong {
                font-size: 30px;
                display: block;
                color: #355c4a;
            }


            /* =========================================
               ADMIN TOOLBAR
            ========================================= */

            .admin-toolbar {
                display: flex;
                gap: 10px;
                flex-wrap: wrap;
                margin: 15px 0;
            }

            .admin-toolbar input,
            .admin-toolbar select {
                padding: 11px;
                border: 1px solid #ddd6c8;
                border-radius: 10px;
            }


            /* =========================================
               ADMIN TABLE
            ========================================= */

            .admin-table {
                width: 100%;
                border-collapse: collapse;
            }

            .admin-table th,
            .admin-table td {
                padding: 11px;
                border-bottom: 1px solid #eee;
                text-align: left;
            }


            /* =========================================
               STATUS BADGE
            ========================================= */

            .badge {
                padding: 4px 9px;
                border-radius: 99px;
                background: #dde9df;
            }


            /* =========================================
               ADMIN BUTTONS
            ========================================= */

            .admin-btns {
                display: flex;
                gap: 6px;
                flex-wrap: wrap;
            }

            .admin-btns button {
                border: 0;
                padding: 7px 10px;
                border-radius: 8px;
            }


            /* =========================================
               LOGIN BOX
            ========================================= */

            .login-box {
                max-width: 420px;
                margin: 10vh auto;
                background: #fffdf8;
                padding: 32px;
                border-radius: 24px;
            }

            .login-box input {
                width: 100%;
                padding: 12px;
                margin: 8px 0;
                border: 1px solid #ddd6c8;
                border-radius: 10px;
            }


            /* =========================================
               MOBILE RESPONSIVE
            ========================================= */

            @media (max-width: 800px) {

                .admin-side {
                    width: 100%;
                    height: auto;
                    position: static;
                }

                .admin-main {
                    margin: 0;
                    width: 100%;
                    padding: 18px;
                }

                .admin-layout {
                    display: block;
                }

                .admin-side nav {
                    display: flex;
                    overflow: auto;
                    gap: 4px;
                }

                .admin-side a {
                    white-space: nowrap;
                }
            }
        `;


        // Add generated styles to document head
        document.head.appendChild(s);
    }


    // ============================================================
    // APPLICATION INITIALIZATION
    // Runs all required functions when page loads
    // ============================================================

    function init() {
        addStyles();
        wireForms();
        renderPublicPets();
    }


    // Run init after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            init
        );
    } else {
        init();
    }

})();