async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.details?.join('. ') || data?.error || 'Unable to reach the API');
  return data;
}

export const api = {
  list: () => request('/subscriptions'),
  create: data => request('/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/subscriptions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: id => request(`/subscriptions/${id}`, { method: 'DELETE' })
};
