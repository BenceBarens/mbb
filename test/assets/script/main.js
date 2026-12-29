const hasMouse = window.matchMedia('(pointer: fine)').matches;

if (hasMouse) {
  const blob = document.createElement('div');
  blob.classList.add('blob');
  document.body.appendChild(blob);

  window.addEventListener('pointermove', (event) => {
    const { clientX, clientY } = event;

    blob.animate({
      left: `${clientX}px`,
      top: `${clientY}px`
    }, { 
      duration: 2000,
      fill: 'forwards' 
    });
  });
}