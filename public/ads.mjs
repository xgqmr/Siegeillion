// Puts ad units on the results screen. Never on the start screen or during a round.
import { ADS } from './ads-config.mjs';

// Builds made on your own computer draw dashed boxes instead, so real ads are never loaded or clicked.
const isPreview = () => !!document.querySelector('meta[name="ads-preview"]');

export function showAd(container, slot, [width, height], { preview = isPreview() } = {}) {
  const id = ADS.slots[slot];
  if (!preview && !id) return false;
  const label = document.createElement('p');
  label.className = 'ad-label';
  label.textContent = 'Advertisements';
  const unit = document.createElement(preview ? 'div' : 'ins');
  unit.className = preview ? 'ad-unit ad-preview' : 'ad-unit adsbygoogle';
  unit.style.cssText = `display:inline-block;width:${width}px;height:${height}px`;
  if (preview) unit.textContent = `${slot} ad ${width}×${height}`;
  else {
    unit.dataset.adClient = ADS.client;
    unit.dataset.adSlot = id;
  }
  container.replaceChildren(label, unit);
  container.hidden = false;
  if (!preview) {
    // An ad blocker can stop the script; the game carries on regardless.
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* no ad */ }
  }
  return true;
}

export function clearAds(...containers) {
  for (const container of containers) {
    if (!container) continue;
    container.replaceChildren();
    container.hidden = true;
  }
}
