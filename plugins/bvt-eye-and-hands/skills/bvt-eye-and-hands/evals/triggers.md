# Trigger check for BVT EYE & HANDS

Use these to check that the skill loads when it should and stays quiet when it should not (for example with the skill-creator description tuning). Change the description only if a line here goes wrong.

## Should load the skill

1. Check that login works on my staging site
2. Test my exchange page on a phone screen
3. Take screenshots of bitvault.club on desktop and mobile
4. Are there any broken links on my site?
5. Run an accessibility check on my wallet web app
6. Why is my dashboard page slow? Measure it
7. Does my landing page match the BitVault theme colours?
8. Compare my page with this design image
9. My Playwright test fails with a timeout, fix it
10. Automate filling this form on my admin panel
11. Check that the order book live feed keeps updating
12. Does my trading page leak memory if it stays open?
13. Test that a maker order shows up for the taker
14. Check my API against the openapi.json file
15. Test my wallet extension popup
16. Use BVT EYE & HANDS on localhost:3000
17. Check the cookie banner really blocks trackers
18. Make a PDF report of the site check
19. Check my site in Hindi and Arabic for cut-off text
20. Did anything change visually since the last release?
21. Run the full nightly check on staging and tell me what is new
22. Click around my app at random and find crashes
23. What happens on my trade page when the API is down?
24. Test connect wallet and signing on my dApp
25. Map all pages and forms of my admin panel
26. My login flow broke after the redesign, repair it
27. Does my exchange page look the same in Safari?
28. Test the email code login on staging
29. This test fails only sometimes, check it
30. Show me all the screenshots in one picture
31. Number the buttons on my dashboard so I can pick one
32. Turn my web login test into a Maestro test for the app
33. What does my trade page show when the price API returns 0?
34. Test the buy flow for these 20 coin pairs
35. Run my login check in my own Chrome where I am already signed in
36. What is this orange "BVT EYE & HANDS is working here" badge on my tab?
37. Chrome says "BVT EYE & HANDS" started debugging this browser, what does Cancel do?
38. Stop the BVT run in my Chrome right now
39. Write the login test in plain English, I don't know the selectors
40. Does my exchange lose a cent when I place and cancel an order?
41. What does my trading page show when the price feed freezes?
42. Check my site for leaked seed phrases or API keys
43. Is our cookie banner OK for India's DPDP rules?
44. Test passkey login on staging
45. Run the whole suite every night and tell me only what is new
46. We are upgrading Playwright, what will break?
35. How fast is my site on a slow 3G phone?
36. Add end-to-end tests to my Tauri wallet desktop app
37. Run my staging check in a Cloudflare remote browser and let me watch it
38. Is my Telegram alert bot set up right? Don't send anything
39. Test my Electron desktop app's login flow
40. Is my Electron app set up safely? Check nodeIntegration and the preload

## Should not load the skill

1. Write a Firestore security rule for the users collection
2. Explain how WebSockets work
3. Build me a React login component
4. Reverse-engineer this APK
5. Translate my app into Hindi
6. Make a promo video for BVT
7. Audit this Solidity contract
8. Build the iOS version of my app
9. Summarize this YouTube video
10. What is the price of Bitcoin?
11. Write unit tests for this pure function
12. Design a new landing page for my pool site
13. Set up Cloudflare caching rules
14. Scrape product prices from a shop site I do not own
15. Fix this TypeScript type error
16. Draft a tweet about the listing
17. Review my pull request
18. Create a spreadsheet of exchanges
19. Pentest my server
20. Research the best charting libraries

## Task checks (the real regression test)

`node scripts/selftest.mjs` runs 103 checks (99 without Electron installed for the skill; the real Chrome part runs `selftest-real-chrome.mjs`, 14 checks, and skips itself where no screen or full Chromium is available) (fewer on Firefox and WebKit, where Chromium-only checks are skipped: `BVT_BROWSER=firefox node scripts/selftest.mjs`) against a built-in demo site with planted faults. Run it after every change to the skill and after every Playwright upgrade. A change is good only if all checks still pass.
