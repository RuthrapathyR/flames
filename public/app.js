const form = document.querySelector('#flames-form');
const button = document.querySelector('#submit');
const result = document.querySelector('#result');
const animation = document.querySelector('#animation');

const pause = (duration) => new Promise((resolve) => setTimeout(resolve, duration));

async function playElimination(count) {
  const letters = ['F', 'L', 'A', 'M', 'E', 'S'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  animation.hidden = false;
  animation.replaceChildren();
  const caption = document.createElement('span');
  caption.className = 'animation-caption';
  caption.textContent = 'FOLLOWING THE LETTERS';
  const track = document.createElement('div');
  track.className = 'letter-track';
  animation.append(caption, track);

  while (letters.length > 1) {
    const eliminatedIndex = (count - 1) % letters.length;
    track.replaceChildren(...letters.map((letter, index) => {
      const item = document.createElement('span');
      item.className = `letter-tile${index === eliminatedIndex ? ' is-out' : ''}`;
      item.textContent = letter;
      return item;
    }));
    if (!reducedMotion) await pause(320);
    letters.splice(eliminatedIndex, 1);
    letters.push(...letters.splice(0, eliminatedIndex));
  }
  track.replaceChildren();
  const survivor = document.createElement('span');
  survivor.className = 'letter-tile is-winner';
  survivor.textContent = letters[0];
  track.append(survivor);
  if (!reducedMotion) await pause(260);
}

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
  animation.hidden = false;
  animation.classList.add('is-loading');
  animation.textContent = 'Gathering the letters…';
  try {
    const response = await fetch('/api/flames', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first, second })
    });
    if (!response.ok) throw new Error('The game could not be played right now. Please try again.');
    const data = await response.json();
    animation.classList.remove('is-loading');
    if (data.result) await playElimination(data.count);
    else animation.hidden = true;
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
    animation.hidden = true;
    result.textContent = error.message || 'Something went wrong. Please try again.';
  } finally {
    result.hidden = false;
    button.disabled = false;
    button.firstChild.textContent = 'See what sparks ';
  }
});
