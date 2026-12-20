# ScamShield

AI-powered cyber safety assistant for Nepal.

Paste a suspicious message or upload a screenshot, and ScamShield tells you how likely it is to be a scam and why. It works in English, Nepali and Romanized Nepali, and the interface is kept simple for people who aren't technical.

## What it checks

- Fake eSewa, Khalti and mobile banking messages
- Fake NTC and Ncell offers
- Overseas job and visa offers
- Fake QR payment confirmations
- Customs or delivery charge scams
- Family impersonation asking for money

## How it works

1. You paste a message or upload a screenshot.
2. The app sends it to the Gemini API through a backend, so the API key is never exposed in the browser.
3. You get a result: **Likely Scam**, **Suspicious** or **Looks Safe**, with a short explanation.

A "Likely Scam" result normally needs two strong warning signs. One very strong sign, like a request for an OTP, PIN or password, is enough on its own.

## Privacy

- No account or login needed
- [Describe what you store, e.g. "Messages are not saved"]
- Requests are rate limited to prevent abuse

## Tech stack

- Frontend: [e.g. HTML, CSS, JavaScript]
- Backend: [e.g. Node.js / Python]
- AI: Google Gemini API
- Hosting: [Google Cloud Run, if deployed]

## Run it locally

```bash
git clone https://github.com/YOUR-USERNAME/scamshield.git
cd scamshield
```

1. Copy `.env.example` to `.env`
2. Put your Gemini API key in `.env`
3. Install dependencies: `[npm install / pip install -r requirements.txt]`
4. Start the app: `[npm start / python app.py]`
5. Open `http://localhost:[PORT]`

## Limitations

- ScamShield gives a risk estimate, not a guarantee. It can be wrong.
- If you've lost money or shared a password or OTP, contact your bank or the Nepal Police Cyber Bureau right away. [Add verified contact details here before publishing]

## Status

Early version, work in progress.

## Contributing

Ideas and bug reports are welcome. Open an issue.

## License

[MIT, if you're happy for others to reuse the code]
