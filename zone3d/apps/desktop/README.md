# Desktop application

The desktop host will wrap the Chili3D web renderer in a hardened Windows desktop shell.

Security requirements:
- Keep `nodeIntegration` disabled in renderer windows.
- Enable context isolation and sandboxing.
- Expose only typed, minimal preload APIs.
- Validate all IPC arguments.
- Do not place provider keys in renderer code or source control.

This package is intentionally a design placeholder until the full upstream workspace is integrated and its existing build system is verified.
