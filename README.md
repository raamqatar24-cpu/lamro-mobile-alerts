# LAMRO Mobile Web Push

Isolated static notification frontend.

Requirements:
- Trusted HTTPS origin.
- Android Chrome with notification permission.
- Authorized device enrollment on private LAMRO backend.

Security:
- Only the public VAPID key belongs in this frontend.
- Never publish credentials, subscription exports or backend code.
- Transfer subscription data privately to the authorized laptop.
- No analytics, external scripts or broker execution.
- Device unsubscribe is not the backend Emergency OFF.
- Backend authorization, routing, expiry and deduplication remain pending.

Status:
Initial frontend scaffold. Not production validated.
