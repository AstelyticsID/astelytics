# Face Recognition API adapter

All inference goes through `faceRecognitionApi.ts`. Without an endpoint the browser waits about 280ms and returns explicitly illustrative examples, not image-derived biometrics. Images and session logs are held only in React state.

Set `FACE_API_URL` (server configuration) or the public build-time `VITE_FACE_API_URL` to a full HTTPS endpoint. **Use `FACE_API_KEY` as a server secret, never `VITE_FACE_API_KEY`**: VITE variables are included in browser bundles. The proxy sends the private credential as an Authorization bearer header and accepts only validated image data. The per-instance request throttle is a defensive limit, not a distributed quota.

The integration contract is POST JSON:

```json
{"module":"FACE VERIFICATION","images":["data:image/jpeg;base64,...","data:image/jpeg;base64,..."],"threshold":80,"landmarks":5}
```

Supported module strings are the six inference tabs. A successful response uses the optional fields defined in `faceResultSchema` in `src/lib/face-sandbox.ts`: `faceCount`, `box` ([x,y,width,height], normalized 0–1), `points` (normalized coordinates), `quality`, `similarity`, `liveness` (scores 0–100), `risk`, `attributes`, and `hits` (id/name/score/camera/timestamp/enrolled). Return the fields relevant to the requested module; do not return an empty object. Adjust the proxy adapter once the external provider's actual contract is supplied. Provider failures are not silently replaced with successful demo results.

The result drawer abbreviates image base64 values and displays all remaining request fields and the validated response without credentials. Webcam streams stop on capture, close and unmount. Images are sent only after the visitor runs a check in external mode; they are never enrolled or saved by this app.