(function () {

    // ============================================================
    // Paws of Hope - Local Storage Data Store
    // ------------------------------------------------------------
    // Ye object website ke different data ko LocalStorage me
    // store karne ke liye keys define karta hai.
    // ============================================================

    const KEYS = {
        pets: 'pawsPets',
        adoptions: 'pawsAdoptions',
        donations: 'pawsDonations',
        volunteers: 'pawsVolunteers',
        messages: 'pawsMessages',
        favorites: 'pawsFavorites',
        newsletter: 'pawsNewsletter',
        paymentSettings: 'pawsPaymentSettings'
    };


    // ============================================================
    // Default Pets Data
    // ------------------------------------------------------------
    // Agar LocalStorage me pets ka data available nahi hai,
    // to ye default pets automatically add honge.
    // ============================================================

    const defaults = [

        {
            id: 'milo',
            name: 'Milo',
            species: 'cat',
            breed: 'Domestic Shorthair',
            age: '2 years',
            gender: 'Male',
            size: 'small',
            location: 'Bhavnagar',
            description:
                'Curious, agile and affectionate. Milo loves toys and sunny windowsills.',
            bio:
                'Milo was rescued as a kitten and is ready for a caring family.',
            img: 'images/gallery2.jpg',
            tag: 'Curious',
            vaccinated: true,
            health: 'Healthy',
            status: 'Available'
        },

        {
            id: 'rocky',
            name: 'Rocky',
            species: 'dog',
            breed: 'Indie Mix',
            age: '3 years',
            gender: 'Male',
            size: 'large',
            location: 'Bhavnagar',
            description:
                'Energetic and friendly, perfect for an active family.',
            bio:
                'Rocky recovered after emergency treatment and is now energetic and ready for a loving home.',
            img: 'images/dog.jpg',
            tag: 'Energetic',
            vaccinated: true,
            health: 'Healthy',
            status: 'Available'
        },

        {
            id: 'charlie',
            name: 'Charlie',
            species: 'dog',
            breed: 'Indie',
            age: '4 years',
            gender: 'Male',
            size: 'medium',
            location: 'Bhavnagar',
            description:
                'Calm, loyal and great with children.',
            bio:
                'Charlie made a full recovery after rescue and loves people.',
            img: 'images/gallery1.jpg',
            tag: 'Loyal',
            vaccinated: true,
            health: 'Healthy',
            status: 'Available'
        },

        {
            id: 'hope',
            name: 'Hope',
            species: 'cat',
            breed: 'Domestic',
            age: '2 years',
            gender: 'Female',
            size: 'medium',
            location: 'Bhavnagar',
            description:
                'Affectionate and gentle, enjoys quiet companionship.',
            bio:
                'Hope survived a severe illness and is now healthy and affectionate.',
            img: 'images/gallery3.jpg',
            tag: 'Affectionate',
            vaccinated: true,
            health: 'Healthy',
            status: 'Available'
        },

        {
            id: 'simba',
            name: 'Simba',
            species: 'dog',
            breed: 'Indie Mix',
            age: '5 years',
            gender: 'Male',
            size: 'large',
            location: 'Bhavnagar',
            description:
                'A gentle giant who enjoys space and other dogs.',
            bio:
                'Simba is protective, gentle and wonderful with other dogs.',
            img: 'images/gallery4.jpg',
            tag: 'Protective',
            vaccinated: true,
            health: 'Healthy',
            status: 'Available'
        },

        {
            id: 'coco',
            name: 'Coco',
            species: 'other',
            breed: 'Rabbit',
            age: '1 year',
            gender: 'Female',
            size: 'small',
            location: 'Bhavnagar',
            description:
                'Friendly rabbit who loves fresh greens.',
            bio:
                'Coco is a friendly rescued rabbit looking for a safe home.',
            img: 'images/gallery5.jpg',
            tag: 'Friendly',
            vaccinated: false,
            health: 'Healthy',
            status: 'Available'
        },

        {
            id: 'tommy',
            name: 'Tommy',
            species: 'dog',
            breed: 'Indie',
            age: '2 years',
            gender: 'Male',
            size: 'small',
            location: 'Bhavnagar',
            description:
                'Cheerful and social little dog.',
            bio:
                'Tommy adores other dogs and is looking for his forever family.',
            img: 'images/gallery6.jpg',
            tag: 'Cheerful',
            vaccinated: true,
            health: 'Healthy',
            status: 'Available'
        }

    ];


    // ============================================================
    // Resolve Storage Key
    // ------------------------------------------------------------
    // Callers (app.js, admin.js) use short collection names like
    // 'pets' / 'adoptions'. The actual LocalStorage keys are the
    // prefixed ones in KEYS ('pawsPets' / 'pawsAdoptions' etc.),
    // which is what seed()/reset() read and write.
    //
    // Without this translation, getData('adoptions') and
    // setData('adoptions', ...) would silently read/write a plain
    // 'adoptions' LocalStorage key that seed()/reset() never touch,
    // instead of the real 'pawsAdoptions' key. That's exactly what
    // was breaking the adoption flow (and every other collection).
    //
    // If a caller already passes an actual prefixed key (or some
    // other custom key), it's returned unchanged.
    // ============================================================

    function resolveKey(key) {
        return KEYS[key] || key;
    }


    // ============================================================
    // Safely Get Data
    // ------------------------------------------------------------
    // LocalStorage se data read karta hai.
    // Agar data invalid ho ya error aaye to fallback return karta hai.
    // ============================================================

    function safeGet(key, fallback) {
        try {
            const v = localStorage.getItem(key);

            return v === null
                ? fallback
                : JSON.parse(v);

        } catch (e) {
            return fallback;
        }
    }


    // ============================================================
    // Get Data
    // ------------------------------------------------------------
    // Kisi bhi collection ka data LocalStorage se return karta hai.
    // ============================================================

    function getData(key) {
        return safeGet(resolveKey(key), []);
    }


    // ============================================================
    // Set Data
    // ------------------------------------------------------------
    // Data ko LocalStorage me save/update karta hai.
    // ============================================================

    function setData(key, data) {
        localStorage.setItem(resolveKey(key), JSON.stringify(data));

        return data;
    }


    // ============================================================
    // Generate Unique ID
    // ------------------------------------------------------------
    // New records ke liye unique ID generate karta hai.
    // ============================================================

    function id() {
        return (
            'id-' +
            Date.now().toString(36) +
            '-' +
            Math.random().toString(36).slice(2, 7)
        );
    }


    // ============================================================
    // Add Data
    // ------------------------------------------------------------
    // Kisi collection me new record add karta hai.
    // ============================================================

    function addData(key, item) {
        const a = getData(key);

        a.push(item);

        setData(key, a);

        return item;
    }


    // ============================================================
    // Update Data
    // ------------------------------------------------------------
    // Existing record ko ID ke basis par update karta hai.
    // ============================================================

    function updateData(key, itemId, updates) {
        const a = getData(key);

        const i = a.findIndex(
            x => String(x.id) === String(itemId)
        );

        // Agar record nahi mila to null return karega.
        if (i < 0) {
            return null;
        }

        // Existing data ke saath new updates merge karta hai.
        a[i] = Object.assign({}, a[i], updates);

        setData(key, a);

        return a[i];
    }


    // ============================================================
    // Delete Data
    // ------------------------------------------------------------
    // ID ke basis par record delete karta hai.
    // ============================================================

    function deleteData(key, itemId) {

        setData(
            key,
            getData(key).filter(
                x => String(x.id) !== String(itemId)
            )
        );

    }


    // ============================================================
    // Seed Default Data
    // ------------------------------------------------------------
    // First time website open hone par default data create karta hai.
    //
    // Pets ke liye default pet list use hoti hai.
    // Baaki collections initially empty rakhe jaate hain.
    // ============================================================

    function seed() {

        // Pets data exist nahi karta to default pets add karo.
        if (localStorage.getItem(KEYS.pets) === null) {
            setData(KEYS.pets, defaults);
        }

        // Adoptions, donations, volunteers aur messages
        // ke liye empty arrays create karo.
        [
            'adoptions',
            'donations',
            'volunteers',
            'messages'
        ].forEach(k => {

            if (localStorage.getItem(KEYS[k]) === null) {
                setData(KEYS[k], []);
            }

        });

        // Favorites ke liye empty array.
        if (localStorage.getItem(KEYS.favorites) === null) {
            setData(KEYS.favorites, []);
        }

        // Donation/payment settings. Admin panel se editable hain.
        if (localStorage.getItem(KEYS.paymentSettings) === null) {
            setData(KEYS.paymentSettings, {
                organizationName: 'Paws of Hope',
                phone: '+91 99232 45678',
                email: 'pawsofhope@gmail.com',
                bankName: 'Your Bank Name',
                accountName: 'Paws of Hope',
                accountNumber: 'XXXXXXXXXXXX',
                ifsc: 'XXXX0000000',
                upiId: 'pawsofhope@upi'
            });
        }

    }


    // ============================================================
    // Reset Data
    // ------------------------------------------------------------
    // Website ka saara stored data delete karta hai
    // aur phir default data dobara create karta hai.
    // ============================================================

    function reset() {

        Object.values(KEYS).forEach(
            k => localStorage.removeItem(k)
        );

        seed();
    }


    // ============================================================
    // Public PawsStore Object
    // ------------------------------------------------------------
    // Ye functions aur data baaki JavaScript files ko available
    // karata hai.
    //
    // Example:
    // PawsStore.getData('pets')
    // PawsStore.addData('donations', data)
    // PawsStore.updateData(...)
    // ============================================================

    window.PawsStore = {
        KEYS,
        defaults,
        getData,
        setData,
        addData,
        updateData,
        deleteData,
        id,
        seed,
        reset,
        safeGet
    };


    // ============================================================
    // Initialize Store
    // ------------------------------------------------------------
    // Website load hote hi required default data create/check karta hai.
    // ============================================================

    seed();

})();