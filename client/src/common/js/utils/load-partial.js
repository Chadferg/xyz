function loadPartial(url, targetSelector) {
  console.log(`Loading partial from ${url} into ${targetSelector}`);
  return fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.text();
    })
    .then(content => {
      const target = document.querySelector(targetSelector);
      if (!target) {
        throw new Error(`Target element ${targetSelector} not found`);
      }
      target.insertAdjacentHTML('beforeend', content);
      console.log(`Successfully loaded partial from ${url}`);
    })
    .catch(error => {
      console.error('Error loading partial:', error);
      throw error;
    });
}
