'use strict';

function isFree(resource) {
  return resource.cost.startsWith('Free');
}

function resourceCard(resource, compact = false) {
  const card = document.createElement(compact ? 'li' : 'article');
  card.className = compact ? 'week-resource' : 'resource-card';

  const link = document.createElement('a');
  link.href = resource.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  if (compact) {
    link.textContent = resource.title;
    const provider = document.createElement('span');
    provider.textContent = ` · ${resource.provider}`;
    card.append(link, provider);
    return card;
  }

  const title = document.createElement('h3');
  const meta = document.createElement('span');
  link.textContent = resource.title;
  meta.className = 'card-meta';
  meta.textContent = resource.provider;
  title.append(link, meta);

  const about = document.createElement('p');
  about.className = 'resource-about';
  about.textContent = resource.about;

  const tags = document.createElement('ul');
  tags.className = 'resource-tags';
  tags.setAttribute('aria-label', 'Details');
  for (const [text, kind] of [[resource.level, 'level'], [resource.cost, isFree(resource) ? 'free' : 'cost'], [resource.licence, 'licence']]) {
    if (!text) continue;
    const tag = document.createElement('li');
    tag.className = `tag tag-${kind}`;
    tag.textContent = text;
    tags.append(tag);
  }

  card.append(title, about, tags);
  card.insertAdjacentHTML('beforeend', '<svg class="plain-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 8h13M9 3l5 5-5 5"/></svg>');
  return card;
}

function setUpLibrary() {
  const list = document.querySelector('#resource-list');
  if (!list) return;

  const search = document.querySelector('#resource-search');
  const level = document.querySelector('#resource-level');
  const freeOnly = document.querySelector('#resource-free');
  const chips = document.querySelector('#category-chips');
  const count = document.querySelector('#library-count');
  let category = new URLSearchParams(location.search).get('category') || '';

  const options = [{ id: '', label: 'All' }, ...RESOURCE_CATEGORIES];
  chips.replaceChildren(...options.map(({ id, label }) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.dataset.category = id;
    const total = id ? RESOURCES.filter((r) => r.category === id).length : RESOURCES.length;
    chip.textContent = `${label} `;
    const number = document.createElement('span');
    number.textContent = total;
    chip.append(number);
    chip.addEventListener('click', () => {
      category = id;
      render();
    });
    return chip;
  }));

  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = RESOURCES.filter((r) =>
      (!category || r.category === category) &&
      (!level.value || r.level === level.value) &&
      (!freeOnly.checked || isFree(r)) &&
      (!query || `${r.title} ${r.provider} ${r.about}`.toLowerCase().includes(query)));

    for (const chip of chips.children) {
      chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
    }
    list.replaceChildren(...matches.map((r) => resourceCard(r)));
    count.textContent = matches.length
      ? `Showing ${matches.length} of ${RESOURCES.length} resources`
      : 'No resources match these filters. Try clearing the search or choosing All.';
  }

  document.querySelector('#library-filters').addEventListener('submit', (event) => event.preventDefault());
  for (const control of [search, level, freeOnly]) control.addEventListener('input', render);
  render();
}

function setUpWeekLinks(root = document) {
  for (const slot of root.querySelectorAll('[data-week-resources]')) {
    const week = Number(slot.dataset.weekResources);
    const picks = RESOURCES.filter((r) => r.week === week);
    if (!picks.length) continue;
    const heading = document.createElement('p');
    heading.className = 'week-resources-title';
    heading.textContent = 'Go deeper';
    const items = document.createElement('ul');
    items.append(...picks.map((r) => resourceCard(r, true)));
    slot.replaceChildren(heading, items);
  }
}

setUpLibrary();
setUpWeekLinks();
