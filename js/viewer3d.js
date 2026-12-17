// Interactive 3D board viewer.
// Each .viewer3d element starts as a static render. The 3D model (a GLB carried as base64 in a .js file,
// so it also works when the page is opened from disk) and the <model-viewer> library load when the
// "Rotate in 3D" button is pressed, or as soon as the element is near the screen if it has data-autoload.
(() => {
  const LIBRARY = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.1.0/model-viewer.min.js';
  let library;

  const loadLibrary = () => (library ??= import(LIBRARY));

  const loadModel = (src) => new Promise((resolve, reject) => {
    const name = src.split('/').pop();
    const done = () => (window.__models?.[name] ? resolve(window.__models[name]) : reject(new Error(`${name} has no model`)));
    if (window.__models?.[name]) return done();
    const script = document.createElement('script');
    script.src = src;
    script.onload = done;
    script.onerror = () => reject(new Error(`could not load ${src}`));
    document.head.append(script);
  });

  async function activate(box) {
    if (box.dataset.state) return;
    box.dataset.state = 'loading';
    const button = box.querySelector('.viewer3d-button');
    if (button) button.textContent = 'Loading 3D model…';
    try {
      const [, base64] = await Promise.all([loadLibrary(), loadModel(box.dataset.model)]);
      const blob = await (await fetch(`data:model/gltf-binary;base64,${base64}`)).blob();
      const viewer = document.createElement('model-viewer');
      const attributes = {
        'camera-controls': '',
        'touch-action': 'pan-y',
        'auto-rotate': '',
        'auto-rotate-delay': '0',
        'rotation-per-second': '12deg',
        'camera-orbit': box.dataset.orbit || '-30deg 58deg 85%',
        'shadow-intensity': '1',
        'shadow-softness': '0.8',
        'environment-image': 'neutral',
        'exposure': '0.85',
        'tone-mapping': 'aces',
        'interaction-prompt': 'none',
        'alt': box.dataset.alt || 'Interactive 3D model',
      };
      for (const [name, value] of Object.entries(attributes)) viewer.setAttribute(name, value);
      viewer.addEventListener('load', () => { box.dataset.state = 'ready'; }, { once: true });
      viewer.addEventListener('error', () => { box.dataset.state = 'error'; }, { once: true });
      viewer.src = URL.createObjectURL(blob);
      box.append(viewer);
    } catch (error) {
      box.dataset.state = 'error';
      if (button) button.textContent = '3D view unavailable';
      console.error(error);
    }
  }

  for (const box of document.querySelectorAll('.viewer3d[data-model]')) {
    box.querySelector('.viewer3d-button')?.addEventListener('click', () => activate(box));
    if ('autoload' in box.dataset && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          activate(box);
        }
      }, { rootMargin: '200px' });
      observer.observe(box);
    }
  }
})();
