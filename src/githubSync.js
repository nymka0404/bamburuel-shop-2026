function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

export async function commitStoreDataToGitHub({
  owner,
  repo,
  branch = "main",
  path = "public/store-data.json",
  token,
  payload,
  message = "chore: update store data from admin",
}) {
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };

  let sha = undefined;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    const err = await getRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub GET failed (${getRes.status})`);
  }

  const jsonText = JSON.stringify(payload, null, 2);
  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message,
      content: toBase64Utf8(jsonText),
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  const result = await putRes.json().catch(() => ({}));
  if (!putRes.ok) {
    throw new Error(result.message || `GitHub PUT failed (${putRes.status})`);
  }

  return result;
}
