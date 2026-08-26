(function () {
    'use strict';

    /* =========================================================
       ADMIN LOGIN CHECK
    ========================================================= */

    if (sessionStorage.getItem('pawsAdmin') !== '1') {
        location.href = 'admin-login.html';
        return;
    }

    const S = window.PawsStore;

    if (!S) {
        alert('PawsStore is not available.');
        return;
    }

    const $ = id => document.getElementById(id);


    /* =========================================================
       HTML ESCAPE
    ========================================================= */

    function esc(value) {
        return String(value ?? '').replace(
            /[&<>"']/g,
            char => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[char])
        );
    }


    /* =========================================================
       DATE & TIME
    ========================================================= */

    function formatDateTime(value) {

        if (!value) return 'N/A';

        const date = new Date(value);

        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short'
            });
        }

        return String(value);
    }


    /* =========================================================
       MODAL CSS
       IMPORTANT: Keeps forms as real centered popups
    ========================================================= */

    function addModalStyles() {

        if ($('adminModalFixStyles')) return;

        const style = document.createElement('style');

        style.id = 'adminModalFixStyles';

        style.textContent = `

            /* ==============================================
               ADMIN MODAL FIX
            ============================================== */

            .admin-modal {
                position: fixed !important;
                inset: 0 !important;
                width: 100vw !important;
                height: 100vh !important;

                display: none !important;

                align-items: center !important;
                justify-content: center !important;

                padding: 20px !important;

                background: rgba(20, 30, 24, 0.70) !important;

                z-index: 999999 !important;

                box-sizing: border-box !important;

                overflow-y: auto !important;
            }


            .admin-modal.open {
                display: flex !important;
            }


            .admin-modal-box {
                position: relative !important;

                width: min(620px, 100%) !important;
                max-width: 620px !important;

                max-height: calc(100vh - 40px) !important;

                overflow-y: auto !important;

                margin: auto !important;

                background: #fffdf8 !important;

                border-radius: 22px !important;

                padding: 26px !important;

                box-sizing: border-box !important;

                box-shadow:
                    0 25px 80px rgba(0, 0, 0, 0.25) !important;

                transform: translateY(0) !important;

                animation: adminModalOpen .18s ease-out !important;
            }


            @keyframes adminModalOpen {

                from {
                    opacity: 0;
                    transform: translateY(12px) scale(.98);
                }

                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }

            }


            .admin-modal-header {
                display: flex !important;
                align-items: flex-start !important;
                justify-content: space-between !important;

                gap: 15px !important;

                margin-bottom: 22px !important;
            }


            .modal-close {
                flex: 0 0 auto !important;

                width: 40px !important;
                height: 40px !important;

                border: 0 !important;
                border-radius: 50% !important;

                background: #f1eee7 !important;

                font-size: 28px !important;
                line-height: 1 !important;

                cursor: pointer !important;

                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
            }


            .modal-close:hover {
                background: #e5e0d5 !important;
            }


            /* ==============================================
               PET FORM
            ============================================== */

            #petForm {
                display: flex !important;
                flex-direction: column !important;
                gap: 14px !important;
            }


            #petForm .form-group {
                display: flex !important;
                flex-direction: column !important;
                gap: 6px !important;
            }


            #petForm label {
                font-weight: 600 !important;
            }


            #petForm input,
            #petForm select,
            #petForm textarea {

                width: 100% !important;

                box-sizing: border-box !important;

                padding: 12px 14px !important;

                border: 1px solid #d8d2c6 !important;

                border-radius: 10px !important;

                background: #fff !important;

                font: inherit !important;

                outline: none !important;
            }


            #petForm input:focus,
            #petForm select:focus,
            #petForm textarea:focus {
                border-color: #355c4a !important;
            }


            /* ==============================================
               IMAGE UPLOAD
            ============================================== */

            .pet-upload-box {

                display: flex !important;

                flex-direction: column !important;

                align-items: flex-start !important;

                gap: 10px !important;

                padding: 15px !important;

                border: 1px dashed #c8c0b2 !important;

                border-radius: 14px !important;

                background: #faf8f3 !important;
            }


            #petPreview {

                width: 150px !important;
                height: 150px !important;

                object-fit: cover !important;

                border-radius: 14px !important;

                border: 1px solid #ddd6c8 !important;
            }


            #petImageName {
                font-size: 14px !important;
                color: #666 !important;
                word-break: break-word !important;
            }


            /* ==============================================
               MODAL BUTTONS
            ============================================== */

            .admin-modal-actions {

                display: flex !important;

                justify-content: flex-end !important;

                gap: 10px !important;

                margin-top: 10px !important;

                padding-top: 10px !important;
            }


            /* ==============================================
               MESSAGE / ADOPTION DETAILS
            ============================================== */

            .admin-form-view {
                width: 100% !important;
            }


            .admin-detail-form {
                display: flex !important;
                flex-direction: column !important;
                gap: 14px !important;
            }


            .detail-group {

                display: flex !important;

                flex-direction: column !important;

                gap: 6px !important;

                padding: 12px 14px !important;

                background: #f8f5ee !important;

                border-radius: 12px !important;

                border: 1px solid #e8e2d7 !important;
            }


            .detail-group label {
                font-size: 13px !important;

                font-weight: 700 !important;

                color: #355c4a !important;
            }


            .detail-group > div {
                color: #333 !important;

                line-height: 1.55 !important;

                word-break: break-word !important;
            }


            .detail-message {

                white-space: pre-wrap !important;

                min-height: 70px !important;

                max-height: 250px !important;

                overflow-y: auto !important;
            }


            /* ==============================================
               MOBILE
            ============================================== */

            @media (max-width: 600px) {

                .admin-modal {
                    padding: 10px !important;
                }


                .admin-modal-box {
                    width: 100% !important;

                    max-height: calc(100vh - 20px) !important;

                    padding: 20px !important;

                    border-radius: 18px !important;
                }


                .admin-modal-actions {
                    flex-direction: column-reverse !important;
                }


                .admin-modal-actions .btn {
                    width: 100% !important;
                }

            }

        `;

        document.head.appendChild(style);
    }


    /* =========================================================
       MODAL FUNCTIONS
    ========================================================= */

    function openModal(id) {

        const modal = $(id);

        if (!modal) return;

        modal.classList.add('open');

        modal.setAttribute('aria-hidden', 'false');

        document.body.classList.add('modal-open');

    }


    function closeModal(id) {

        const modal = $(id);

        if (!modal) return;

        modal.classList.remove('open');

        modal.setAttribute('aria-hidden', 'true');

        document.body.classList.remove('modal-open');

    }


    /* =========================================================
       IMAGE HANDLING
    ========================================================= */

    let selectedPetImage = '';


    function chooseImage() {

        const input = $('petImageInput');

        if (!input) return;

        input.value = '';

        input.click();
    }


    function setupImageUpload() {

        const input = $('petImageInput');

        const chooseButton = $('choosePetImage');

        if (!input || !chooseButton) return;


        chooseButton.addEventListener('click', function (event) {

            event.preventDefault();

            chooseImage();

        });


        input.addEventListener('change', function () {

            const file = this.files?.[0];

            if (!file) return;


            if (!file.type.startsWith('image/')) {

                alert('Please select a valid image file.');

                this.value = '';

                return;
            }


            const reader = new FileReader();


            reader.onload = function (event) {

                const img = new Image();


                img.onload = function () {

                    const maxWidth = 900;

                    const scale = Math.min(
                        1,
                        maxWidth / img.width
                    );


                    const canvas =
                        document.createElement('canvas');


                    canvas.width =
                        Math.round(
                            img.width * scale
                        );


                    canvas.height =
                        Math.round(
                            img.height * scale
                        );


                    const ctx =
                        canvas.getContext('2d');


                    ctx.drawImage(
                        img,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );


                    selectedPetImage =
                        canvas.toDataURL(
                            'image/jpeg',
                            0.82
                        );


                    const preview = $('petPreview');

                    if (preview) {

                        preview.src =
                            selectedPetImage;

                        preview.hidden = false;
                    }


                    const name =
                        $('petImageName');

                    if (name) {
                        name.textContent =
                            file.name;
                    }

                };


                img.src =
                    event.target.result;

            };


            reader.readAsDataURL(file);

        });

    }


    /* =========================================================
       DASHBOARD STATS
    ========================================================= */

    function stats() {

        const pets = S.getData('pets');

        const adoptions = S.getData('adoptions');

        const donations = S.getData('donations');

        const volunteers = S.getData('volunteers');

        const messages = S.getData('messages');


        const totalDonation =
            donations.reduce(
                (sum, item) =>
                    sum + Number(item.amount || 0),
                0
            );


        $('stats').innerHTML = [

            ['Total Pets', pets.length],

            ['Adoptions', adoptions.length],

            [
                'Donations',
                '₹' +
                totalDonation.toLocaleString('en-IN')
            ],

            ['Volunteers', volunteers.length],

            ['Messages', messages.length]

        ]
        .map(item => `

            <div class="admin-card">

                <span>
                    ${esc(item[0])}
                </span>

                <strong>
                    ${esc(item[1])}
                </strong>

            </div>

        `)
        .join('');
    }


    /* =========================================================
       RENDER TABLES
    ========================================================= */

    function rows() {

        const pets = S.getData('pets');

        const search =
            ($('petQ')?.value || '')
                .trim()
                .toLowerCase();


        /* =====================================================
           PETS
        ===================================================== */

        $('petRows').innerHTML = pets

            .filter(pet =>
                String(pet.name || '')
                    .toLowerCase()
                    .includes(search)
            )

            .map(pet => `

                <tr>

                    <td>

                        ${
                            pet.img
                            ?
                            `
                            <img
                                class="admin-pet-thumb"
                                src="${esc(pet.img)}"
                                alt="${esc(pet.name)}"
                                style="
                                    width:55px;
                                    height:55px;
                                    object-fit:cover;
                                    border-radius:10px;
                                ">
                            `
                            :
                            '🐾'
                        }

                    </td>


                    <td>
                        ${esc(pet.name)}
                    </td>


                    <td>
                        ${esc(
                            String(
                                pet.species || 'other'
                            )
                            .charAt(0)
                            .toUpperCase() +
                            String(
                                pet.species || 'other'
                            ).slice(1)
                        )}
                    </td>


                    <td>
                        ${
                            pet.size
                            ?
                            `
                            <span class="size-badge">
                                ${esc(
                                    String(pet.size)
                                        .charAt(0)
                                        .toUpperCase() +
                                    String(pet.size).slice(1)
                                )}
                            </span>
                            `
                            :
                            'N/A'
                        }
                    </td>


                    <td>
                        <span class="status-badge status-${esc(
                            String(pet.status || 'Available')
                                .toLowerCase()
                        )}">
                            ${esc(pet.status || 'Available')}
                        </span>
                    </td>


                    <td>
                        ${esc(
                            formatDateTime(
                                pet.date
                            )
                        )}
                    </td>


                    <td class="admin-btns">

                        <button
                            type="button"
                            class="edit-pet-btn"
                            data-id="${esc(pet.id)}">
                            Edit
                        </button>


                        <button
                            type="button"
                            class="delete-btn"
                            data-key="pets"
                            data-id="${esc(pet.id)}">
                            Delete
                        </button>

                    </td>

                </tr>

            `)
            .join('')

            ||

            `
                <tr>
                    <td colspan="7">
                        No pets found.
                    </td>
                </tr>
            `;


        /* =====================================================
           ADOPTIONS
        ===================================================== */

        const adoptions = S.getData('adoptions');


        $('adoptionRows').innerHTML =
            adoptions.map(adoption => `

                <tr>

                    <td>
                        ${esc(
                            adoption.petName || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            adoption.name || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            adoption.email || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            formatDateTime(
                                adoption.date
                            )
                        )}
                    </td>


                    <td class="admin-btns">

                        <button
                            type="button"
                            class="view-adoption-btn"
                            data-id="${esc(adoption.id)}">
                            View
                        </button>


                        <button
                            type="button"
                            class="delete-btn"
                            data-key="adoptions"
                            data-id="${esc(adoption.id)}">
                            Delete
                        </button>

                    </td>

                </tr>

            `)
            .join('')

            ||

            `
                <tr>
                    <td colspan="5">
                        No requests yet.
                    </td>
                </tr>
            `;


        /* =====================================================
           DONATIONS
        ===================================================== */

        const donations = S.getData('donations');

        $('donationRows').innerHTML = donations.map(donation => `
            <tr>
                <td>${esc(donation.name || 'N/A')}</td>
                <td>₹${Number(donation.amount || 0).toLocaleString('en-IN')}</td>
                <td>${esc(donation.type || 'N/A')}</td>
                <td><span class="status-badge ${donation.paymentMethod === 'Cash' ? 'status-pending' : 'status-available'}">${esc(donation.paymentMethod || 'N/A')}</span></td>
                <td>${esc(donation.phone || 'N/A')}</td>
                <td>${esc(formatDateTime(donation.date))}</td>
                <td class="admin-btns">
                    <button type="button" class="view-donation-btn" data-id="${esc(donation.id)}">View</button>
                    <button type="button" class="delete-btn" data-key="donations" data-id="${esc(donation.id)}">Delete</button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="7">No donations yet.</td></tr>';


        /* =====================================================
           VOLUNTEERS
        ===================================================== */

        const volunteers = S.getData('volunteers');


        $('volunteerRows').innerHTML =
            volunteers.map(volunteer => `

                <tr>

                    <td>
                        ${esc(
                            volunteer.name || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            volunteer.email || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            volunteer.volunteerType || ''
                        )}
                    </td>


                    <td>
                        ${esc(
                            formatDateTime(
                                volunteer.date
                            )
                        )}
                    </td>


                    <td>

                        <button
                            type="button"
                            class="delete-btn"
                            data-key="volunteers"
                            data-id="${esc(volunteer.id)}">
                            Delete
                        </button>

                    </td>

                </tr>

            `)
            .join('')

            ||

            `
                <tr>
                    <td colspan="5">
                        No volunteers yet.
                    </td>
                </tr>
            `;


        /* =====================================================
           MESSAGES
        ===================================================== */

        const messages = S.getData('messages');


        $('messageRows').innerHTML =
            messages.map(message => `

                <tr>

                    <td>
                        ${esc(
                            message.name || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            message.subject || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            message.email || 'N/A'
                        )}
                    </td>


                    <td>
                        ${esc(
                            formatDateTime(
                                message.date
                            )
                        )}
                    </td>


                    <td class="admin-btns">

                        <button
                            type="button"
                            class="view-message-btn"
                            data-id="${esc(message.id)}">
                            View
                        </button>


                        <button
                            type="button"
                            class="delete-btn"
                            data-key="messages"
                            data-id="${esc(message.id)}">
                            Delete
                        </button>

                    </td>

                </tr>

            `)
            .join('')

            ||

            `
                <tr>
                    <td colspan="5">
                        No messages yet.
                    </td>
                </tr>
            `;


        stats();

        setupTableButtons();
    }


    /* =========================================================
       TABLE BUTTON EVENTS
    ========================================================= */

    function setupTableButtons() {

        document
            .querySelectorAll('.edit-pet-btn')
            .forEach(button => {

                button.onclick = function () {
                    editPet(this.dataset.id);
                };

            });


        document
            .querySelectorAll('.view-adoption-btn')
            .forEach(button => {

                button.onclick = function () {
                    viewAdoption(this.dataset.id);
                };

            });


        document
            .querySelectorAll('.view-donation-btn')
            .forEach(button => {
                button.onclick = function () {
                    viewDonation(this.dataset.id);
                };
            });


        document
            .querySelectorAll('.view-message-btn')
            .forEach(button => {

                button.onclick = function () {
                    viewMessage(this.dataset.id);
                };

            });


        document
            .querySelectorAll('.delete-btn')
            .forEach(button => {

                button.onclick = function () {

                    del(
                        this.dataset.key,
                        this.dataset.id
                    );

                };

            });

    }


    /* =========================================================
       PAYMENT SETTINGS
    ========================================================= */
    function setupPaymentSettings() {
        const form = $('paymentSettingsForm'); if (!form) return;
        const d={organizationName:'Paws of Hope',phone:'+91 99232 45678',email:'pawsofhope@gmail.com',bankName:'Your Bank Name',accountName:'Paws of Hope',accountNumber:'XXXXXXXXXXXX',ifsc:'XXXX0000000',upiId:'pawsofhope@upi'};
        const x=S.safeGet(S.KEYS.paymentSettings,d);
        $('settingOrgName').value=x.organizationName||''; $('settingPhone').value=x.phone||''; $('settingEmail').value=x.email||''; $('settingBankName').value=x.bankName||''; $('settingAccountName').value=x.accountName||''; $('settingAccountNumber').value=x.accountNumber||''; $('settingIfsc').value=x.ifsc||''; $('settingUpi').value=x.upiId||'';
        form.onsubmit=function(e){e.preventDefault();S.setData('paymentSettings',{organizationName:$('settingOrgName').value.trim(),phone:$('settingPhone').value.trim(),email:$('settingEmail').value.trim(),bankName:$('settingBankName').value.trim(),accountName:$('settingAccountName').value.trim(),accountNumber:$('settingAccountNumber').value.trim(),ifsc:$('settingIfsc').value.trim(),upiId:$('settingUpi').value.trim()});alert('Donation payment details saved successfully.');};
    }

    /* =========================================================
       RESET PET FORM
    ========================================================= */

    function resetPetForm() {

        const form = $('petForm');

        if (form) {
            form.reset();
        }


        $('petId').value = '';

        selectedPetImage = '';

        if ($('petStatus')) $('petStatus').value = 'Available';

        if ($('petVaccinated')) $('petVaccinated').value = 'no';


        const preview = $('petPreview');

        if (preview) {

            preview.src = '';

            preview.hidden = true;
        }


        const imageName =
            $('petImageName');

        if (imageName) {
            imageName.textContent =
                'No photo selected';
        }


        $('petModalTitle').textContent =
            'Add New Pet';


        const input =
            $('petImageInput');

        if (input) {
            input.value = '';
        }

    }


    /* =========================================================
       ADD PET
    ========================================================= */

    function setupAddPet() {

        const button = $('addPet');

        if (!button) return;


        button.onclick = function (event) {

            event.preventDefault();

            resetPetForm();

            openModal('petModal');

        };

    }


    /* =========================================================
       EDIT PET
    ========================================================= */

    window.editPet = function (id) {

        const pet =
            S.getData('pets').find(
                item =>
                    String(item.id) ===
                    String(id)
            );


        if (!pet) {

            alert('Pet not found.');

            return;
        }


        $('petId').value =
            pet.id;


        $('petName').value =
            pet.name || '';


        $('petSpecies').value =
            pet.species || 'other';


        $('petBreed').value =
            pet.breed || '';


        $('petAge').value =
            pet.age || '';


        $('petGender').value =
            pet.gender || 'Unknown';


        $('petSize').value =
            pet.size || 'medium';


        $('petStatus').value =
            pet.status || 'Available';


        $('petHealth').value =
            pet.health || '';


        $('petVaccinated').value =
            pet.vaccinated ? 'yes' : 'no';


        $('petTag').value =
            pet.tag || '';


        $('petDescription').value =
            pet.description || '';


        selectedPetImage =
            pet.img || '';


        if (pet.img) {

            $('petPreview').src =
                pet.img;

            $('petPreview').hidden =
                false;

            $('petImageName').textContent =
                'Current photo';

        } else {

            $('petPreview').src = '';

            $('petPreview').hidden =
                true;

            $('petImageName').textContent =
                'No photo selected';
        }


        $('petModalTitle').textContent =
            'Edit Pet';


        openModal('petModal');

    };


    /* =========================================================
       SAVE PET
    ========================================================= */

    function setupPetForm() {

        const form = $('petForm');

        if (!form) return;


        form.onsubmit = function (event) {

            event.preventDefault();

            event.stopPropagation();


            const id =
                $('petId').value;


            const name =
                $('petName').value.trim();


            const species =
                $('petSpecies').value;


            const breed =
                $('petBreed').value.trim();


            const age =
                $('petAge').value.trim();


            const gender =
                $('petGender').value;


            const size =
                $('petSize').value;


            const status =
                $('petStatus')?.value || 'Available';


            const health =
                $('petHealth')?.value.trim();


            const vaccinated =
                $('petVaccinated')?.value === 'yes';


            const tag =
                $('petTag')?.value.trim();


            const description =
                $('petDescription').value.trim();


            if (!name) {

                alert(
                    'Please enter pet name.'
                );

                return;
            }


            const petData = {

                name,

                species,

                breed:
                    breed || 'Rescued',

                age:
                    age || 'Unknown',

                gender,

                size,

                status,

                health:
                    health || 'Under Care',

                vaccinated,

                tag:
                    tag || '',

                location:
                    'Bhavnagar',

                description:
                    description ||
                    'Rescued animal looking for a loving home.',

                bio:
                    description ||
                    'Ready for adoption.',

                img:
                    selectedPetImage ||
                    'images/dog.jpg'

            };


            /* EDIT */

            if (id) {

                S.updateData(
                    'pets',
                    id,
                    petData
                );

                alert(
                    'Pet updated successfully.'
                );

            }


            /* ADD */

            else {

                S.addData(
                    'pets',
                    {

                        id: S.id(),

                        ...petData,

                        date:
                            new Date().toISOString()

                    }
                );

                alert(
                    'Pet added successfully.'
                );

            }


            closeModal('petModal');

            resetPetForm();

            rows();

        };

    }


    /* =========================================================
       DELETE
    ========================================================= */

    window.del = function (key, id) {

        if (
            !confirm(
                'Delete this record?'
            )
        ) {
            return;
        }


        S.deleteData(
            key,
            id
        );


        rows();

    };


    /* =========================================================
       VIEW ADOPTION
    ========================================================= */

    window.viewAdoption = function (id) {

        const adoption =
            S.getData('adoptions')
                .find(
                    item =>
                        String(item.id) ===
                        String(id)
                );


        if (!adoption) {

            alert(
                'Adoption request not found.'
            );

            return;
        }


        const pet =
            S.getData('pets')
                .find(
                    item =>
                        String(item.id) ===
                        String(adoption.petId)
                );


        $('viewModalTitle').textContent =
            'Adoption Request';


        $('viewModalContent').innerHTML = `

            <div class="admin-detail-form">

                <div class="detail-group">
                    <label>Pet Name</label>
                    <div>
                        ${esc(
                            adoption.petName ||
                            pet?.name ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Applicant Name</label>
                    <div>
                        ${esc(
                            adoption.name ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Email</label>
                    <div>
                        ${esc(
                            adoption.email ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Phone</label>
                    <div>
                        ${esc(
                            adoption.phone ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Date & Time</label>
                    <div>
                        ${esc(
                            formatDateTime(
                                adoption.date
                            )
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Why a Great Fit</label>
                    <div class="detail-message">
                        ${esc(
                            adoption.reason ||
                            'N/A'
                        )}
                    </div>
                </div>

            </div>

        `;


        openModal('viewModal');

    };


    /* =========================================================
       VIEW DONATION
    ========================================================= */
    window.viewDonation = function (id) {
        const donation = S.getData('donations').find(item => String(item.id) === String(id));
        if (!donation) { alert('Donation not found.'); return; }
        $('viewModalTitle').textContent = 'Donation Details';
        $('viewModalContent').innerHTML = `
            <div class="admin-detail-form">
                <div class="detail-group"><label>Receipt No.</label><div>${esc(donation.receiptNo || 'N/A')}</div></div>
                <div class="detail-group"><label>Donor Name</label><div>${esc(donation.name || 'N/A')}</div></div>
                <div class="detail-group"><label>Email</label><div>${esc(donation.email || 'N/A')}</div></div>
                <div class="detail-group"><label>Mobile</label><div>${esc(donation.phone || 'N/A')}</div></div>
                <div class="detail-group"><label>Amount</label><div><strong>₹${Number(donation.amount || 0).toLocaleString('en-IN')}</strong></div></div>
                <div class="detail-group"><label>Donation Type</label><div>${esc(donation.type || 'N/A')}</div></div>
                <div class="detail-group"><label>Payment Method</label><div>${esc(donation.paymentMethod || 'N/A')}</div></div>
                <div class="detail-group"><label>Payment Reference</label><div>${esc(donation.paymentReference || 'N/A')}</div></div>
                <div class="detail-group"><label>Status</label><div>${esc(donation.status || 'Recorded')}</div></div>
                <div class="detail-group"><label>Date & Time</label><div>${esc(formatDateTime(donation.date))}</div></div>
                <div class="detail-group"><label>Message</label><div class="detail-message">${esc(donation.message || 'N/A')}</div></div>
                <div class="admin-modal-actions donation-receipt-admin-actions">
                    <button type="button" class="btn btn-secondary" onclick="window.adminViewDonationReceipt('${esc(donation.id)}')"><i class="fas fa-eye"></i> View / Print Receipt</button>
                    <button type="button" class="btn btn-amber" onclick="window.adminDownloadDonationReceipt('${esc(donation.id)}')"><i class="fas fa-download"></i> Download Receipt</button>
                </div>
            </div>`;
        openModal('viewModal');
    };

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

    function donationReceiptHtml(donation) {
                const settings = S.safeGet(S.KEYS.paymentSettings, {organizationName:'Paws of Hope',phone:'+91 99232 45678',email:'pawsofhope@gmail.com'});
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

    window.adminViewDonationReceipt = function (id) {
        const donation = S.getData('donations').find(item => String(item.id) === String(id)); if (!donation) return;
        const w = window.open('', '_blank'); if (!w) return alert('Please allow pop-ups to view the receipt.');
        w.document.write(donationReceiptHtml(donation)); w.document.close(); setTimeout(() => w.print(), 350);
    };

    window.adminDownloadDonationReceipt = function (id) {
        const donation = S.getData('donations').find(item => String(item.id) === String(id)); if (!donation) return;
        const blob = new Blob([donationReceiptHtml(donation)], {type:'text/html;charset=utf-8'}); const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href=url; a.download=(donation.receiptNo || 'donation-receipt')+'.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
    };

    /* =========================================================
       VIEW MESSAGE
    ========================================================= */

    window.viewMessage = function (id) {

        const message =
            S.getData('messages')
                .find(
                    item =>
                        String(item.id) ===
                        String(id)
                );


        if (!message) {

            alert(
                'Message not found.'
            );

            return;
        }


        /* Mark message as read */

        if (message.read === false) {

            S.updateData(
                'messages',
                id,
                {
                    read: true
                }
            );

        }


        $('viewModalTitle').textContent =
            'Message Details';


        $('viewModalContent').innerHTML = `

            <div class="admin-detail-form">

                <div class="detail-group">
                    <label>Name</label>
                    <div>
                        ${esc(
                            message.name ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Email</label>
                    <div>
                        ${esc(
                            message.email ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Subject</label>
                    <div>
                        ${esc(
                            message.subject ||
                            'N/A'
                        )}
                    </div>
                </div>


                <div class="detail-group">
                    <label>Date & Time</label>
                    <div>
                        ${esc(
                            formatDateTime(
                                message.date
                            )
                        )}
                    </div>
                </div>


                <div class="detail-group">

                    <label>
                        Message
                    </label>

                    <div class="detail-message">
                        ${esc(
                            message.message ||
                            'N/A'
                        )}
                    </div>

                </div>

            </div>

        `;


        openModal('viewModal');

    };


    /* =========================================================
       CLOSE BUTTONS
    ========================================================= */

    function setupCloseButtons() {

        $('closePetModal').onclick =
            () => closeModal('petModal');


        $('cancelPet').onclick =
            () => closeModal('petModal');


        $('closeViewModal').onclick =
            () => closeModal('viewModal');


        $('closeViewButton').onclick =
            () => closeModal('viewModal');

    }


    /* =========================================================
       CLICK OUTSIDE MODAL
    ========================================================= */

    function setupModalOutsideClick() {

        ['petModal', 'viewModal']
            .forEach(id => {

                const modal = $(id);

                if (!modal) return;


                modal.addEventListener(
                    'click',
                    function (event) {

                        if (
                            event.target === modal
                        ) {

                            closeModal(id);

                        }

                    }
                );

            });

    }


    /* =========================================================
       ESC KEY
    ========================================================= */

    function setupEscapeKey() {

        document.addEventListener(
            'keydown',
            function (event) {

                if (event.key !== 'Escape') {
                    return;
                }


                closeModal('petModal');

                closeModal('viewModal');

            }
        );

    }


    /* =========================================================
       SIDEBAR ACTIVE SECTION SYNC
       ------------------------------------------------------------
       The admin dashboard is one continuously scrolling page, so
       the sidebar link needs to reflect whichever section is
       actually in view (it previously stayed hard-coded on
       "Dashboard" no matter where you scrolled to).
    ========================================================= */

    function setupSectionNav() {

        const navLinks = Array.from(
            document.querySelectorAll('.admin-nav a[href^="#"]')
        );

        if (!navLinks.length) return;

        const sections = navLinks
            .map(a => document.getElementById(a.getAttribute('href').slice(1)))
            .filter(Boolean);

        if (!sections.length) return;

        function setActive(id) {
            navLinks.forEach(a => {
                a.classList.toggle(
                    'active',
                    a.getAttribute('href') === '#' + id
                );
            });
        }

        const observer = new IntersectionObserver(
            entries => {

                const visible = entries.filter(e => e.isIntersecting);

                if (!visible.length) return;

                visible.sort(
                    (a, b) =>
                        a.boundingClientRect.top -
                        b.boundingClientRect.top
                );

                setActive(visible[0].target.id);

            },
            { rootMargin: '-110px 0px -60% 0px', threshold: 0 }
        );

        sections.forEach(sec => observer.observe(sec));

        navLinks.forEach(a => {
            a.addEventListener('click', function () {
                setActive(this.getAttribute('href').slice(1));
            });
        });

        if (location.hash) {
            setActive(location.hash.slice(1));
        }

    }


    /* =========================================================
       SEARCH
    ========================================================= */

    function setupSearch() {

        const search =
            $('petQ');

        if (!search) return;

        search.addEventListener(
            'input',
            rows
        );

    }


    /* =========================================================
       LOGOUT
    ========================================================= */

    function setupLogout() {

        const logout =
            $('logout');

        if (!logout) return;


        logout.onclick =
            function (event) {

                event.preventDefault();

                sessionStorage.removeItem(
                    'pawsAdmin'
                );

                location.href =
                    'admin-login.html';

            };

    }


    /* =========================================================
       RESET
    ========================================================= */

    function setupReset() {

        const reset =
            $('reset');

        if (!reset) return;


        reset.onclick =
            function () {

                if (
                    !confirm(
                        'Reset all demo data?'
                    )
                ) {
                    return;
                }


                S.reset();

                rows();

                alert(
                    'Demo data reset successfully.'
                );

            };

    }


    /* =========================================================
       EXPORT
    ========================================================= */

    function setupExport() {

        const button =
            $('export');

        if (!button) return;


        button.onclick =
            function () {

                const data = {

                    pets:
                        S.getData('pets'),

                    adoptions:
                        S.getData('adoptions'),

                    donations:
                        S.getData('donations'),

                    volunteers:
                        S.getData('volunteers'),

                    messages:
                        S.getData('messages'),

                    favorites:
                        S.getData('favorites'),

                    paymentSettings:
                        S.safeGet(S.KEYS.paymentSettings, {})

                };


                const blob =
                    new Blob(
                        [
                            JSON.stringify(
                                data,
                                null,
                                2
                            )
                        ],
                        {
                            type:
                                'application/json'
                        }
                    );


                const url =
                    URL.createObjectURL(
                        blob
                    );


                const link =
                    document.createElement(
                        'a'
                    );


                link.href = url;

                link.download =
                    'paws-of-hope-data.json';


                document.body.appendChild(
                    link
                );


                link.click();

                link.remove();


                URL.revokeObjectURL(
                    url
                );

            };

    }


    /* =========================================================
       IMPORT
    ========================================================= */

    function setupImport() {

        const input =
            $('importFile');

        if (!input) return;


        input.onchange =
            function (event) {

                const file =
                    event.target.files?.[0];


                if (!file) return;


                const reader =
                    new FileReader();


                reader.onload =
                    function () {

                        try {

                            const data =
                                JSON.parse(
                                    reader.result
                                );


                            [

                                'pets',

                                'adoptions',

                                'donations',

                                'volunteers',

                                'messages',

                                'favorites'

                            ]
                            .forEach(
                                key => {

                                    if (
                                        Array.isArray(
                                            data[key]
                                        )
                                    ) {

                                        S.setData(
                                            key,
                                            data[key]
                                        );

                                    }

                                }
                            );


                            if (data.paymentSettings && typeof data.paymentSettings === 'object') { S.setData('paymentSettings', data.paymentSettings); }

                            rows();


                            alert(
                                'Data imported successfully.'
                            );


                        }
                        catch (error) {

                            alert(
                                'Invalid JSON file.'
                            );

                        }

                    };


                reader.readAsText(file);

            };

    }


    /* =========================================================
       CROSS TAB SYNC
    ========================================================= */

    window.addEventListener(
        'storage',
        function (event) {

            const keys =
                S.KEYS || {};


            if (
                Object.values(keys)
                    .includes(event.key)
            ) {

                rows();

            }

        }
    );


    /* =========================================================
       INITIALIZE
    ========================================================= */

    function init() {

        addModalStyles();

        setupImageUpload();

        setupAddPet();

        setupPetForm();

        setupCloseButtons();

        setupModalOutsideClick();

        setupEscapeKey();

        setupSearch();

        setupSectionNav();

        setupLogout();

        setupReset();

        setupExport();

        setupImport();

        setupPaymentSettings();

        rows();

    }


    if (
        document.readyState ===
        'loading'
    ) {

        document.addEventListener(
            'DOMContentLoaded',
            init
        );

    }
    else {

        init();

    }

})();