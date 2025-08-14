// Optional Captain sprite (always drawn tiny)
export const capImg = new Image();
capImg.src = './assets/captain.png';
export let capReady = false;
capImg.onload = () => capReady = true;
