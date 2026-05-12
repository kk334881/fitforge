# FitForge — Technology Stack

## Decision Summary

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | React Native (bare workflow) | iOS + Android from one codebase; bare gives access to native modules needed for HealthKit, SQLCipher |
| Expo SDK | Expo modules (not managed workflow) | Use `expo-camera`, `expo-notifications`, `expo-file-system`, etc. without being locked to Expo Go |
| Navigation | React Navigation v7 | Industry standard; stack + tabs + modals; well-maintained |
| State | Zustand | Minimal boilerplate; no provider pyramid; easy to slice by domain |
| Local DB | expo-sqlite (+ SQLCipher for encryption) | First-party Expo module; SQLCipher adds AES-256 encryption |
| Auth | @react-native-google-signin/google-signin | Native Google Sign-In experience on both platforms |
| Secure storage | react-native-keychain | Uses iOS Secure Enclave / Android Keystore for tokens & DB key |
| Sync | Google Drive REST API (via fetch) | User owns data; drive.file scope only; no custom server |
| AI | Anthropic Claude API (claude-sonnet-4-6) | Claude available for physio planning and workout generation |
| Health (iOS) | react-native-health | HealthKit integration |
| Health (Android) | react-native-google-fit | Google Fit integration |
| Camera | expo-camera | Photo capture during workouts and for progress photos |
| File system | expo-file-system | Photo storage management |
| Notifications | expo-notifications | Local push for reminders, rest timers |
| Screen wake lock | expo-keep-awake | Keep screen on during active workout |
| Styling | StyleSheet + React Native Reanimated | Native performance animations |
| Charts | Victory Native | Well-maintained RN-native charting; alternatives: react-native-gifted-charts |
| Icons | @expo/vector-icons (Ionicons + MaterialCommunityIcons) | Included with Expo, covers all needed icons |
| Form handling | React Hook Form | Performant; minimal re-renders; good for onboarding forms |
| Date/time | date-fns | Tree-shakeable; no Moment.js bloat |
| Crypto | expo-crypto + Web Crypto API | AES-256-GCM for Drive file encryption |
| HTTP client | Native `fetch` | No Axios needed; fetch is sufficient |
| Testing | Jest + React Native Testing Library | Standard RN testing stack |
| E2E | Maestro | Simplest E2E for mobile; no Detox complexity for v1 |
| CI/CD | Expo EAS Build | Cloud builds for iOS + Android; OTA updates |
| Analytics | None in Phase 1 | Privacy commitment; add opt-in later |

---

## Dependencies List

### Core

```json
{
  "dependencies": {
    "react": "18.x",
    "react-native": "0.76.x",
    "expo": "~52.x",

    "@react-navigation/native": "^7.0.0",
    "@react-navigation/native-stack": "^7.0.0",
    "@react-navigation/bottom-tabs": "^7.0.0",

    "zustand": "^5.0.0",
    "immer": "^10.0.0",

    "expo-sqlite": "~15.x",
    "@react-native-google-signin/google-signin": "^13.0.0",
    "react-native-keychain": "^9.0.0",

    "expo-camera": "~16.x",
    "expo-file-system": "~18.x",
    "expo-notifications": "~0.29.x",
    "expo-keep-awake": "~14.x",
    "expo-crypto": "~14.x",
    "expo-image-manipulator": "~13.x",
    "expo-image-picker": "~16.x",

    "react-native-health": "^1.21.0",
    "react-native-google-fit": "^0.22.0",

    "victory-native": "^40.0.0",
    "react-native-reanimated": "~3.16.x",
    "react-native-gesture-handler": "~2.20.x",

    "react-hook-form": "^7.54.0",
    "date-fns": "^4.1.0",
    "@expo/vector-icons": "^14.0.4"
  }
}
```

### Dev

```json
{
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/react": "~18.3.0",
    "@types/react-native": "^0.73.0",
    "jest": "^29.0.0",
    "@testing-library/react-native": "^12.0.0",
    "eslint": "^8.0.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "prettier": "^3.0.0"
  }
}
```

---

## Platform-Specific Notes

### iOS

- HealthKit requires `NSHealthShareUsageDescription` and `NSHealthUpdateUsageDescription` in `Info.plist`
- Camera requires `NSCameraUsageDescription`
- Photo library requires `NSPhotoLibraryUsageDescription`
- Google Sign-In requires `URL Scheme` with reversed client ID
- Minimum deployment target: iOS 16.0
- SQLCipher works via C library linked at build time (handled by the package)

### Android

- Minimum SDK: 26 (Android 8)
- Target SDK: 35
- Google Sign-In configured via `google-services.json` (from Firebase Console — no Firebase services used, just the configuration file for Google Auth)
- Google Fit requires `com.google.android.gms:play-services-fitness` dependency
- Camera: `CAMERA` permission in manifest
- Background work: WorkManager for sync tasks when app is backgrounded
- `android:largeHeap="true"` for photo processing

---

## Build & Release

### EAS Build Configuration (`eas.json`)

```json
{
  "cli": { "version": ">= 10.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "APPLE_ID",
        "ascAppId": "APP_STORE_CONNECT_APP_ID"
      },
      "android": {
        "serviceAccountKeyPath": "./google-play-key.json",
        "track": "production"
      }
    }
  }
}
```

### OTA Updates

- EAS Update used for JS-layer fixes (does not require store review)
- Native module changes always require a new build
- Update channels: `development`, `staging`, `production`

---

## Environment Variables

```
# .env (not committed)
GOOGLE_WEB_CLIENT_ID=...          # From Google Cloud Console
GOOGLE_IOS_CLIENT_ID=...
GOOGLE_ANDROID_CLIENT_ID=...
ANTHROPIC_API_KEY=...             # Claude API key
EXERCISE_CATALOG_FEED_URL=...    # CDN URL for delta updates
```

Injected at build time via `expo-constants` and `app.config.js` `extra` field.

---

## Considered Alternatives

| Component | Alternative Considered | Why Rejected |
|-----------|----------------------|-------------|
| State | Redux Toolkit | Too much boilerplate for this app's complexity |
| State | Jotai | Good, but Zustand's slice pattern is better for domain separation |
| DB | WatermelonDB | Better for sync-heavy apps; overkill for local-first with Drive sync |
| DB | MMKV | Fast key-value but no relational queries; SQL is needed for workout history |
| Auth | Firebase Auth | Adds Firebase dependency; Google Sign-In directly is simpler |
| Backend | Supabase | Would require user trust for health data; privacy argument wins |
| Backend | Firebase Firestore | Same concern; adds cost |
| Charts | react-native-svg-charts | Unmaintained |
| Charts | Recharts | Web only |
| Styling | NativeWind (Tailwind) | Adds build complexity; StyleSheet is sufficient for this app |
| AI | OpenAI GPT-4o | Claude has better instruction-following for structured JSON output |
| Camera | react-native-camera | Deprecated; expo-camera is the maintained successor |
