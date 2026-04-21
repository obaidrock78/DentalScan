# DentalScan AI — Technical & UX Audit
**Auditor:** Candidate
**Date:** 2026-04-20

## 1. First Impressions
The onboarding is straightforward and the scan flow is easy to discover. Visual quality is clean, but users need more confidence cues before and during camera capture.

## 2. Scan Flow Observations
- **Framing guidance:** The dedicated mouth-guide circle helps users align more consistently.
- **Stability feedback:** Motion-based color feedback is useful for reducing blurry captures.
- **Lighting conditions:** Lower light still creates noisy images and needs explicit warning.

## 3. Top UX Issues Found
1. Camera permission explanation is not shown before requesting access.
2. There is no pre-submit review step to retake a bad angle.
3. Slow networks provide limited upload progress visibility.

## 4. Technical Risks
- **Mobile camera API inconsistencies** across Android and iOS Safari.
- **DeviceMotion permission** requires explicit user grant on iOS 13+.
- **Image compression** can still create large payloads on low-bandwidth networks.

## 5. Suggestions
- Add a countdown timer before each capture.
- Auto-capture after stability remains green for 2 seconds.
- Add a thumbnail review and retake screen before submission.
