# ₿ Bitbucks (BTB)

A browser-based virtual currency and digital wallet simulator built with vanilla HTML, CSS, and JavaScript. Users can register email accounts, mine Bitbucks, track simulated USD exchange rates, and transfer funds to other registered emails.

## ✨ Features

- **Email Account System:** Register and sign in with an email and password to manage individual wallets.
- **Starter Bonus:** Every new account automatically receives **100.00 BTB** upon signup.
- **Block Mining:** Click the miner to hash blocks and earn **+15.00 BTB** per verified block.
- **Peer-to-Peer Transfers:** Send BTB directly to another user's email address with automatic balance and ledger updates.
- **Live Market Ticker:** Simulates real-time USD conversion rate fluctuations and calculates total portfolio value.
- **Persistent Storage:** Saves all user accounts, balances, and transaction histories locally via `localStorage`.

## 📁 Project Structure

```text
bitbucks/
├── index.html   # App layout, auth forms, and wallet dashboard
├── style.css    # Dark-mode UI styling and responsive grid
├── script.js    # Account state, mining logic, transfers, and ticker
├── LICENSE      # MIT License
└── README.md    # Project documentation
```

## 🚀 Getting Started

1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser (or deploy the folder to **GitHub Pages**).
3. Click **Create one** on the login screen to register your first email wallet.

> **Note:** Because Bitbucks uses browser `localStorage`, accounts and transfers are stored locally on the device and browser you are using.

## 📜 License

This project is licensed under the [MIT License](LICENSE).
