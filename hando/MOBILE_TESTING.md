# Mobile App Testing Guide

## 📱 Current Configuration

### API Configuration (`src/config/api.ts`)
- **Android Emulator**: `http://10.0.2.2:8000` ✅
- **Android Physical Device**: `http://192.168.1.120:8000` (commented out)
- **iOS Simulator**: `http://localhost:8000` ✅
- **iOS Physical Device**: `http://192.168.1.120:8000` (commented out)

---

## 🤖 Android Testing

### Run on Android Emulator
```powershell
# Start Metro bundler
npm start

# In another terminal, run Android app
npm run android
```

### Run on Physical Android Device

1. **Update API config** (`src/config/api.ts`):
   ```typescript
   if (Platform.OS === 'android') {
     // For Physical Device: Use actual IP address
     return `http://192.168.1.120:8000`;
   }
   ```

2. **Connect device via USB** and enable USB debugging

3. **Run app**:
   ```powershell
   npm run android
   ```

4. **Ensure device and computer are on same Wi-Fi network**

---

## 🍎 iOS Testing

### Run on iOS Simulator
```powershell
# Install pods (first time only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# In another terminal, run iOS app
npm run ios
```

### Run on Physical iOS Device

1. **Update API config** (`src/config/api.ts`):
   ```typescript
   if (Platform.OS === 'ios') {
     // For iOS Physical Device
     return `http://192.168.1.120:8000`;
   }
   ```

2. **Open Xcode**:
   ```powershell
   cd ios
   open hando.xcworkspace
   ```

3. **Select your device** in Xcode and run

4. **Ensure device and computer are on same Wi-Fi network**

---

## 🔧 Quick Setup for Physical Devices

### Option 1: Update API Config (Recommended)
Edit `src/config/api.ts` and uncomment the IP address lines for physical devices.

### Option 2: Use Environment Variable
Create a `.env` file or use environment-based config.

---

## ✅ Pre-requisites

### Android
- ✅ Android Studio installed
- ✅ Android SDK configured
- ✅ Emulator or physical device connected
- ✅ Backend running on `http://localhost:8000`

### iOS
- ✅ Xcode installed (Mac only)
- ✅ CocoaPods installed (`sudo gem install cocoapods`)
- ✅ iOS Simulator or physical device
- ✅ Backend running on `http://localhost:8000`

---

## 🐛 Troubleshooting

### Android Emulator Can't Connect to Backend
- ✅ Already fixed: Using `10.0.2.2:8000` for emulator
- If still not working, check backend is running: `http://localhost:8000`

### Physical Device Can't Connect
1. Check device and computer are on **same Wi-Fi network**
2. Verify backend is accessible: Open `http://192.168.1.120:8000` in device browser
3. Check Windows Firewall allows port 8000
4. Update `LOCAL_IP` in `api.ts` if your IP changed

### Build Errors
```powershell
# Clean and rebuild
cd android
./gradlew clean
cd ..
npm run android
```

---

## 📝 Current Status

- ✅ Android Emulator: Configured (`10.0.2.2:8000`)
- ✅ iOS Simulator: Configured (`localhost:8000`)
- ⚠️ Physical Devices: Need to uncomment IP address in `api.ts`

---

## 🚀 Quick Commands

```powershell
# Android Emulator
npm run android

# iOS Simulator  
npm run ios

# Start Metro with cache reset
npm start -- --reset-cache

# Check backend status
powershell -ExecutionPolicy Bypass -File check-backend.ps1
```

