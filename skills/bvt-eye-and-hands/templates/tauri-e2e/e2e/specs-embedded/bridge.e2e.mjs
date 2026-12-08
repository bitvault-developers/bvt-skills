// Route B only: run code inside the app, and replace a Rust command with a fake answer.
describe('app bridge (Route B)', () => {
  it('runs code inside the app', async () => {
    const title = await browser.tauri.execute(() => document.title);
    expect(title).toBe(await browser.getTitle());
  });
  // Fake a Rust command (change "greet" and the clicks to yours):
  // it('fakes a Rust command', async () => {
  //   const greet = await browser.tauri.mock('greet');
  //   await greet.mockResolvedValue('Hello from a fake Rust');
  //   await $('//button[normalize-space(.)="Ask Rust"]').click();
  //   await expect($('#answer')).toHaveText('Hello from a fake Rust');
  //   await greet.update(); expect(greet).toHaveBeenCalledTimes(1);
  // });
});
