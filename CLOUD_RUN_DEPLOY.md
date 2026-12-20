# ScamShield — Google Cloud Run Deployment Guide (Stage 5)

This guide walks you through deploying ScamShield to **Google Cloud Run** with strict cost controls:
- **Minimum instances = 0** (costs $0 when nobody is using it)
- **Small maximum instances = 2** (prevents run-away traffic costs)
- **Concurrency = 80**
- **Anonymous rate limiting & daily cap** built-in

---

## Pre-requisites (All Free)
1. Install the [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) if not already installed.
2. Log in with your Google account:
   ```powershell
   gcloud auth login
   ```
3. Set your active Google Cloud Project:
   ```powershell
   gcloud config set project YOUR_PROJECT_ID
   ```

---

## Step 1: Deploy with Cost-Safe Settings

Run this single command in PowerShell from the `c:\Projects\ScamShield` folder:

```powershell
gcloud run deploy scamshield `
  --source . `
  --region asia-south1 `
  --platform managed `
  --allow-unauthenticated `
  --min-instances 0 `
  --max-instances 2 `
  --memory 512Mi `
  --cpu 1 `
  --concurrency 80 `
  --set-env-vars "GEMINI_API_KEY=YOUR_GEMINI_API_KEY,GLOBAL_DAILY_CAP=200"
```

> [!NOTE]
> - `--region asia-south1` (Mumbai) gives the lowest latency for users in Nepal.
> - `--min-instances 0` ensures your server scales completely down to zero when idle, consuming no compute costs.
> - `--max-instances 2` places an absolute ceiling on scale.

---

## Step 2: Testing After Deployment
Once deployed, Google Cloud Run gives you a live secure HTTPS URL (e.g. `https://scamshield-xyz-as.a.run.app`).

1. Open the URL on your mobile phone or desktop browser.
2. Check `/api/health` to confirm the backend is running.
3. Test a sample message to verify end-to-end AI safety analysis.
