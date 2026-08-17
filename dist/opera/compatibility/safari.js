

export function hasSafariBrowsingData() {
  return typeof browser !== 'undefined' &&
    Boolean(browser.browsingData?.remove);
}

export const SAFARI_NOTES = {
  browsingDataLimited:
    'Safari has limited browsingData API support. Some cleanup options may not be available.',
  packagingRequired:
    'Safari extensions require macOS and Xcode for packaging. See SAFARI_BUILD.md.',
};
