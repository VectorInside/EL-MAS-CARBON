// Arranque: pinta el mensaje de reservación y muestra la vista que indique la dirección.
pinta();
ver();
// Enlaces directos (#fotos, #llegar): las animaciones cambian el alto de la página, así que se coloca al terminar de cargar.
addEventListener('load',()=>{
  const el=$(location.hash.slice(1));
  if(el&&!['inicio','menu'].includes(el.id)&&scrollY<innerHeight) el.scrollIntoView({behavior:'instant'});
});
