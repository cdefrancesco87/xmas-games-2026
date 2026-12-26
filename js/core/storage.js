// Record e preferenze salvati nel browser

function loadText(k) {
  try {
    return localStorage.getItem(k);
  } catch (e) {
    return null;
  }
}

const load = (k) => Number(loadText(k)) || 0;

function save(k, v) {
  try {
    localStorage.setItem(k, v);
  } catch (e) {}
}
