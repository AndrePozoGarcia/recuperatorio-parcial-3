import { useEffect, useState } from "react";
import PeliculaCard from "./PeliculaCard";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";
const FAVORITOS_STORAGE_KEY = "seriesFavoritas";

function App() {
  const [series, setSeries] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [soloFavoritas, setSoloFavoritas] = useState(false);
  const [serieSeleccionada, setSerieSeleccionada] = useState(null);
  const [favoritos, setFavoritos] = useState(() => {
    try {
      const guardado = localStorage.getItem(FAVORITOS_STORAGE_KEY);
      const parsed = guardado ? JSON.parse(guardado) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITOS_STORAGE_KEY, JSON.stringify(favoritos));
    } catch {}
  }, [favoritos]);

  const toggleFavorito = (id) => {
    setFavoritos((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLimpiar = () => {
    setBusqueda("");
    setBusquedaDebounced("");
    setSoloFavoritas(false);
    setPage(1);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setBusquedaDebounced(busqueda.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [busqueda]);

  useEffect(() => {
    const controller = new AbortController();

    const obtenerSeries = async () => {
      setLoading(true);
      setError(null);

      try {
        const query = encodeURIComponent(busquedaDebounced);
        const endpoint = busquedaDebounced
          ? `${BASE_URL}/search/tv?api_key=${API_KEY}&language=es-ES&query=${query}&page=${page}`
          : `${BASE_URL}/tv/top_rated?api_key=${API_KEY}&language=es-ES&page=${page}`;

        const response = await fetch(endpoint, { signal: controller.signal });

        if (!response.ok) {
          throw new Error("No se pudieron cargar las series desde TMDB.");
        }

        const data = await response.json();
        setSeries(Array.isArray(data.results) ? data.results : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Ocurrió un error al consultar la API.");
          setSeries([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    obtenerSeries();

    return () => controller.abort();
  }, [busquedaDebounced, page]);

  const seriesFiltradas = soloFavoritas
    ? series.filter((serie) => favoritos.includes(serie.id))
    : series;

  return (
    <main>
      <h1>Series de TV Mejor Calificadas</h1>

      <div>
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar serie por título..."
          aria-label="Buscar serie por título"
        />

        <label>
          <input
            type="checkbox"
            checked={soloFavoritas}
            onChange={(e) => setSoloFavoritas(e.target.checked)}
          />
          Solo Favoritas
        </label>

        <button type="button" onClick={handleLimpiar}>
          Limpiar
        </button>
      </div>

      {loading && <p>Cargando series...</p>}

      {!loading && error && <p role="alert">{error}</p>}

      {!loading && !error && seriesFiltradas.length === 0 && (
        <p>No se encontraron series para mostrar.</p>
      )}

      {!loading && !error && seriesFiltradas.length > 0 && (
        <div>
          {seriesFiltradas.map((serie) => {
            const fechaEstreno = serie.first_air_date || "";
            const año = fechaEstreno ? fechaEstreno.slice(0, 4) : "N/A";
            const imagen = serie.poster_path
              ? `${IMG_BASE_URL}${serie.poster_path}`
              : "";

            return (
              <PeliculaCard
                key={serie.id}
                id={serie.id}
                titulo={serie.name}
                año={año}
                calificacion={serie.vote_average}
                imagen={imagen}
                isFavorito={favoritos.includes(serie.id)}
                onToggleFavorito={toggleFavorito}
                onClick={() => setSerieSeleccionada(serie)}
              />
            );
          })}
        </div>
      )}

      {serieSeleccionada && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSerieSeleccionada(null)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSerieSeleccionada(null)}
              aria-label="Cerrar modal"
            >
              Cerrar
            </button>
            <h2>{serieSeleccionada.name}</h2>
            <p>
              Fecha de primera emisión:{" "}
              {serieSeleccionada.first_air_date || "No disponible"}
            </p>
            <p>
              Calificación:{" "}
              {serieSeleccionada.vote_average
                ? Number(serieSeleccionada.vote_average).toFixed(1)
                : "N/A"}
            </p>
            <p>{serieSeleccionada.overview || "Sin sinopsis disponible."}</p>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;