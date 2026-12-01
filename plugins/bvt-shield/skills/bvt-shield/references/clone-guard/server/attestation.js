// attestation.js — prove the request comes from a GENUINE, unmodified build of
// YOUR app, not a clone or a repackage. This is what a clone can never fake.
//
// Real verification is platform-specific and needs your Google/Apple keys, so
// this file is an interface with the exact libraries and steps. Until you add
// your keys, set MODE = 'allow-dev' to test request-signing first, then switch
// to 'enforce' before release.

const ATTESTATION = {
  MODE: 'allow-dev', // 'allow-dev' (accept all, for testing) | 'enforce' (real check)

  android: {
    // Google Play Integrity API.
    // npm i google-auth-library  (or googleapis playintegrity v1)
    // Flow: your server already handed the app a nonce. The app returns an
    // integrity token. You decode it server-side and check the verdicts.
    packageName: 'com.example.app',      // your real Android package name
    cloudProjectNumber: 0,               // from Google Cloud console
    requireDeviceIntegrity: true,        // deviceRecognitionVerdict must contain MEETS_DEVICE_INTEGRITY
    requireAppRecognized: true,          // appRecognitionVerdict must be PLAY_RECOGNIZED
  },

  ios: {
    // Apple App Attest.
    // npm i node-app-attest  (or appattest-checker)
    // Flow: first run sends an attestation object (enrol the key); later calls
    // send assertions. You verify the cert chain to Apple's App Attest root,
    // check rpId hash == SHA-256 of your App ID, and that the counter increases.
    appId: 'TEAMID.com.example.app', // your Team ID + bundle ID
    requireProductionEnv: true,          // reject the attest sandbox in production
  },
};

// Verify an attestation token for a given nonce + the public key being enrolled.
// Returns { ok: boolean, reason?: string }.
async function verifyAttestation({ platform, token, nonce, pubkeyB64 }) {
  if (ATTESTATION.MODE === 'allow-dev') {
    return { ok: true, reason: 'dev-mode (attestation not enforced yet)' };
  }

  try {
    if (platform === 'android') {
      // const verdict = await decodeAndVerifyPlayIntegrity(token, nonce, ATTESTATION.android);
      // if (ATTESTATION.android.requireAppRecognized &&
      //     verdict.appIntegrity.appRecognitionVerdict !== 'PLAY_RECOGNIZED')
      //   return { ok: false, reason: 'app not Play-recognized' };
      // if (ATTESTATION.android.requireDeviceIntegrity &&
      //     !verdict.deviceIntegrity.deviceRecognitionVerdict.includes('MEETS_DEVICE_INTEGRITY'))
      //   return { ok: false, reason: 'device integrity failed' };
      // bind the token to the nonce you issued and to pubkeyB64:
      // if (verdict.requestDetails.nonce !== nonce) return { ok:false, reason:'nonce mismatch' };
      // return { ok: true };
      throw new Error('Play Integrity verify not implemented — add google-auth-library + keys');
    }

    if (platform === 'ios') {
      // const r = await verifyAppAttest(token, nonce, pubkeyB64, ATTESTATION.ios);
      // checks: cert chain -> Apple root, rpId hash == SHA256(appId), counter++,
      //         challenge == nonce, prod environment.
      // return { ok: r.valid, reason: r.reason };
      throw new Error('App Attest verify not implemented — add node-app-attest + keys');
    }

    if (platform === 'web' || platform === 'extension') {
      // No hardware attestation on the open web. Lean on behavioral detection
      // and honeytokens instead; treat web as lower-trust. Optionally require a
      // short-lived server session + device fingerprint here.
      return { ok: true, reason: 'web: no hardware attestation (use behavioral layer)' };
    }

    return { ok: false, reason: 'unknown platform' };
  } catch (e) {
    return { ok: false, reason: 'attestation error: ' + e.message };
  }
}

module.exports = { ATTESTATION, verifyAttestation };
