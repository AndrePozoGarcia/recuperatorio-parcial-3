function PeliculaCard({ titulo, año, calificacion, imagen }) {
  return (
    <article>
      {imagen ? (
        <img src={imagen} alt={`Póster de ${titulo}`} />
      ) : (
        <div>Sin imagen</div>
      )}
      <h2>{titulo}</h2>
      <p>Año: {año}</p>
      <p>Calificación: {calificacion ? Number(calificacion).toFixed(1) : "N/A"}</p>
    </article>
  );
}

export default PeliculaCard;