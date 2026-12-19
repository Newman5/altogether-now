export function renderResources(container, activity) {
  container.replaceChildren();

  const resources = activity?.resources ?? [];

  container.hidden = resources.length === 0;

  if (!resources.length) return;

  const heading = document.createElement('h3');
  heading.textContent = 'Activity resources';
  container.appendChild(heading);

  resources.forEach(resource => {
    const url = new URL(resource.url, document.baseURI);

    if (!['http:', 'https:'].includes(url.protocol)) return;

    const link = document.createElement('a');
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'resource-link';
    link.textContent = resource.title;

    if (resource.type === 'image') {
      const image = document.createElement('img');
      image.src = url.href;
      image.alt = resource.title;
      image.className = 'resource-image';
      link.prepend(image);
    }

    container.appendChild(link);
  });
}