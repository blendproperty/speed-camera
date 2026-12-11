# Midpoint Speed Monitoring project context

Last updated 2026-12-11 (Africa/Johannesburg).

## 2026-12-11 Hostinger VPS recording preflight and capture verification

- **Implementation.** No recorder, network, camera, receiver or application change. Read-only production preflight and non-persisting receiver probes.
- **Testing.** Used the authenticated Hostinger web console on Main VPS srv938083. The root filesystem had 76 GiB available. TCP 554 and 443 at the Go Fresh camera address 192.168.10.181 were unreachable from the VPS. The route selected an overlapping 192.168.0.0/20 Docker bridge for midpoint-preview, which was link-down. No site tunnel was evident in the inspected interfaces. The live HikCentral Streaming Server inventory returned zero registered servers. The existing video-portal belongs to a separate project and was left untouched.
- **Commit and push.** Documentation-only evidence.
- **Merge.** No application merge. Documentation follows the existing direct fast-forward path to main.
- **Deployment and configuration.** VPS recorder installation remains blocked by a securely reachable stream and a suitable storage allocation or bounded retention. Go Fresh's main-stream estimate is 42.2 GB per day, which cannot sustain multi-day retention or a 30-day archive on the current shared free space. Do not expose the camera's RTSP port publicly. Evaluate an authenticated HikCentral preview stream or a private site relay with non-overlapping routing and confirm stream transport before choosing a recorder and retention.
- **Live production verification.** A read-only PostgreSQL query showed the sole enabled pilot camera go-fresh-isapi at 30 km/h with no last capture timestamp, zero rows in captures and zero speed tickets. A follow-up again counted zero Go Fresh captures. The public health endpoint was OK. Unauthenticated POST returned 401. A deliberately malformed authenticated request from the VPS returned 400 and created no capture, confirming the configured receiver authentication and parser entry point from the VPS only. Available proxy stdout did not include either known probe, so it cannot establish whether the camera attempted delivery. An immediate HikCentral Last 1 Hour search for the exact Go Fresh pilot rule returned zero records. No real firmware event, plate, measured speed, timestamp or scene image has been verified in production. Camera-side delivery, calibration, storage, operator UAT, training and enforcement approval remain open.

## 2026-12-11 Go Fresh playback storage and upload checks

- **Implementation.** Read-only production checks. No application code, camera or recorder settings were changed.
- **Testing.** Inspected the Go Fresh camera resource recording form, both shared storage selectors, the Recording Server inventory, the camera's HDD Management page, Lane 1 Speeding schedule and ISAPI1 settings. Cancelled all unsaved form selections. Checked the production Speed Monitoring HTTPS health and operator sign-in pages.
- **Commit and push.** Documentation-only evidence.
- **Merge.** No application merge. Documentation follows the existing direct fast-forward path to main.
- **Deployment and configuration.** HikCentral Recording Server inventory returned zero entries. The pStor and Hybrid SAN (CVR) storage destination lists each offered only None. The Go Fresh encoding device had no HDD or memory card listed, with 0.00 GB picture and video capacity. The HikCentral resource recording schedule still showed Not Added. The default main-stream estimate for continuous recording was 42.2 GB per day for Go Fresh alone. An existing Midpoint on Hub NVR is online in the Encoding Device inventory, but Go Fresh was not identified by name in its visible channel list and its reachability, spare capacity and authorization to add Go Fresh were not verified.
- **Live production verification.** Go Fresh still showed Enclosed Area Speeding, Speeding Capture mode, and a full-week Lane 1 Speeding capture schedule. ISAPI1 remained enabled to the existing Speed Monitoring HTTPS endpoint with Detection Picture, binary image upload and Platform Response Verification enabled. The portal health responded successfully and its live operator queue still required sign-in. Live device delivery, observed measured speed and evidence and recorded playback remain unverified. The published receiver accepts TFS speeding events and ignores unrelated vehicle events, so the configured route is not a complete vehicle-passing feed.
- **Open gates.** Identify and approve a site recorder or compatible network-reachable HikCentral recording server with dedicated storage and retention. Confirm upload delivery from a genuine camera event using authenticated queue and receiver evidence. Keep camera calibration, local storage, roster, UAT, training and enforcement approval gates open. No notices were created or sent.

## 2026-12-11 Go Fresh central Speeding pilot rule

- **Implementation.** Configured one internal HikCentral event rule named Go Fresh - Speeding (pilot). No application code changed.
- **Testing.** The live add form showed the checked Video > Camera > Speeding event, the sole specified source Camera 01 in LPR Go Fresh, All-Day Template, and Trigger Alarm switched off. Removed HikCentral's automatically added Trigger Recording action and left the linkage action list empty. HikCentral reported one success, zero failures and zero exceptions on save.
- **Commit and push.** This documentation-only commit records the configuration and production readback.
- **Merge.** No application merge. Documentation followed the existing fast-forward path to main.
- **Deployment and configuration.** The rule was saved in production HikCentral for Go Fresh (192.168.10.181) only. No other camera, camera-side configuration, direct ISAPI upload, receiver, speed limit, notification or enforcement setting changed. No notices or fines were created or sent.
- **Live production verification.** The saved rule list returned one matching rule and showed Enabled, Camera 01, Speeding and No under Trigger Alarm. An immediate Last 1 Hour Event and Alarm Search filtered to the exact new rule name returned zero records. A follow-up at approximately 11:25 SAST confirmed LPR Go Fresh Camera 01 displayed a live roadway feed with a passing truck. HikCentral Playback for that channel displayed “The recording schedule is not configured.” This was a read-only check with no application or configuration change. Separate recorder storage was not verified. A genuine camera event and its matching portal capture with measured speed, plate, timestamp and scene image remain unverified. Portal operator access, local storage, source calibration, wider roster, UAT, training, policy and enforcement approvals remain open.

## 2026-12-11 Midpoint camera installation and capture check

- **Implementation.** Read-only production investigation. No application changes and no notices or fines were created, issued or sent.
- **Testing.** Checked the four supplied IPs in HikCentral Encoding Device inventory, the exact Video > Camera > Speeding event in Event and Alarm Search over the last seven days with both alarm states included and no area or source filter selected, and the corresponding Normal Event and Alarm rule filter. Ran each accessible camera's native Picture search for 11 December with vehicle and violation type set to All. Checked the separate Speed Monitoring portal's public HTTPS health endpoint and attempted its authenticated verification paths.
- **Commit and push.** This documentation-only entry records the verification evidence.
- **Merge.** No application merge. The evidence follows the existing documentation-only fast-forward path to main.
- **Deployment and configuration.** No camera, recorder, HikCentral or portal configuration or deployment changes. HikCentral showed all four supplied iDS-TCM403-GIR devices online: LPR HUB - Guardhouse (192.168.10.47), LPR Midpoint Hub (192.168.10.230), LPR Go Fresh (192.168.10.181) and LPR CAMERA - INNOMOTICS (192.168.10.183). The wider six-camera roster remains unreconciled. Go Fresh remains the only documented direct ISAPI receiver pilot.
- **Live production verification.** HikCentral returned zero Speeding events for the seven-day search and zero configured Video > Camera > Speeding rules. Go Fresh, Guardhouse and Midpoint Hub each returned “Please insert the TF card” with zero displayed local picture records. That result establishes that the checked native picture search could not retrieve evidence from local storage. It does not establish the absence of detections or uploads. Guardhouse and Midpoint Hub reported RV Calibration Status “Not Calibrated.” Innomotics' native interface did not load on retry. Its device-side data, storage and calibration remain unverified. The separate portal health returned HTTP 200, but the operator page required sign-in and the VPS SSH account rejected the available credentials. Current portal captures and ticket counts remain unverified.
- **Open gates.** Confirm the supported storage and event-upload path for each camera, resolve the reported calibration and local-storage gaps, and trace a real capture from camera to review with measured speed, plate, timestamp, camera identity and matching scene image. Recorder-side storage, wider roster, draft notice workflow, operator UAT and training, retention and enforcement rules and approvals remain open. The missing central rule is separate from direct ISAPI upload. Do not infer zero speeding incidents from zero HikCentral results.

## 2026-12-03 Go Fresh ISAPI receiver deployment and upload readback

- **Implementation.** Added an authenticated receiver for one camera at `/api/isapi/speed`. It parses Hikvision TFS speeding events and sends the measured speed, plate, camera timestamp and matching scene image through the existing capture review flow.
- **Testing.** Nine Node tests, the Next.js production build, Compose validation, the dependency audit and an isolated PostgreSQL smoke passed with synthetic inputs. The VPS Docker image built successfully.
- **Commit and push.** Receiver code was pushed as `0c0ac55`. The staged release and predeployment evidence are at `710a191e0dae1f770f893d092ec954f631ec0654`. This follow-up records deployment and device readback.
- **Merge.** The release was fast-forwarded to `main` and to the production source checkout.
- **Deployment and configuration.** Recreated only the web container on the Hostinger VPS with image `sha256:71b019c8c14e38197811e5818b78fa74f3095f38de7bf21264e0fdc0fdc3b69f`. Saved a private database dump, configuration backup and previous image tag for rollback. Configured dedicated receiver authentication and registered `go-fresh-isapi` with a 30 km/h capture-review limit. Go Fresh ISAPI1 showed enabled after reload with HTTPS, the Speed Monitoring host, port 443, `/api/isapi/speed`, Base64 authentication, Detection Picture and binary images. Platform Response Verification was enabled. Guardhouse and the other cameras are outside this pilot.
- **Live production verification.** The container was healthy and public HTTPS health returned HTTP 200. The receiver returned HTTP 401 without credentials, HTTP 400 for an authenticated malformed request and HTTP 200 for an authenticated unrelated event that created no capture. After camera enablement the database returned zero Go Fresh captures. A genuine event containing measured speed, plate, timestamp and scene image is still required to verify device delivery, actual firmware payload and evidence review. Site calibration, local microSD recording, reconciliation of the six-camera roster, operator acceptance and training remain open.
- **Speed policy.** Hein's 11 November email retains the posted limits, mostly 30 km/h, and proposes fines only over 40 km/h after tenants are notified and the two-month trial ends. His tier amounts were examples for Luke and Boitumelo to decide. The current camera record uses 30 km/h for pilot review. The production ticket flow currently shares the capture limit for manual draft eligibility, so the separate enforcement threshold, house rules, tier boundaries and enforcement approval remain open. This deployment did not issue any notices or fines.

## 2026-12-02 named operator recovery handoff

- **Implementation.** Issued a short-lived, single-use password reset for the named Speed Monitoring operator. No application code changed.
- **Testing.** The live HTTPS reset route returned HTTP 200 and displayed the password form. The link was delivered in a restricted local file, and the temporary server transfer file was removed without exposing the token.
- **Commit and push.** This entry records the handoff. There is no application release.
- **Merge.** Documentation-only fast-forward on main.
- **Deployment and configuration.** Only the named operator's one-use reset token was issued. No service restart, SMTP configuration, shared login change or credential rotation was performed.
- **Live production verification.** Password submission and subsequent operator sign-in are pending. Automatic email recovery and named authenticator enrolment remain open.

## 2026-12-02 production login release and named operator

- **Implementation.** Deployed the existing password-recovery and per-operator authenticator release. This follow-up adds production evidence and does not change application source.
- **Testing.** The production Docker web image built successfully. Before recreation, the administrator backed up private configuration and operator records, captured the prior image ID and made a PostgreSQL custom-format dump. The dump catalogue read successfully with pg_restore. A complete production restore drill remains open.
- **Commit and push.** Built from the VPS checkout at b4cf9f3f551e17d0a37fda7f00addcd3c0efe483, which includes the account security code validated by GitHub run 46887681676.
- **Merge.** The implementation was already on main. This evidence follows the existing direct promotion path.
- **Deployment and configuration.** Recreated only the Speed Monitoring web container via the authenticated Hostinger console. The first attempt saw a transient public HTTP 404 and rolled back successfully. A second attempt waited for Traefik to refresh and confirmed healthy image sha256:26ef36852c1e6e4e61daaae7d97f47211c59ffb7716c71934fd32586ea55f14a. The production database and shared Traefik service were not restarted. The previous image remains tagged as a rollback point. Provisioned a named operator with the supplied work address and a randomly generated initial password that was discarded. Verified the shared pilot credential was unchanged. Generated the dedicated TOTP encryption secret in the private VPS configuration for the next restart. The web container has no SMTP sender configured and per-operator enforcement remains off pending live reset delivery.
- **Live production verification.** Public HTTPS health returned HTTP 200 with status ok. Login returned HTTP 200 and displayed Forgot password. The recovery route returned HTTP 200 with the email-unavailable message, and anonymous export returned HTTP 401. A test email, inbox receipt, first sign-in and authenticator enrolment for the named operator remain pending. Existing camera capture, evidence, UAT and policy gates remain open.

## 2026-12-02 individual operator 2FA rollout

- **Implementation.** An administrator can require authenticator enrolment for one verified operator while preserving sign-in for the other accounts. Changing an operator email or rotating the password keeps that operator's 2FA requirement.
- **Testing.** Seven existing tests, the Next.js production build and [GitHub validation run 46887681676](https://github.com/blendproperty/speed-camera/actions/runs/46887681676) passed. An isolated two-account check confirmed the setup refuses an operator without a verified recovery address, revokes only the selected operator's existing password-only session and leaves the second account able to sign in. The SMTP and authenticator smoke passed with global enforcement off.
- **Commit and push.** Implementation and initial evidence were committed and pushed as 17810196dc165bf234aaa441728b078645c54f03.
- **Merge.** The implementation was fast-forwarded directly to main.
- **Deployment and configuration.** The VPS source checkout was fast-forwarded to the release. The existing Hostinger mail pattern is the integration reference. The speed-camera service still needs its own private mail configuration and the named operator record. Direct root SSH rejected the available key and the delegated SSH account requires interactive sudo. No production operator record, sender setting or runtime changed in this test.
- **Live production verification.** The live portal returns a healthy response and the previous sign-in form. Delivery to a real inbox and named operator enrolment and login remain open.

## 2026-12-02 Go Fresh direct ISAPI receiver candidate

- **Implementation.** Added a disabled-by-default HTTPS receiver for one configured camera. It uses dedicated HTTP Basic credentials, accepts the published Hikvision binary multipart TFS speeding format, and uses the existing review and image storage flow. The camera must transmit the actual speed, plate, timestamp and matching scene image. The receiver filters out unrelated events and does not follow device-supplied URLs.
- **Testing.** Nine Node tests, the Next.js production build, production Compose validation and the dependency audit passed. A disposable PostgreSQL smoke test verified rejection of invalid credentials, holding an incomplete capture, storing the original JPEG and its hash with the correct speed and plate, and deduplicating retries. All inputs in these tests were synthetic.
- **Commit and push.** Candidate and evidence are published together on codex/midpoint-isapi-pilot.
- **Merge.** Candidate branch is open for live validation before promotion to main.
- **Deployment and configuration.** The candidate source was fetched and staged on the VPS in a separate checkout. No receiver deployment or camera upload configuration is evidenced. Direct HTTPS to the camera LAN addresses failed from the workstation and VPS, while the signed-in HikCentral Configure route opened the device UI. The VPS SSH user does not have Docker access, passwordless sudo or read access to the private .env. A privileged live web rebuild, approved camera code and posted limit, and a verified HTTPS upload destination and dedicated secret are still required.
- **Live production verification.** Go Fresh iDS-TCM403-GIR showed Enclosed Area Speeding and Speeding Capture mode. Its native Picture Playback returned zero captures on 2 December and Storage Management showed no device. Its ISAPI Listening screen offers HTTPS and binary image upload, with the inspected first slot disabled. Live firmware payload type, authentication and response handling, upload reachability, camera speed calibration, actual evidence delivery, real notice workflow and operator acceptance remain open. MicroSD installation and local recording are separate from receiver deployment.


## 2026-12-02 HikCentral camera onboarding readback

- **Implementation.** Recorded the site team's camera onboarding evidence. This change updates project documentation only.
- **Testing.** Read-only checks in the signed-in Blend - Admin Web Client covered the Encoding Device inventory, both camera areas in Event and Alarm Search, and both live feeds.
- **Commit and push.** This documentation entry records the live inventory and video checks on the canonical branch.
- **Merge.** Camera onboarding was carried out in HikCentral. No application merge was required.
- **Deployment and configuration.** Encoding Device inventory increased from 25 on 1 December to 27 on 2 December. LPR Go Fresh (192.168.10.181) and LPR HUB - Guardhouse (192.168.10.47) both showed Online as iDS-TCM403-GIR devices. Each has its own same-named area and one live channel named Camera 01. Maintenance also showed the server-wide camera total rising from 226 to 228. Both counts increased by two net. The expected six-camera roster has not been reconciled. No portal deployment or configuration was performed during this check.
- **Live production verification.** Both channels displayed live roadway video on 2 December. Playback showed that the recording schedule was not configured for either new Camera 01 channel. Event and Alarm Search for both new areas returned zero records for the last seven days. Normal Event and Alarm configuration returned zero rules with Service Type Video, Source Type Camera and the exact Speeding triggering event selected. On-camera or separate recorder storage and camera-side detection were not verified. The Roles page with the Assigned filter showed that the sole role for the signed-in Blend - Admin account was the built-in Administrator role, which lists all permissions. A genuine capture with plate, measured speed, timestamp, camera identity and evidence image, its supported retrieval route, draft-notice verification and operator acceptance remain open. Hikvision's Kelo Ding said the standard alarm lacks measured speed and an image URL and that adding those fields to the alarm requires customization. A refreshed Web Client check at approximately 15:18 SAST on 2 December again found no recording schedule for Go Fresh or Guardhouse and zero seven-day events across those areas and LPR Midpoint Hub. The earlier vehicle lookup, EMS import and other project gates remain as recorded below.

## 2026-12-02 operator password reset and two-factor authentication

- **Implementation.** Added a Forgot password entry point and one-use, 20-minute reset links sent to administrator-verified operator addresses. Operator enrolment uses both an emailed setup code and a time-based authenticator app code. Sign-in requires a fresh app code after enrolment. Password reset revokes existing sessions and preserves the enrolled authenticator. A privileged lost-device reset is available.
- **Testing.** Seven unit tests, the Next.js production build, the Docker image build, Compose validation, the production dependency audit and [GitHub validation run 46885713612](https://github.com/blendproperty/speed-camera/actions/runs/46885713612) passed. Isolated PostgreSQL and Mailpit over TLS verified enrolment, limited challenge-only access, a wrong and reused code, concurrent single-use reset, rejection of the old password and session, and an authenticator prompt after reset. The privileged factor reset cleared the factor while preserving the password. The existing Docker smoke passed for login, evidence, capture review, export and the ticket register with enforcement off.
- **Commit and push.** Implementation, regression smoke test, operator setup instructions and the initial context entry were committed and pushed as 1cfeb3aecb1aed1cdf8257c382155c7d4a999695.
- **Merge.** The implementation was fast-forwarded directly to main. No pull request merge was required.
- **Deployment and configuration.** The VPS source checkout was fast-forwarded to the implementation commit. The VPS web service needs an approved SMTP sender, per-operator verified email addresses, a dedicated encryption key and a privileged rebuild. Only enable mandatory 2FA when the recovery sender and operator addresses are ready. The SSH login lacks Docker group access and noninteractive sudo. No live account or container configuration was changed.
- **Live production verification.** Public login and health returned HTTP 200. The running login still has the prior username/password form. Real inbox delivery, named operator enrolment and sign-in after reset are pending alongside the existing camera and production acceptance gates.

## 2026-11-27 HikCentral vehicle list expanded

- **Implementation.** Added the 478 remaining registered vehicles to HikCentral list `1`, **Midpoint Speed Camera Pilot**, after the owner confirmed the expanded lookup scope.
- **Testing.** Saved four batches of 100 and a final batch of 78. HikCentral list totals advanced from 2 to 102, 202, 302, 402 and 480.
- **Commit and push.** This documentation-only entry records the production change. No application code changed.
- **Merge.** No application merge required. The evidence is recorded on `main`.
- **Deployment and configuration.** Updated the live HikCentral list membership. The Apply List to Camera control was left untouched. No application deployment or configuration change was required.
- **Live production verification.** HikCentral showed 480 list members and zero remaining entries in Add Vehicle. The prior signed lookup remains the verified API example. Lookup against a newly added plate, a genuine capture and in-portal draft lookup, the next scheduled EMS import, vehicle make availability and operator acceptance remain open.

## 2026-11-27 signed VPS register lookup verified

- **Implementation.** No application changes. The existing portal verifier and pinned HikCentral connection were exercised inside the running VPS web container.
- **Testing.** The operator transcript shows gateway TLS verified with HTTP 200 and a signed lookup for the sole approved vehicle in pilot group `1` returning one effective match. Reported fields were `owner, colour`. The query timestamp was selected for register verification, with no real camera capture or issued notice involved.
- **Commit and push.** Documentation-only evidence is promoted directly to `main` and synchronized to the VPS checkout.
- **Merge.** No application merge needed.
- **Deployment and configuration.** The private VPS register configuration is active and the deployed web image is unchanged from the preceding activation. No change to EMS, the shared HikCentral listener, the pilot membership, or the portal code was made during verification.
- **Live production verification.** The real signed VPS register lookup passed for the pilot vehicle. Both portal and EMS public health returned OK. EMS run `19940` remains the latest successful scheduled import and pre-dates the change. The next scheduled import, a genuine capture and in-portal draft lookup, broader vehicle coverage, make availability and operator acceptance remain open.

## 2026-11-27 register TLS deployment readback

- **Implementation.** No application changes. The staged portal-only pinned HTTPS connection was activated by the VPS administrator.
- **Testing.** The administrator's transcript shows the web image built, the web container became healthy, and the in-container register verifier reached HikCentral with pinned TLS and HTTP 200. The transcript ends at the test input prompt. Independent public health checks returned OK for Midpoint and EMS.
- **Commit and push.** Application implementation `1fbaaf0` was staged previously. This documentation-only update records the administrator's deployment evidence.
- **Merge.** No application merge in this follow-up.
- **Deployment and configuration.** The VPS image `26eacea1c519` was built and started. No HikCentral shared listener or EMS configuration change is evidenced.
- **Live production verification.** TLS is verified. The signed plate result and operator verification from a draft ticket are pending. The latest EMS import succeeded before deployment on run `19940`; the next scheduled post-change import remains open.

## 2026-11-27 one-vehicle HikCentral group pilot

- **Implementation.** Created the ordinary **Midpoint Speed Camera Pilot** list and assigned only the approved test vehicle. No application code changed.
- **Testing.** The UI readback showed one member, the same vehicle tested previously. The signed group-list request returned group ID `1`. Signed advanced search returned code 0 and exactly one exact match. The signed vehicle detail call also returned code 0 for the same plate. Both returned owner and colour. Neither returned a make. No vehicle or owner identifiers were copied into this record.
- **Commit and push.** This gateway evidence is promoted directly to `main` and staged in the VPS checkout.
- **Merge.** Documentation-only fast-forward promotion.
- **Deployment and configuration.** Changes were limited to the new HikCentral list and the one vehicle assignment. The list was not applied to a camera. No EMS, shared listener, certificate, partner or VPS web settings changed.
- **Live production verification.** EMS health returned HTTP 200 before and after. Its active daily OpenAPI importer last succeeded on run `19940` at 05:18 SAST, before the list change. The next scheduled post-change import remains unverified. Before enabling the VPS lookup, independently confirm the certificate fingerprint, configure the scoped partner with group ID `1`, and verify the exact portal response. Broader fleet scope, make availability and prior operator/data gates remain open.

## 2026-11-27 ungrouped plate lookup check

- **Implementation.** Read-only diagnosis. The portal continues to require a vehicle group selector.
- **Testing.** Registered Vehicle showed 480 records and List Management showed zero lists. The operator's signed group-list requests returned code 0 with total 0. In the live gateway debugger, a signed plate-filtered search for an existing ungrouped vehicle using an empty `vehicleGroupIndexCode` returned code 2 with a group parameter error. No plate, credential or owner details were recorded here.
- **Commit and push.** Evidence is promoted to `main` and staged in the VPS checkout.
- **Merge.** Direct fast-forward promotion of documentation.
- **Deployment and configuration.** No vehicle, list, partner, certificate or portal configuration changes.
- **Live production verification.** The blank group value is rejected on this installation. A supported ungrouped selector or an approved named-group pilot remains open, along with independent certificate verification and a successful signed portal lookup.

## 2026-11-27 existing HikCentral 443 connection

- **Implementation.** Added portal-only certificate pinning for the existing Artemis HTTPS listener and an interactive VPS setup script. The setup requires an independently verified SHA-256 fingerprint, then saves the dedicated partner credentials and exact public leaf certificate in a mode-600 file inside the portal's read-only operator mount. Standard TLS trust remains available for a named gateway.
- **Testing.** The unit suite, Next.js build, Compose validation and isolated Docker smoke passed. HTTPS fixtures verified that a pinned peer works, wrong destination, redirect and replacement certificate are rejected, and the replacement server receives no HTTP data. An unsigned VPS diagnostic reached HTTP 200 on the existing listener and Artemis search path. The listener closes HEAD requests, so the readiness verifier uses an unsigned GET for TLS preflight.
- **Commit and push.** Setup, application change and evidence are promoted to `main` and staged in the VPS checkout.
- **Merge.** Direct fast-forward promotion to `main`.
- **Deployment and configuration.** No EMS, HikCentral, DNS or live portal runtime changes. VPS setup requires the fingerprint confirmed independently from the HikCentral host, the scoped partner key and secret, group ID, and the privileged web rebuild.
- **Live production verification.** Unsigned protocol compatibility on 443 is confirmed. The trusted fingerprint, credentials, real signed vehicle lookup, make availability, operator acceptance and EMS source-import verification remain open.

## 2026-11-27 Speed-Cameras partner permission readback

- **Implementation.** Read-only inspection of the new HikCentral partner. No code changes were required.
- **Testing.** The live partner editor showed `Speed-Cameras` linked to `admin`, with 230 authorized APIs. The two vehicle lookup operations are already checked. Add, update and delete vehicle permissions were also checked, so this is broader than the requested read-only integration. The form was closed without saving.
- **Commit and push.** This evidence-only update is promoted to `main` and staged in the VPS checkout.
- **Merge.** Direct fast-forward of documentation.
- **Deployment and configuration.** No partner, credential or portal settings changed. The VPS still timed out connecting to the proposed port 4443.
- **Live production verification.** Read-only partner scope, the separate certificate and listener, the vehicle group ID and signed lookup remain open. All existing EMS, capture and acceptance gates remain in place.

## 2026-11-27 approved HikCentral DNS name

- **Implementation.** Updated the administrator handoff with the approved hostname, proposed separate Artemis listener, existing EMS origin, VPS source address and exact read paths.
- **Testing.** Both authoritative Hostinger nameservers returned the new A record, `41.169.72.97` at TTL 300. The existing EMS DNS record still resolves to its VPS and its public health returned HTTP 200. Midpoint health returned OK.
- **Commit and push.** This handoff and evidence are promoted to `main` and staged on the VPS checkout.
- **Merge.** Direct fast-forward promotion of the documentation.
- **Deployment and configuration.** Added only the new `hikcentral` A record in the Hostinger zone. No DNS replacement, HikCentral server change, EMS configuration change or portal rebuild took place. Listener port 4443 is proposed pending platform administrator confirmation.
- **Live production verification.** DNS is live. The separate TLS listener, certificate, network restriction, partner scope, signed lookup and EMS source-import verification remain open. Existing ticket, capture, evidence and acceptance gates remain open.

## 2026-11-27 EMS-safe hostname preparation and demonstration notice

- **Implementation.** Updated the HikCentral runbook to verify a separate Artemis HTTPS endpoint first, with a scheduled shared-listener fallback and EMS import verification. Produced a local A4 showcase notice with fictional data and a generated camera image. No demonstration records were written to the portal.
- **Testing.** Verified the sample PDF rendered as one A4 page with the demonstration banner, illustrative owner, measurements and generated evidence. The proposed hostname had no DNS answer in the lookup. The EMS and Midpoint public health endpoints returned HTTP 200 before any change.
- **Commit and push.** The connection guidance and context are promoted to `main`. The showcase PDF is a local handoff artifact, not a deployed feature.
- **Merge.** Direct fast-forward promotion of the documentation.
- **Deployment and configuration.** No DNS, certificate, EMS configuration or live portal changes. The HikCentral host administrator and DNS access for the selected name remain required to verify and configure the separate endpoint.
- **Live production verification.** New hostname, certificate trust, scoped partner and group ID, real lookup and EMS post-change source ingestion remain open. Prior camera, evidence, operator acceptance, backup and policy gates remain open.

## 2026-11-27 HikCentral live connection preflight

- **Implementation.** Added a runbook with the verified HikCentral 3.0.1 certificate and partner controls, and a verifier that checks TLS before signed lookup and reports field availability without printing owner details.
- **Testing.** Reviewed the EMS main source at `087dfcb`. Its saved importer targets the same HikCentral listener and the EMS browser bridge permits TLS errors. A VPS handshake reached that listener and found a self-signed platform certificate for `127.0.0.1` with no SAN. The verifier accepted trusted HTTPS, rejected the HikCentral listener, and reported missing partner configuration correctly. All seven unit tests passed. In the live HikCentral UI, confirmed **Transport Protocol**, **Add Integration Partner**, **Linked User**, and the individual registered-vehicle read permissions. No changes were saved in HikCentral.
- **Commit and push.** The verifier, runbook and context are promoted to `main` and staged on the VPS.
- **Merge.** Direct fast-forward promotion to `main`.
- **Deployment and configuration.** The existing portal is available. Live register activation needs a HikCentral administrator to install a hostname-matched certificate, a dedicated read-only partner, the actual vehicle group code including the ungrouped scope if needed, and privileged VPS configuration and rebuild.
- **Live production verification.** The gateway TLS failure is confirmed from the VPS. The replacement certificate, scoped partner, real record lookup and make coverage remain unverified. All previous capture, evidence, acceptance and policy gates remain open.

## 2026-11-27 HikCentral vehicle register lookup

- **Implementation.** Draft tickets can query the HikCentral advanced vehicle search on demand. The portal requires an exact normalized plate match and one effective registration at the capture time. It displays registered owner, colour and a readable make if the search or corroborating detail response provides one. It discards owner IDs and phone numbers, and leaves recipient confirmation to the operator. Register credentials are scoped separately from capture polling.
- **Testing.** Seven unit tests passed, including HTTP signing, exact match, date constraints, ambiguous and incomplete response handling, and missing or mismatched make. Docker build and the existing PostgreSQL workflow passed. A second Docker smoke test used a controlled HTTPS HikCentral fixture and verified owner, make and colour appeared on a draft while the private fixture value stayed out of the HTML.
- **Commit and push.** Lookup and evidence are promoted to `main` and staged in the VPS checkout.
- **Merge.** Direct fast-forward promotion to `main`.
- **Deployment and configuration.** The earlier ticketing deployment responds at `/tickets` with the expected anonymous redirect. Live lookup requires a verified HTTPS HikCentral origin, read-only application credentials, the effective vehicle group ID and a privileged rebuild of the portal container. Store credentials in the private VPS environment.
- **Live production verification.** No live registered vehicle has been queried for this change. Midpoint's exact API payload, group scope, make availability and an operator's real plate lookup remain open. Preserve the capture, evidence, backup, site policy and operator acceptance gates.

## 2026-11-27 speed ticket register and printable notices

- **Implementation.** Added an authenticated Speed tickets register, one ticket per eligible approved capture, generated references, a printable A4 site notice, and audited draft, finalize and void actions. The notice uses the approved capture and protected camera image, with recipient and applicable site rule confirmed by an operator. The document is a Midpoint site notice. Municipal statutory wording, payment and delivery are outside the current workflow.
- **Testing.** The production Docker build, unit tests and [GitHub validation](https://github.com/blendproperty/speed-camera/actions/runs/45984187893) passed. The PostgreSQL smoke test passed for the existing review and CSV flow plus private register access, held capture rejection, duplicate create, draft notice and evidence URL, finalization controls, finalized edit refusal, register filtering, voiding and audit. The test uses synthetic captures. The portal provides a browser print layout; production PDF output and acceptance remain unverified.
- **Commit and push.** Implementation `a4a2016` was promoted to `main` and staged in the VPS checkout. This follow-up records validation and the vehicle-data example.
- **Merge.** Direct fast-forward promotion to `main`.
- **Deployment and configuration.** Live readback confirmed the previous browser sign-in fix is deployed, with `Referrer-Policy: same-origin`; the operator reports sign-in and CSV export work. The ticketing image requires a privileged build and recreation of the VPS web container. The database adds the new ticket table on initialization.
- **Live production verification.** Live ticketing, genuine camera evidence, production backup and restore, operator acceptance, site enforcement and approved issue, delivery or payment rules remain open.
- **Vehicle register evidence.** The supplied example shows registration, vehicle descriptors, registered owner and effective period. Hikvision documents a read-only advanced vehicle search supporting a plate filter and effective dates. Its live availability, response mapping, authorization and exact matching behavior on Midpoint remain unverified. The example was not imported. Tickets currently require operator-entered recipient verification. An effective vehicle record is a candidate match and does not establish who was driving.

## 2026-11-27 browser sign-in origin fix

- **Implementation.** Use the `same-origin` referrer policy so a native form POST to this app includes its own origin. The previous `no-referrer` policy caused the browser to send a null origin. The app continues to require the exact configured origin and CSRF tokens on authenticated actions.
- **Testing.** Reproduced the public error by clicking Sign in in Chromium. After rebuilding the isolated Docker stack, a native browser form signed in with a disposable account and opened Capture review. The native sign-out form returned to login. Unit tests and the Docker smoke test passed, including rejection of foreign and null Origins.
- **Commit and push.** The fix and context are promoted to `main` and staged in the VPS source checkout.
- **Merge.** Direct fast-forward promotion to `main`.
- **Deployment and configuration.** The existing public Traefik web container needs a privileged rebuild and recreation. The available SSH session requires interactive sudo for Docker.
- **Live production verification.** The pre-fix browser failure is verified. Public native sign-in with the corrected image and operator acceptance remain pending. The prior HikCentral, capture and evidence, backup and policy gates remain open.

## 2026-11-27 public HTTPS verified

- **Implementation and testing.** No application code changed during verification. The public sign-in page rendered successfully. A same-origin form submission with empty credentials returned the expected HTTP 303 to the login error page, and anonymous CSV export returned HTTP 401.
- **Commit and push.** The VPS cutover ran from `main` at `d8ea251`. This follow-up records live results and changes documentation only.
- **Merge.** No application merge was needed for the cutover.
- **Deployment and configuration.** The administrator started the Traefik cutover. The shell was interrupted during the early certificate checks, after the public web container had started. Subsequent independent checks confirmed the public route stayed active and the previous VPS loopback listener was no longer accepting connections.
- **Live production verification.** `https://speed-camera.srv938083.hstgr.cloud` presents a trusted Let's Encrypt certificate for the correct name, health returns HTTP 200 with `{"status":"ok"}`, and HTTP redirects to HTTPS. Successful sign-in with a named operator and operator acceptance remain unverified. HikCentral polling, genuine capture and evidence verification, production backup restore, and the evidence policy remain open.

## 2026-11-27 public HTTPS cutover preparation

- **Implementation.** Added a VPS administrator cutover script for the existing Traefik configuration. It switches the web origin to HTTPS and checks the public certificate, health, sign-in origin and unauthenticated export restriction. The existing private configuration is restored if verification fails.
- **Testing.** Shell syntax and Compose configuration checked. VPS checkpoint confirmed private health and host DNS. The proposed public hostname did not yet present a trusted certificate.
- **Commit, push and merge.** Cutover preparation is promoted directly to `main` with this context. No pull request or runtime application build is needed for the configuration change.
- **Deployment and configuration.** Public cutover requires interactive sudo on the VPS because the available SSH account has no Docker socket access. The private pilot is running. The cutover does not activate HikCentral polling.
- **Live production verification.** Public HTTPS and real operator sign-in are pending. Camera capture validation and the existing operator acceptance, backup and evidence policy gates remain open.

## 2026-11-27 VPS pilot activation

- **Implementation.** No application changes. The pilot uses the previously validated implementation at `66a223ce0242ede374312127bbef8ed7ba1cfdf8`.
- **Testing.** The administrator's activation transcript shows a successful image build, creation of the pilot operator, and healthy PostgreSQL and web containers. An independent SSH check confirmed health HTTP 200 with `{"status":"ok"}`, login HTTP 200 and anonymous CSV export HTTP 401 on the VPS loopback address.
- **Commit and push.** Activation used the verified VPS `main` checkout at `57da7e4380410e235609934982a3e6bbfd8e1633`. The activation evidence is recorded in this documentation-only follow-up.
- **Merge.** No application merge or promotion was needed for activation.
- **Deployment and configuration.** The VPS administrator ran the pilot installer with sudo. The web service is available through VPS loopback on port 3189. The private pilot uses PostgreSQL and starts with HikCentral sync disabled. The production Traefik route remains pending.
- **Live pilot verification and open gates.** Loopback availability and the anonymous access restriction were verified. A named operator sign-in, operator acceptance, production backup and restore, approved HTTPS access, evidence policy, and the signed HikCentral connection with a trusted certificate and a genuine Midpoint camera capture remain pending.

## 2026-11-27 internal pilot implementation

- **Implementation.** Next.js operator console, separate PostgreSQL schema and volume, Docker web and HikCentral worker, and Traefik override following the EMS Entry Tracking deployment pattern. Includes named operator authentication, camera setup and sync status, bounded Artemis polling with per-camera checkpoints and stable IDs, evidence retrieval and hashing, held and review states, reasoned internal decisions, audit history and an approved-only CSV. The EMS reference repository was read at `087dfcb7345e1bc4068f1d49e87485643df6483e`. No EMS changes were needed.
- **Testing.** Four local unit checks passed. Next.js production build passed on the host and in Docker. An isolated PostgreSQL 17 and Docker smoke test passed for sign-in, CSRF, camera creation, repeated ingestion, four evidence/classification states, authenticated evidence retrieval, held and duplicate decision prevention, approval, CSV, audit and sign-out. A PostgreSQL custom-format dump restored to a separate disposable database with all four expected capture states. Local Traefik v3 returned HTTP-to-HTTPS redirect, health 200 and protected export 401 using its local test certificate. Sign-in layout was inspected in a browser. The npm production dependency audit reported zero known vulnerabilities. [GitHub validation run 45978877100](https://github.com/blendproperty/speed-camera/actions/runs/45978877100) passed on the implementation commit.
- **Commit and push.** Initial implementation and context at `66a223ce0242ede374312127bbef8ed7ba1cfdf8` were pushed directly to the previously empty `main` branch. The VPS stage cloned that exact commit and verified the tracked project context. This evidence entry is a documentation-only follow-up.
- **Merge.** Initial branch publication. A pull request merge is unnecessary for the empty repository.
- **Deployment and configuration.** Local validation uses disposable fixtures. A clean source checkout was staged in `~/speed-camera` on the VPS and the pilot installer passed its shell syntax check. Docker Compose is installed, but the SSH account cannot access Docker and sudo requires an interactive password. Rootless Docker is unavailable because `newuidmap` is absent. The pilot installer is designed to bind the app to loopback and start with HikCentral polling disabled. It has not been run on the VPS.
- **Live production verification.** The live gateway catalogue lists vehicle records and image retrieval, and Hikvision documents optional `vehicleSpeed`. The VPS connects to the gateway, but the presented certificate is self-signed and fails address validation. No authenticated provider request or actual Midpoint infringement has been verified. Live web deployment and TLS routing remain pending.
- **Open gates.** Privileged VPS deployment, signed gateway requests with a trusted matching TLS certificate, authorized read-only credentials, exact camera IDs, a genuine capture with speed and its unit and matching picture, camera and applicable speed-limit verification, operator acceptance, production backup and restore, and approval of evidence access, retention and ticketing handoff. The application keeps ticket issuance and notifications outside its internal review workflow.
