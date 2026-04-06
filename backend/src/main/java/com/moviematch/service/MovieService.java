package com.moviematch.service;

import com.moviematch.model.Movie;
import com.moviematch.repository.MovieRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MovieService {

    private final MovieRepository movieRepository;

    public List<Movie> getAllMovies() {
        return movieRepository.findAll();
    }

    public Optional<Movie> getMovieById(Long id) {
        return movieRepository.findById(id);
    }

    public List<Movie> searchByTitle(String title) {
        return movieRepository.findByTitleContainingIgnoreCase(title);
    }

    public List<Movie> filterByGenre(String genre) {
        return movieRepository.findByGenreIgnoreCase(genre);
    }

    public List<Movie> filterByMood(String mood) {
        return movieRepository.findByMoodIgnoreCase(mood);
    }

    public List<Movie> getTrending() {
        return movieRepository.findByIsTrendingTrue();
    }

    public List<Movie> getLatest() {
        return movieRepository.findByIsLatestTrue();
    }

    public Movie getRandom() {
        return movieRepository.findRandom();
    }

    public Movie addMovie(Movie movie) {
        return movieRepository.save(movie);
    }

    public Optional<Movie> updateMovie(Long id, Movie updated) {
        return movieRepository.findById(id).map(existing -> {
            existing.setTitle(updated.getTitle());
            existing.setGenre(updated.getGenre());
            existing.setMood(updated.getMood());
            existing.setRating(updated.getRating());
            existing.setImageUrl(updated.getImageUrl());
            existing.setDescription(updated.getDescription());
            existing.setReleaseYear(updated.getReleaseYear());
            existing.setIsTrending(updated.getIsTrending());
            existing.setIsLatest(updated.getIsLatest());
            return movieRepository.save(existing);
        });
    }

    public boolean deleteMovie(Long id) {
        if (movieRepository.existsById(id)) {
            movieRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<String> getAllGenres() {
        return movieRepository.findAllGenres();
    }

    public List<String> getAllMoods() {
        return movieRepository.findAllMoods();
    }

    public List<Movie> filterByGenreAndMood(String genre, String mood) {
        return movieRepository.findByGenreIgnoreCaseAndMoodIgnoreCase(genre, mood);
    }
}
