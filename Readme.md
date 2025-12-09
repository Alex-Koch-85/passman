# PassMan – Local Password Manager

**CS50 Final Project**

A simple, local password manager that stores all entries encrypted and runs entirely in the browser.
Encryption is done using **AES-GCM**, and the master key is derived from the master password using **PBKDF2**.

---

## 📌 Features

* **Login / Unlock** with a master password
* **Vault View**:

  * Display entries (Name + Username)
  * Show / Hide password
  * Copy password to clipboard
  * Add new entries
  * Edit entries (Username & Password)
  * Delete entries
* **Lock**: Vault can be locked → master key cleared from RAM, login screen shown
* **Storage**: Local via `localStorage`, encrypted

---

## ⚙️ Installation & Usage

1. **Clone the repository / download the files**
2. **Start a local server** (recommended):

```bash
cd /path/to/project
python3 -m http.server 8000
```

3. **Open your browser** and go to:

```
http://localhost:8000/index.html
```

4. **Enter your master password** → click “Unlock”
5. Use the vault: view, add, edit, delete entries
6. Lock the vault: click “Lock” → master key cleared, login view reappears

> ⚠️ Note:
> Opening the app via `file://` may create a separate LocalStorage area.
> This can result in separate vaults. For consistent use, **always run via a local server**.

---

## 🔐 Technical Details

* **Master Key**: derived via PBKDF2 from master password + salt
* **Salt**: 16 random bytes, stored in LocalStorage (`vault_salt`)
* **Vault Data**: JSON object (`vault.entries`) encrypted with AES-GCM (`vault_cipher`)
* **Storage**: All data in `localStorage`, Base64 encoded
* **Client-side only**: No data leaves the browser → maximum local security

**Unlock process:**

1. Master password + Salt → PBKDF2 → Master Key
2. Master Key → decrypt vault (AES-GCM)
3. Vault rendered as JS object (list, buttons, etc.)

**Saving / modifying entries:**

1. Modify JS object (`vault.entries`)
2. `JSON.stringify` → string
3. Encrypt with Master Key → Base64
4. `localStorage.setItem("vault_cipher", ...)`

---

## 🖥️ Usage Concept (for CS50)

* **Server-based (`http://localhost:8000`) recommended**:

  * Stable LocalStorage → vault and salt are consistent
  * All features (Clipboard, WebCrypto) work reliably
* **file://** only for testing → risk of separate vaults, some features may be blocked

---

## 📂 File Structure

```
index.html       ← Main page
app.js           ← JS logic: login, vault, entries, encryption
storage.js       ← LocalStorage wrapper: save/load salt & vault
README.md        ← Project description
```

---

## ✅ Summary

PassMan is a **simple, secure, local password manager** that encrypts all entries and works entirely client-side.
The app demonstrates:

* Client-side encryption (AES-GCM + PBKDF2)
* Local state management (`localStorage`)
* CRUD functionality for passwords
* Clean UI concept for CS50

> Master password + Salt → deterministic key → secure encryption → vault only accessible in browser.
