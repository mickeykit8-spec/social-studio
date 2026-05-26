# Social Studio

A browser-based social media content generator that lets users upload images or videos, connect Google Drive through Google Picker, generate branded post creatives, and download image or short video outputs with trend-style captions.

## Features

- Upload local images and videos.
- Connect Google Drive using a Google API key and OAuth Client ID.
- Generate campaign captions and hashtags for Instagram, TikTok, LinkedIn, Facebook, YouTube Shorts, and X.
- Export static PNG creatives.
- Export short animated WebM creatives from the browser.
- Choose common social sizes including 4:5, 9:16, square, and 1.91:1.

## Run locally

```bash
npm start
```

Then open `http://localhost:4173`.

## Google Drive setup

To use Drive selection, create credentials in Google Cloud:

1. Enable the Google Picker API and Google Drive API.
2. Create an API key.
3. Create an OAuth 2.0 Web Client ID.
4. Add your deployed domain and local development URL to authorized JavaScript origins.
5. Paste the API key and client ID into the app's Google Drive setup section.

Local uploads and generated downloads work without Google credentials.
