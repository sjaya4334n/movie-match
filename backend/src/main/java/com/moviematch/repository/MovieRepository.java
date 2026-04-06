package com.moviematch.repository;

import com.moviematch.model.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {

    List<Movie> findByTitleContainingIgnoreCase(String title);

    List<Movie> findByGenreIgnoreCase(String genre);

    List<Movie> findByMoodIgnoreCase(String mood);

    List<Movie> findByIsTrendingTrue();

    List<Movie> findByIsLatestTrue();

    @Query(value = "SELECT * FROM movies ORDER BY RAND() LIMIT 1", nativeQuery = true)
    Movie findRandom();

    List<Movie> findByGenreIgnoreCaseAndMoodIgnoreCase(String genre, String mood);

    @Query("SELECT DISTINCT m.genre FROM Movie m ORDER BY m.genre")
    List<String> findAllGenres();

    @Query("SELECT DISTINCT m.mood FROM Movie m ORDER BY m.mood")
    List<String> findAllMoods();
}
