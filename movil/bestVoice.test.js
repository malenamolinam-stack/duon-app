import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestVoice } from './bestVoice.js';

const v = (identifier, language, quality = 'Default') => ({ identifier, language, quality });

test('prefers premium, then enhanced, then Mexican Spanish', () => {
  const compactMx = v('com.apple.voice.compact.es-MX.Paulina', 'es-MX');
  const enhancedEs = v('com.apple.voice.enhanced.es-ES.Monica', 'es-ES', 'Enhanced');
  const premiumMx = v('com.apple.voice.premium.es-MX.Paulina', 'es-MX');
  const english = v('com.apple.voice.premium.en-US.Zoe', 'en-US');
  assert.equal(bestVoice([compactMx, english, enhancedEs, premiumMx]), premiumMx.identifier);
  assert.equal(bestVoice([compactMx, enhancedEs]), enhancedEs.identifier);
  assert.equal(bestVoice([v('es-es-x-eea-local', 'es-ES'), v('es-us-x-esd-local', 'es-US')]), 'es-us-x-esd-local');
});

test('no Spanish voice leaves the choice to the phone', () => {
  assert.equal(bestVoice([v('en', 'en-US')]), undefined);
  assert.equal(bestVoice([]), undefined);
});
