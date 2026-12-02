# Midpoint Speed Monitoring

An internal operator console for HikCentral vehicle passes, speed measurements and evidence. It uses Next.js, PostgreSQL, Docker Compose and Traefik, following the EMS deployment pattern with its own database, secrets and containers.

## Operator workflow

1. Sign in and add the exact HikCentral camera ID, location name and posted speed limit.
2. Check each camera’s last successful sync and last captured pass. The review queue separates incomplete evidence from captures ready for a decision.
3. Open the photo, compare it with the plate, capture time and measured speed, then record an internal approval or dismissal with a reason.
4. Download the approved CSV for administrative handoff. The export includes the provider capture ID, time, camera, plate, speed, applicable limit, photo SHA-256 and reviewer. Evidence is retrieved through the authenticated console. Approval does not issue a ticket or contact a driver.

### Speed tickets

Open **Approved captures** from **Speed tickets**, then select **Create speed ticket** on a reviewed capture. The same capture always opens the same reference. The notice pulls the timing, plate, camera, speed, limit and evidence from the approved capture. Verify the recipient and applicable site rule before finalizing the draft. **Print / save PDF** uses the browser's A4 print layout. A voided notice stays in the register with its reason and audit history. The register records internal notices and does not send them or collect payments.

## First VPS deployment

Use a dedicated directory and keep the service private during setup. On the VPS, a Docker administrator runs:

```sh
sudo bash deploy/stage-pilot.sh
```

The script generates independent PostgreSQL and session credentials, creates a `pilot` account, builds the containers and checks application health. Read `secrets/initial-pilot-password` directly on the server and deliver it through the existing private credential channel. Remove the plaintext file after delivery. Access the pilot through an SSH tunnel:

```sh
ssh -N -L 3189:127.0.0.1:3189 stor24-admin
```

Open `http://127.0.0.1:3189`. Add or revoke named operators with the following command run from the checkout as a Docker administrator. Replace `add` with `remove` to revoke. Adding an existing username rotates its password and invalidates its existing sessions.

```sh
docker compose run --rm -T --no-deps -v "$PWD/secrets/operators:/operator-setup" \
  -e OPERATORS_FILE=/operator-setup/operators.json web node scripts/operator.mjs USERNAME add
```

For approved HTTPS access, set `SPEED_CAMERA_HOST` to the chosen DNS name and `PUBLIC_ORIGIN=https://<that host>` in the private `.env`. Verify the TLS resolver and network used by the VPS Traefik installation. The override defaults to the EMS network `root_default`, entrypoints `web` and `websecure`, and resolver `mytlschallenge`.

```sh
docker compose -f compose.yaml -f compose.traefik.yaml up -d --build --wait db web
```

This replacement uses the same PostgreSQL volume and removes the pilot’s loopback port from the web service. Verify TLS and `/api/health`, that protected endpoints reject unauthenticated requests, and that a named operator can sign in and sign out. PostgreSQL has no published port and is connected to a separate Docker network from Traefik.

## Password recovery and two-factor sign-in

1. Configure an approved SMTP sender in the private VPS .env file. Set the OPERATOR_SMTP_URL to an SMTPS endpoint or an SMTP endpoint with STARTTLS, and set OPERATOR_MAIL_FROM to the sender address.
2. Add each active operator's verified individual email. Use the operator command above with USERNAME email operator@example.com in place of USERNAME add. This keeps the current password. New accounts can use USERNAME add operator@example.com.
3. Generate and back up a dedicated random OPERATOR_TOTP_SECRET of at least 32 characters alongside the database backup. Keep it stable across releases.
4. Rebuild the web container with the recovery configuration and test Forgot password with a named operator on the approved sender. Then use the operator command above with USERNAME require-mfa for that operator. Its password-only sessions expire immediately. On first sign-in, the operator scans the QR code in their authenticator and enters both the emailed setup code and the app code. When all active accounts have verified addresses and the sender works, set OPERATOR_MFA_REQUIRED=true and recreate the web container to require 2FA for every operator.
5. Confirm that a password reset invalidates prior sessions and the operator still needs their authenticator. If they lose access to the authenticator, first verify their identity and recovery address, then run the operator command with USERNAME reset-authenticator. It revokes their 2FA sessions and lets them enrol a replacement.

## HikCentral connection

Leave polling off until the gateway credentials and camera IDs are ready. Store secrets only in the private `.env` on the VPS. The capture-worker credentials are separate from the web credentials used by vehicle lookup.

For draft ticket lookups, configure `HIK_REGISTER_ORIGIN`, `HIK_REGISTER_APP_KEY`, `HIK_REGISTER_APP_SECRET` and `HIK_REGISTER_GROUP_ID` in the VPS `.env`. Use a read-only key authorized for the advanced vehicle search and, where available, the vehicle detail lookup. The configured group must cover the cars the operator needs to check, including ungrouped vehicles if the gateway exposes them under a group code. Use a valid HTTPS certificate matching the origin. If it chains to a private CA, put the public CA PEM in the existing `secrets/operators` bind mount, ensure UID 1000 can read it, and set `HIK_REGISTER_CA=/operators/hikcentral-ca.pem`. Recreate the web container after configuration. **Look up plate** shows only an exact match effective when the incident was captured. If the gateway omits make or returns only an unverified brand code, the portal displays **Not supplied**. The lookup leaves recipient confirmation to the operator and does not save the lookup result or display owner IDs or phone numbers.

- Set `HIK_ORIGIN` to the gateway HTTPS origin, `HIK_APP_KEY` and `HIK_APP_SECRET` to authorized read-only Artemis credentials, and `HIK_CONTAINER_CA` if a private CA bundle is required. Use a CA and hostname that the gateway certificate validates.
- Set `HIK_SYNC_ENABLED=true` and start the worker with `docker compose -f compose.yaml -f compose.traefik.yaml --profile sync up -d --build`. Use `compose.local.yaml` in place of the Traefik override for the private pilot.
- Check a real sample against the camera. Confirm the capture ID, camera ID, time, registration, speed, speed unit and matching evidence photo. Set `HIK_SPEED_UNIT=kmh` or `mph` after confirming the unit, then recreate the worker. Until configured, captures have unknown speed. A reported zero is treated as unavailable because it could be a device default.
- The worker calls `/artemis/api/pms/v1/crossRecords/page` and `/artemis/api/pms/v1/image` under the signed gateway. It polls each camera approximately every minute, holds the newest minute for the provider to settle, and rechecks a 10-minute overlap after successful windows. The first sync covers the prior hour. A failed page rolls back all work for that camera window. An above-limit capture with unavailable evidence stays held.
- For a specific missed period or to retry older held evidence, run `docker compose --profile sync run --rm worker node scripts/worker.mjs backfill CAMERA FROM_UTC TO_UTC` with an ISO UTC range of one hour or less. Repeat with consecutive smaller windows for dense results. Backfill does not change the forward checkpoint. Results are deduplicated by camera ID and HikCentral capture ID.

The application takes the speed limit from the camera setting at first import. Verify the applicable limit and calibration against the capture time before reviewing any historical backfill. Review decisions and their source capture are preserved when the polling window overlaps an earlier import.

- [Hikvision vehicle-passing response schema](https://enpinfo.hikvision.com/hkwsen/unzip/20260723200832_95640_doc/GUID-CD767476-5C90-4E96-8781-A06436863261.html)
- [Hikvision evidence image API](https://enpinfo.hikvision.com/hkwsen/unzip/20260723200832_95640_doc/GUID-5C0F1BD5-2AD6-410C-9526-DAFE6CFC4F13.html)
- [Hikvision Artemis signature](https://enpinfo.hikvision.com/hkwsen/unzip/20260723200832_95640_doc/GUID-AC08DDFF-62E1-48F6-8D12-1DE85DDCDB20.html)

## Go Fresh direct ISAPI pilot

This route accepts Hikvision TFS speeding events and named binary scene pictures over HTTPS. It passes complete above-limit records to the existing capture review queue and holds above-limit captures that lack a usable plate or scene picture. It ignores other traffic events and never follows image URLs from the camera. The receiver guarantees only the published TFS XML and multipart format until a real firmware upload is verified.

1. Register the camera's unique receiver code, location name and confirmed posted speed limit in **Cameras**. Keep HikCentral polling disabled for this direct-feed pilot.
2. Set HIK_ISAPI_CAMERA_CODE to that exact code and HIK_ISAPI_PASSWORD to a dedicated random secret of at least 24 characters in the private VPS .env. Omit either value to keep the route disabled. Rebuild and recreate the web service with the existing production Compose files.
3. In the Go Fresh camera's **Network → Data Connection → ISAPI Listening**, use an unused slot. Configure HTTPS, the existing speed portal hostname on port 443, and the path /api/isapi/speed. Select Base64 authentication with the receiver code and its dedicated password, select detection pictures, and enable binary image upload. Check that the camera's Base64 mode sends HTTP Basic credentials and that its response verification accepts the receiver's response in the pilot test.
4. Verify one genuine capture's timestamp, posted limit, measured speed, plate and matching scene image in the operator console. Confirm camera-to-server TLS and retry behavior. Camera storage status, playback, radar calibration and operator acceptance are separate checks.

[Hikvision TFS event format](https://open.hikvision.com/hardware/v2/XML%E6%96%87%E4%BB%B6/XML_EventNotificationAlert_TFS.html)


## Operations

- Run `npm ci`, `npm test` and `npm run build` for source validation. `scripts/smoke.mjs` exercises the built web and a dedicated PostgreSQL database with a synthetic provider. It needs an operator named `smoke` and the `SMOKE_URL`, `SMOKE_ORIGIN`, `SMOKE_PASSWORD`, `DATABASE_URL` and `SMOKE_FIXTURES=explicitly-disposable` environment variables. Run it only against a disposable database.
- Before changing the VPS stack, save a PostgreSQL custom-format dump to a private directory using `docker compose exec -T db pg_dump -U speed_camera -d speed_camera -Fc`. Restore into a separate PostgreSQL instance to verify recoverability. Back up the private runtime configuration using the approved credential storage.
- Keep the pilot internal until provider validation, camera and limit verification, operator acceptance, backup recovery and the policy for access, retention and ticketing handoff have been approved.
