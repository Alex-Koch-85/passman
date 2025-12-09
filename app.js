let masterKey = null;
let vault = null;

const ITERATIONS = 200000;

document.getElementById("unlock").onclick = async () => {
    const pw = document.getElementById("master").value;
    if (!pw) return;

    const salt = loadSalt() || createSalt();
    masterKey = await deriveKey(pw, salt);

    const ciphertext = loadVault();

    if (!ciphertext) {
        // first-time init
        vault = { entries: [] };
        await saveEncryptedVault();
        showVault();
        return;
    }

    try {
        const plain = await decrypt(ciphertext, masterKey);
        vault = JSON.parse(plain);
        showVault();
    } catch (e) {
        document.getElementById("status").textContent = "Wrong password.";
    }
};


// -------- UI ---------

function showVault() {
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("vault-view").classList.remove("hidden");
    renderEntries();
}

function renderEntries() {
    const list = document.getElementById("entry-list");
    list.innerHTML = "";

    vault.entries.forEach((entry, index) => {
        const li = document.createElement("li");

        li.innerHTML = `
            <strong>${entry.name}</strong><br>
            User: <span id="user-${index}">${entry.username}</span><br>
            <span id="pw-${index}" style="display:none;">Passwort: ${entry.password}</span><br>

            <button class="show-btn" data-index="${index}">Show</button>
            <button class="copy-btn" data-index="${index}">Copy</button>
            <button class="edit-btn" data-index="${index}">Edit</button>
            <button class="delete-btn" data-index="${index}">Delete</button>
        `;

        list.appendChild(li);
    });

    // Show/Hide Passwort
    document.querySelectorAll(".show-btn").forEach(btn => {
        btn.onclick = () => {
            const idx = btn.dataset.index;
            const span = document.getElementById(`pw-${idx}`);
            if (span.style.display === "none") {
                span.style.display = "inline";
                btn.textContent = "Hide";
            } else {
                span.style.display = "none";
                btn.textContent = "Show";
            }
        };
    });

    // Copy Passwort
    document.querySelectorAll(".copy-btn").forEach(btn => {
        btn.onclick = async () => {
            const idx = btn.dataset.index;
            const entry = vault.entries[idx];
            await navigator.clipboard.writeText(entry.password);
            btn.textContent = "Copied!";
            setTimeout(() => btn.textContent = "Copy", 1500);
        };
    });

    // Edit Entry
    document.querySelectorAll(".edit-btn").forEach(btn => {
        btn.onclick = async () => {
            const idx = btn.dataset.index;
            const entry = vault.entries[idx];

            const newUsername = prompt("Username:", entry.username);
            if (newUsername === null) return; // Cancel

            const newPassword = prompt("Password:", entry.password);
            if (newPassword === null) return; // Cancel

            entry.username = newUsername;
            entry.password = newPassword;

            await saveEncryptedVault();
            renderEntries();
        };
    });

    // Delete Entry
    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.onclick = async () => {
            const idx = btn.dataset.index;
            if (!confirm(`Delete entry "${vault.entries[idx].name}"?`)) return;

            vault.entries.splice(idx, 1);
            await saveEncryptedVault();
            renderEntries();
        };
    });
}
// ----- Add Entry -----

document.getElementById("add-entry-btn").onclick = () => {
    document.getElementById("entry-form").classList.remove("hidden");
};

document.getElementById("entry-cancel").onclick = () => {
    document.getElementById("entry-form").classList.add("hidden");
};

document.getElementById("entry-save").onclick = async () => {
    const name = document.getElementById("entry-name").value;
    const username = document.getElementById("entry-username").value;
    const password = document.getElementById("entry-password").value;

    if (!name) return;

    vault.entries.push({ name, username, password });

    await saveEncryptedVault();
    renderEntries();

    document.getElementById("entry-form").classList.add("hidden");
    document.getElementById("entry-name").value = "";
    document.getElementById("entry-username").value = "";
    document.getElementById("entry-password").value = "";
};


// ----- Lock -----

document.getElementById("lock").onclick = () => {
    masterKey = null;
    vault = null;

    document.getElementById("vault-view").classList.add("hidden");
    document.getElementById("login-view").classList.remove("hidden");
};


// -------- Storage + Crypto --------

async function saveEncryptedVault() {
    const text = JSON.stringify(vault);
    const cipher = await encrypt(text, masterKey);
    saveVault(cipher);
}

async function deriveKey(password, salt) {
    const enc = new TextEncoder();

    const pwKey = await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: ITERATIONS,
            hash: "SHA-256"
        },
        pwKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function encrypt(data, key) {
    const enc = new TextEncoder();
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        key,
        enc.encode(data)
    );

    const buffer = new Uint8Array(iv.byteLength + ciphertext.byteLength);
    buffer.set(iv, 0);
    buffer.set(new Uint8Array(ciphertext), iv.byteLength);

    return btoa(String.fromCharCode(...buffer));
}

async function decrypt(b64, key) {
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const iv = bytes.slice(0, 12);
    const ct = bytes.slice(12);

    const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv },
        key,
        ct
    );

    return new TextDecoder().decode(plain);
}
