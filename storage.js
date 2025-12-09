function loadSalt() {
    const b64 = localStorage.getItem("vault_salt");
    return b64 ? Uint8Array.from(atob(b64), c => c.charCodeAt(0)) : null;
}

function createSalt() {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    localStorage.setItem("vault_salt", btoa(String.fromCharCode(...salt)));
    return salt;
}

function saveVault(b64cipher) {
    localStorage.setItem("vault_cipher", b64cipher);
}

function loadVault() {
    return localStorage.getItem("vault_cipher");
}
