# PassMan – Local Password Manager

**Version: 1.0**

**Created by: Alexander Koch**

**Github: https://github.com/Alex-Koch-85/**

**edX: Alex Koch (alexkochyt@gmail.com)**


**CS50 Final Project 2025**

A simple, local password manager that stores all entries in encrypted form and runs entirely in the browser.
Encryption is done using **AES-GCM**, and the master key is derived from the master password using **PBKDF2**.

---

## Features

* **Login / Unlock** with a master password
* **Vault View**:

  * Display entries (Name + Username)
  * Show / Hide password (default: password is hidden)
  * Copy password to clipboard (indicates successful copy with changed button text ("copied!") for a certain time)
  * Add new entries
  * Edit entries (Username & Password)
  * Delete entries
* **Lock**: Vault can be locked → master key cleared from RAM, login screen shown
* **Storage**: Local via `localStorage`, encrypted

---

## Installation & Usage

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
> Opening the app via `file://` directly in your browser without a server, may create a separate `localStorage` area.
> This can result in separate vaults. For consistent use, **always run via a local server**.

---

## Technical Details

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

## Usage Concept (for CS50)

* **Server-based (`http://localhost:8000`) recommended**:

  * Stable LocalStorage → vault and salt are consistent
  * All features (Clipboard, WebCrypto) work reliably
* **file://** only for testing → risk of separate vaults, some features may be blocked

---

## File Structure

```
index.html       ← Main page
app.js           ← JS logic: login, vault, entries, encryption
storage.js       ← LocalStorage wrapper: save/load salt & vault
README.md        ← Project description
```

---

### index.html

Displays a simple login view with a hidden vault view and a hidden entry form. Scripts app.js and storage.js are implemented via the `script src` tag.

### app.js

Main logic in JavaScript. Unlocking via a master password. This combined with a salt and PBKDF2 encryption algorithm creates a master key (200.000 iterations used). With this master key, the vault can be decrypted.
After that the UI logic hides the login view and removes the hidden tag from the vault view. A `renderEntries()` function renders the entries of the vault via li tags.
Every entry has a Name (for example Github) and a Username (login name) and the password. The password has the `display:none` style attribute, for safety reasons. But it can be shown through the show button.
The password can be copied to the clipboard (successful copy will be indicated by rendering a "copied!" text on the button for a short time period).
Every entry can be edited (username and/or password).
New entries can be added.
At the end you can lock (logout) the vault.
All those functionalities are implemented through separate functions (show/hide password, copy password, edit entry, delete entry, add entry and lock).

**Storage/Crypto**:
At the beginning I was considering using Argon2 with WASM.
But in the end I chose PBKDF2, becuase it's more pragmatic and easier to implement. It runs natively in the browser, there are no other dependencies and WebCrypto is running stable and safe.
Argon2 on the other hand would be more complex to implement, with more code, more dependencies and also more RAM usage (where it's restricted in the browser), which would be a performance trade-off.
For the scope and goals of a CS50 final project, PBKDF2 offers an excellent balance between security, simplicity, and browser compatibility.

### storage.js

Outsourced functions to create and load the salt and create and load the vault.

---

## Additional Features for the future

* Export function to be able to use the vault on different computers
* Account management, so that different persons with different accounts can use the program on the same computer
* Better encryption (perhaps Argon2(WASM)) so that it would be safer to also use for sensitive accounts like banking, etc.
* 2 factor authentication for sensitive passwords (like banking, google, etc)

---

## Summary

PassMan is a **simple, secure, local password manager** that encrypts all entries and works entirely client-side.
The app demonstrates:

* Client-side encryption (AES-GCM + PBKDF2)
* Local state management (`localStorage`)
* CRUD functionality for passwords
* Clean UI concept for CS50

> Master password + Salt → deterministic key → secure encryption → vault only accessible in browser.
