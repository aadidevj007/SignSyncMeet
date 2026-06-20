# Voice & Sign Recognition Troubleshooting Guide

## Microphone Cannot Be Accessed

### Common Causes and Solutions

#### 1. Not Using HTTPS (Required by Browsers)
**Problem:** Browsers require HTTPS (or localhost) to access media devices for security reasons.

**Solution:**
- Use `https://` instead of `http://`
- For local development, use `http://localhost` (localhost is exempt from HTTPS requirement)
- If deploying, ensure your hosting provider provides SSL certificates (e.g., Vercel, Netlify)

**How to check:**
- Look at the browser address bar - it should show a lock icon (🔒) or "Secure"
- Check the browser console for "SecurityError" messages

#### 2. Permission Previously Denied
**Problem:** You previously clicked "Block" when the browser asked for microphone/camera access.

**Solution:**
1. Click the lock icon (🔒) or camera icon in the browser's address bar
2. Select "Site settings" or "Permissions"
3. Find "Microphone" and "Camera" settings
4. Change from "Block" to "Allow"
5. Refresh the page

**Browser-specific steps:**
- **Chrome/Edge:** Click lock icon → Site settings → Microphone/Camera → Allow
- **Firefox:** Click lock icon → More information → Permissions → Microphone/Camera → Allow
- **Safari:** Safari → Settings → Websites → Microphone/Camera → Allow

#### 3. Another Application Is Using the Microphone
**Problem:** Another application (Zoom, Teams, Meet, Discord, etc.) is using your microphone.

**Solution:**
1. Close other video conferencing applications
2. Check Windows Settings → Privacy → Microphone/Camera for app permissions
3. Restart your browser
4. Try again after closing conflicting applications

**Windows:**
- Settings → Privacy → Microphone → Check which apps have access
- Settings → Privacy → Camera → Check which apps have access

**macOS:**
- System Preferences → Security & Privacy → Microphone/Camera → Check app permissions

#### 4. Iframe Cross-Origin Issues
**Problem:** The page is embedded in an iframe without proper permissions.

**Solution:**
- Add `allow="camera;microphone"` attribute to the iframe:
  ```html
  <iframe src="..." allow="camera;microphone"></iframe>
  ```
- Ensure the iframe and parent page are on the same origin or properly configured for cross-origin access

#### 5. Browser Not Supported
**Problem:** Older browsers or browsers without getUserMedia support.

**Solution:**
- Use the latest version of Chrome, Edge, Firefox, or Safari
- Check browser compatibility: https://caniuse.com/stream

---

## Sign Model Missing

### Problem
The sign language detection model is not found at the expected path.

### Solution

1. **Check Model Path:**
   - Ensure the TFJS model exists at: `/public/models/tfjs_landmark_model/sign_detector/model.json`
   - Verify the file structure:
     ```
     apps/frontend/public/models/tfjs_landmark_model/sign_detector/
       ├── model.json
       ├── weights.bin (or weight files)
       └── class_names.json (optional)
     ```

2. **If Model is Missing:**
   - The app will fall back to template matching (works for basic signs)
   - Voice captions will still work
   - To use TFJS model, export your trained model and place it in the correct directory

3. **Check Browser Console:**
   - Look for 404 errors when loading the model
   - Check Network tab in DevTools for failed requests

4. **Model Export:**
   - If you have a trained model, export it using TensorFlow.js converter
   - Place the exported files in the public directory

---

## MediaPipe WASM Blocked by CSP

### Problem
Content Security Policy (CSP) is blocking MediaPipe WASM files.

### Solution

1. **Update CSP Headers:**
   Add to your `next.config.js` or server headers:
   ```javascript
   headers: [
     {
       source: '/:path*',
       headers: [
         {
           key: 'Content-Security-Policy',
           value: "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.jsdelivr.net; worker-src 'self' blob:;"
         }
       ]
     }
   ]
   ```

2. **For Next.js:**
   Update `next.config.js`:
   ```javascript
   module.exports = {
     async headers() {
       return [
         {
           source: '/:path*',
           headers: [
             {
               key: 'Content-Security-Policy',
               value: "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.jsdelivr.net; worker-src 'self' blob:;"
             }
           ]
         }
       ]
     }
   }
   ```

3. **Alternative: Use Local WASM Files:**
   - Download MediaPipe WASM files
   - Serve them from your public directory
   - Update MediaPipe configuration to use local paths

---

## Voice-to-Text Not Working

### Problem
Voice captions are not appearing.

### Solutions

1. **Check Microphone Access:**
   - Follow the microphone troubleshooting steps above
   - Ensure you're not muted in the meeting

2. **Check OpenAI API Key:**
   - Verify `WHISPER_API_KEY` or `OPENAI_API_KEY` is set in backend `.env`
   - Check backend logs for API errors
   - Ensure the API key has sufficient credits

3. **Check Backend ASR Route:**
   - Verify `/api/asr` endpoint is accessible
   - Check browser Network tab for failed requests
   - Review backend logs for errors

4. **Check Language Support:**
   - OpenAI Whisper supports: en, ta, ml, te
   - Ensure the language code matches supported languages

5. **Check Audio Format:**
   - Browser should send `audio/webm;codecs=opus`
   - If not supported, falls back to `audio/webm` or `audio/mp4`
   - Check browser console for MediaRecorder errors

---

## Sign-to-Text Not Working

### Problem
Sign language captions are not appearing.

### Solutions

1. **Check Camera Access:**
   - Follow the camera troubleshooting steps above
   - Ensure video is enabled in the meeting

2. **Check Model Status:**
   - Look for "Sign model: Ready/Loading/Missing" status indicator
   - If missing, check model path (see "Sign Model Missing" above)

3. **Check Hand Detection:**
   - Ensure hands are visible in the camera view
   - Check for green bounding boxes around detected hands
   - Ensure good lighting and clear hand visibility

4. **Check Template Matching:**
   - Templates are loaded from `/public/models/templates/`
   - Check browser console for template loading errors
   - Verify templates exist: `alphabets.json`, `words.json`, `sentences.json`

5. **Check Confidence Thresholds:**
   - Lower thresholds in `templateMatching.ts` if signs aren't detected
   - Check console logs for match acceptance/rejection reasons

---

## General Debugging Tips

1. **Open Browser DevTools:**
   - Press F12 or Right-click → Inspect
   - Check Console tab for errors
   - Check Network tab for failed requests

2. **Check Browser Console:**
   - Look for error messages with specific error codes
   - Check for permission-related errors
   - Look for model loading errors

3. **Test in Different Browsers:**
   - Chrome/Edge (recommended)
   - Firefox
   - Safari (macOS)

4. **Check Network Connectivity:**
   - Ensure stable internet connection for server ASR
   - Check if API endpoints are accessible

5. **Clear Browser Cache:**
   - Clear cache and cookies
   - Try incognito/private mode
   - Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

---

## Still Having Issues?

1. **Check Backend Logs:**
   - Review server console for errors
   - Check API response codes
   - Verify environment variables

2. **Check Frontend Logs:**
   - Review browser console for errors
   - Check Network tab for failed requests
   - Verify component state

3. **Contact Support:**
   - Provide browser console logs
   - Include error messages
   - Specify browser and OS version

