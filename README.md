# Yohaku

Yohaku is a journalling app that keeps your own words. It asks one question, shows you exactly which past entry the question came from, and lets you decide whether to save a cleaned up page. The original answer is always kept.

The name is Japanese for blank space or margin: room left on purpose.

I built it because most AI journalling apps rewrite you. They summarise, interpret and give advice. I wanted the opposite. The app never writes on your behalf, and every question it asks can be traced back to something you said.

## How it works

You speak or type an answer. Audio stays on the phone while recording, and only Stop starts processing. Cancel deletes it.

Pages, originals, drafts and settings are encrypted with AES-256-GCM before they're stored. The key lives in the phone's secure storage. There's no account, analytics, ads, backup or sync.

Any page can be left out of future questions without deleting it. Exports are plain text or JSON, and the app warns you they leave encryption behind.

## How it was built

I built Yohaku through several versions with my agents, using [AppForge](https://github.com/themateusmoura1/app-forge): a builder agent writes it and a separate reviewer agent checks it before it reaches me. This is the cleanest version.

## Run it

Expo SDK 54, runs in Expo Go.

```bash
npm install
npx expo start --tunnel
```

No credentials are built into the app. Transcription needs a server, set with `EXPO_PUBLIC_YOHAKU_API_URL`.

## Checks

```bash
npm run typecheck
npm test
```

Made up review entries load only in a development build with `EXPO_PUBLIC_REVIEW_FIXTURES=1`.
