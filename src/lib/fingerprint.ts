async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function getVoterFingerprint(): Promise<string> {
  const storageKey = 'voter_fingerprint';
  let fingerprint = localStorage.getItem(storageKey);

  if (!fingerprint) {
    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      !!window.sessionStorage,
      !!window.localStorage,
      Math.random().toString(36).substring(7)
    ].join('|');

    fingerprint = await hashString(components);
    localStorage.setItem(storageKey, fingerprint);
  }

  return fingerprint;
}

export async function getIPHash(): Promise<string> {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return await hashString(data.ip);
  } catch (error) {
    console.warn('Could not fetch IP address, using fallback', error);
    return await hashString('fallback-ip-' + Date.now());
  }
}
