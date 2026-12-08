# Security testing authorisation (template; have a lawyer review before use)

**Client (system owner):** ______________________  **Authorised signer and role:** ______________________
**Tester:** ______________________

1. **Permission.** The Client authorises the Tester to perform security testing of the systems listed in Scope, during the Test Window, using the Allowed Methods. The signer confirms they have authority over these systems and over any third-party hosting terms that apply.
2. **Scope (exact hosts / apps / repositories):** ______________________
   Environment: [ ] staging  [ ] local copy  [ ] production (passive checks only)
3. **Out of scope:** third-party services (payment, auth, CDN, hosting provider systems), other tenants, anything not listed above.
4. **Test window:** from __________ to __________ (time zone ______).
5. **Allowed methods:** code and configuration review; dependency and secret scanning; passive live-site checks; access-control tests with test accounts supplied by the Client; low-rate automated scanning on staging.
6. **Not allowed:** denial of service; password guessing against real accounts; social engineering; accessing, copying or changing real user data; destructive actions; persistence.
7. **Ownership proof.** The Client will publish the verification token supplied by the Tester on each in-scope host before testing starts.
8. **Data handling.** The Tester collects the minimum evidence needed, stores it encrypted, shares it only with the Client's named contacts, and deletes it within ____ days of the final report.
9. **Contacts and emergency stop.** Client contact: __________ (phone ______). Either party may stop testing at any time.
10. **Nature of the work.** This is an automated-plus-reviewed security assessment. It reduces risk; it does not guarantee the absence of vulnerabilities and is not a certification.
11. **Liability and confidentiality:** per the services agreement dated __________.

Client signature / date: ______________________    Tester signature / date: ______________________
