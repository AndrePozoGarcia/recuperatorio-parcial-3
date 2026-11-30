function PeliculaCard({
  id,
  titulo,
  año,
  calificacion,
  imagen,
  isFavorito,
  onToggleFavorito,
  onClick,
}) {
  const handleFavoritoClick = (e) => {
    e.stopPropagation();
    onToggleFavorito(id);
  };

  return (
    <article onClick={onClick}>
      {imagen ? (
        <img src={imagen} alt={`Póster de ${titulo}`} />
      ) : (
        <div>Sin imagen</div>
      )}
      <h2>{titulo}</h2>
      <p>Año: {año}</p>
      <p>
        Calificación: {calificacion ? Number(calificacion).toFixed(1) : "N/A"}
      </p>
      <button
        type="button"
        onClick={handleFavoritoClick}
        aria-label={
          isFavorito
            ? `Quitar ${titulo} de favoritas`
            : `Agregar ${titulo} a favoritas`
        }
        aria-pressed={isFavorito}
      >
        {isFavorito ? "♥" : "♡"}
      </button>
    </article>
  );
}

export default PeliculaCard;