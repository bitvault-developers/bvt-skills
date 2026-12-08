// Starter test: the window opens and shows something. Add your own tests next to it,
// or make them from a flow: node <skill>/scripts/hands.mjs codify my-flow.json e2e/specs/my-flow.e2e.mjs --to wdio
describe('app', () => {
  it('opens a window with content', async () => {
    await expect($('body')).toBeDisplayed();
    expect((await $('body').getText()).trim().length).toBeGreaterThan(0);
  });
  it('has a window title', async () => {
    expect((await browser.getTitle()).length).toBeGreaterThan(0);
  });
});
// Example for a Rust command (change the labels to yours):
//   await $('//label[contains(normalize-space(.), "Your name")]//input').setValue('Ana');
//   await $('//button[normalize-space(.)="Ask Rust"]').click();
//   await expect($('#answer')).toHaveText('Hello Ana, from Rust');
// WebKit on Linux needs a moment to repaint before a screenshot: await browser.pause(300) first.
