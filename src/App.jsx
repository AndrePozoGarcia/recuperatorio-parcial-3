import { useEffect, useState } from "react";
import PeliculaCard from "./PeliculaCard";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";

function App() {
  const [series, setSeries] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
      </div>

      {loading && <p>Cargando series...</p>}

      {!loading && error && <p role="alert">{error}</p>}

      {!loading && !error && series.length === 0 && (
        <p>No se encontraron series para mostrar.</p>
      )}

      {!loading && !error && series.length > 0 && (
        <div>
          {series.map((serie) => {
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
              />
            );
          })}
        </div>
      )}
    </main>
  );
}

export default App;