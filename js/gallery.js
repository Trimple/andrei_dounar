// Lightbox for galleries: click a photo or video to see it full screen, arrow keys or buttons to move, Esc to close.
// A link to an .mp4 opens as a video (looping, muted, with controls); any other link opens as an image.
// Without JavaScript the links simply open the full-size file.
(() => {
  const links = [...document.querySelectorAll('.gallery a[href]')];
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  const isVideo = (href) => /\.(mp4|webm)([?#]|$)/i.test(href);

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML =
    '<figure><img alt=""><video muted loop playsinline controls hidden></video><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-prev" aria-label="Previous">&#8249;</button>' +
    '<button type="button" class="lb-next" aria-label="Next">&#8250;</button>' +
    '<button type="button" class="lb-close" aria-label="Close">&#215;</button>';
  document.body.append(dialog);

  const img = dialog.querySelector('img');
  const video = dialog.querySelector('video');
  const caption = dialog.querySelector('figcaption');
  let current = 0;

  const stopVideo = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  };

  // Low-resolution clips are shown at most at twice their own size, so they don't turn to mush full screen.
  video.addEventListener('loadedmetadata', () => {
    video.style.maxWidth = `${video.videoWidth * 2}px`;
    video.style.maxHeight = `${video.videoHeight * 2}px`;
  });

  const show = (index) => {
    current = (index + links.length) % links.length;
    const link = links[current];
    const label = link.querySelector('img')?.alt || link.querySelector('video')?.getAttribute('aria-label') || '';
    if (isVideo(link.href)) {
      img.hidden = true;
      img.removeAttribute('src');
      video.hidden = false;
      video.style.maxWidth = video.style.maxHeight = '';
      video.src = link.href;
      video.setAttribute('aria-label', label);
      video.play().catch(() => {});
    } else {
      stopVideo();
      video.hidden = true;
      img.hidden = false;
      img.src = link.href;
      img.alt = label;
    }
    caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
  };

  links.forEach((link, index) => link.addEventListener('click', (event) => {
    event.preventDefault();
    show(index);
    dialog.showModal();
  }));

  dialog.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  dialog.querySelector('.lb-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', stopVideo);
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
