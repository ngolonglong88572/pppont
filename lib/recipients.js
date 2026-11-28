import 'server-only';
import { getData, setData } from './store';

const KEY = 'recipients';

export async function listRecipients() {
  let d;
  try { d = await getData(KEY); } catch { return []; }
  return Array.isArray(d) ? d : [];
}
export async function saveRecipients(arr) {
  await setData(KEY, arr);
  return arr;
}
export async function addRecipient(r) {
  const all = await listRecipients();
  all.unshift(r);
  return saveRecipients(all);
}
export async function removeRecipient(token) {
  const all = await listRecipients();
  return saveRecipients(all.filter((x) => x.token !== token));
}
export async function findRecipient(token) {
  return (await listRecipients()).find((x) => x.token === token) || null;
}
