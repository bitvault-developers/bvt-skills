// clone_guard.rs — Tauri (desktop) signing, Rust side.
//
// In Tauri the Rust layer is your vault: do the signing here, NOT in the webview
// (the webview `dist` is public and can be read). Expose one command the
// frontend calls; the private key stays in Rust / the OS keychain.
//
// Cargo.toml:
//   p256 = { version = "0.13", features = ["ecdsa"] }
//   sha2 = "0.10"
//   base64 = "0.22"
//   rand_core = { version = "0.6", features = ["getrandom"] }
//   keyring = "2"          # store the key in the OS keychain (Keychain/Credential Manager/libsecret)
//
// Flow mirrors the JS clients: generate a P-256 key once, keep it in the OS
// keychain, register the public key (SPKI) with your server, then sign
// method+path+bodyHash+ts+nonce on every request. Signature is raw r||s to match
// the server's dsaEncoding 'ieee-p1363'.

use p256::ecdsa::{signature::Signer, Signature, SigningKey, VerifyingKey};
use p256::pkcs8::EncodePublicKey;
use sha2::{Digest, Sha256};
use base64::{engine::general_purpose::STANDARD as B64, Engine};

const KEYRING_SERVICE: &str = "com.example.app"; // your app id
const KEYRING_USER: &str = "clone-guard-signing";

// Load the signing key from the OS keychain, or create + store it on first run.
fn load_or_create_key() -> SigningKey {
    let entry = keyring::Entry::new(KEYRING_SERVICE, KEYRING_USER).expect("keyring");
    if let Ok(secret) = entry.get_password() {
        if let Ok(bytes) = B64.decode(secret) {
            if let Ok(k) = SigningKey::from_slice(&bytes) {
                return k;
            }
        }
    }
    let key = SigningKey::random(&mut rand_core::OsRng);
    let _ = entry.set_password(&B64.encode(key.to_bytes()));
    key
}

fn public_key_spki_b64(key: &SigningKey) -> String {
    let vk: VerifyingKey = *key.verifying_key();
    let der = vk.to_public_key_der().expect("spki");
    B64.encode(der.as_bytes())
}

// #[tauri::command]  — call this from the frontend before each protected request.
pub fn guard_headers(method: String, path: String, body: String, ts: String, nonce: String)
    -> (String, String) // (pubkey_b64, sig_b64)
{
    let key = load_or_create_key();

    let body_hash = B64.encode(Sha256::digest(body.as_bytes()));
    let canonical = format!("{}\n{}\n{}\n{}\n{}", method.to_uppercase(), path, body_hash, ts, nonce);

    let sig: Signature = key.sign(canonical.as_bytes());
    // raw r||s (fixed 64 bytes) == WebCrypto / server 'ieee-p1363'
    let sig_b64 = B64.encode(sig.to_bytes());

    (public_key_spki_b64(&key), sig_b64)
}

// Register the public key with your server once (first run), same /device/register
// endpoint as the JS clients. Desktop has no App Attest/Play Integrity; use
// licensing + device binding + behavioral detection as the trust signals here.
