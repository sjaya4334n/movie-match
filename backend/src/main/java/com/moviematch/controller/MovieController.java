package com.moviematch.controller;

import com.moviematch.model.Movie;
import com.moviematch.service.MovieService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
public class MovieController {

    private final MovieService movieService;

    // GET /api/movies
    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies() {
        return ResponseEntity.ok(movieService.getAllMovies());
    }

    // GET /api/movies/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id) {
        return movieService.getMovieById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // GET /api/movies/search?title=inception
    @GetMapping("/search")
    public ResponseEntity<List<Movie>> searchByTitle(@RequestParam String title) {
        return ResponseEntity.ok(movieService.searchByTitle(title));
    }

    // GET /api/movies/genre/{genre}
    @GetMapping("/genre/{genre}")
    public ResponseEntity<List<Movie>> filterByGenre(@PathVariable String genre) {
        return ResponseEntity.ok(movieService.filterByGenre(genre));
    }

    // GET /api/movies/mood/{mood}
    @GetMapping("/mood/{mood}")
    public ResponseEntity<List<Movie>> filterByMood(@PathVariable String mood) {
        return ResponseEntity.ok(movieService.filterByMood(mood));
    }

    // GET /api/movies/trending
    @GetMapping("/trending")
    public ResponseEntity<List<Movie>> getTrending() {
        return ResponseEntity.ok(movieService.getTrending());
    }

    // GET /api/movies/latest
    @GetMapping("/latest")
    public ResponseEntity<List<Movie>> getLatest() {
        return ResponseEntity.ok(movieService.getLatest());
    }

    // GET /api/movies/random
    @GetMapping("/random")
    public ResponseEntity<Movie> getRandom() {
        Movie movie = movieService.getRandom();
        if (movie == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(movie);
    }

    // GET /api/movies/genres
    @GetMapping("/genres")
    public ResponseEntity<List<String>> getAllGenres() {
        return ResponseEntity.ok(movieService.getAllGenres());
    }

    // GET /api/movies/moods
    @GetMapping("/moods")
    public ResponseEntity<List<String>> getAllMoods() {
        return ResponseEntity.ok(movieService.getAllMoods());
    }

    // POST /api/movies (Admin)
    @PostMapping
    public ResponseEntity<Movie> addMovie(@Valid @RequestBody Movie movie) {
        return ResponseEntity.ok(movieService.addMovie(movie));
    }

    // PUT /api/movies/{id} (Admin)
    @PutMapping("/{id}")
    public ResponseEntity<Movie> updateMovie(@PathVariable Long id, @Valid @RequestBody Movie movie) {
        return movieService.updateMovie(id, movie)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/movies/{id} (Admin)
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteMovie(@PathVariable Long id) {
        boolean deleted = movieService.deleteMovie(id);
        if (deleted) {
            return ResponseEntity.ok(Map.of("message", "Movie deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}
