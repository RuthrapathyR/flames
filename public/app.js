const form = document.querySelector('#flames-form');
const button = document.querySelector('#submit');
const result = document.querySelector('#result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const first = form.elements.first.value;
  const second = form.elements.second.value;
  if (!first.trim() || !second.trim()) {
    result.hidden = false;
    result.textContent = 'Please enter both names.';
    return;
  }
  button.disabled = true;
  button.firstChild.textContent = 'Reading the letters ';
  result.hidden = true;
  try {
    const response = await fetch('/api/flames', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first, second })
    });
    if (!response.ok) throw new Error('The game could not be played right now. Please try again.');
    const data = await response.json();
    result.replaceChildren();
    if (data.result) {
      const label = document.createElement('span');
      label.className = 'result-label';
      label.textContent = 'THE LETTERS SAY';
      const title = document.createElement('strong');
      title.textContent = data.result + ' ✳';
      const detail = document.createElement('span');
      detail.className = 'result-detail';
      detail.textContent = `${data.count} letters left · ${data.letter} is for ${data.result}`;
      result.append(label, title, detail);
    } else {
      result.textContent = data.message;
    }
  } catch (error) {
    result.textContent = error.message || 'Something went wrong. Please try again.';
  } finally {
    result.hidden = false;
    button.disabled = false;
    button.firstChild.textContent = 'See what sparks ';
  }
});
