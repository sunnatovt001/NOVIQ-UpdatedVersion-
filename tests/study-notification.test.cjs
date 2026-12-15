const test = require('node:test');
const assert = require('node:assert/strict');

test('stored study notifications follow locale without changing the saved values', async () => {
  const { localizeStudyNotification } = await import('../src/lib/localizeStudyNotification.ts');
  for (const [type, title, body] of [
    ['streak', 'Daily progress check', 'Current streak: 12. Complete one focused session to keep momentum.'],
    ['reminder', 'Study reminder', 'Your daily target is 12 minutes. Plan one session for today.'],
    ['review', 'Deck reviews due', '12 flashcards are ready for spaced repetition review.'],
  ]) {
    const item = Object.freeze({type, title, body, id: 'saved'});
    for (const locale of ['uz', 'ru']) {
      const translated = localizeStudyNotification(item, locale);
      assert.notEqual(translated.title, title);
      assert.notEqual(translated.body, body);
      assert.match(translated.body, /12/);
      assert.equal(translated.id, item.id);
    }
    assert.equal(localizeStudyNotification(item, 'en'), item);
  }
  const custom = {type: 'system', title: 'News', body: 'Hello'};
  assert.equal(localizeStudyNotification(custom, 'uz'), custom);
});
