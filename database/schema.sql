-- Movie Match Database Schema
-- Run this file in MySQL before starting the application

CREATE DATABASE IF NOT EXISTS moviematch CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE moviematch;

CREATE TABLE IF NOT EXISTS movies (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    genre       VARCHAR(100) NOT NULL,
    mood        VARCHAR(100) NOT NULL,
    rating      DECIMAL(3,1) NOT NULL DEFAULT 0.0,
    image_url   VARCHAR(500),
    description TEXT,
    release_year INT,
    is_trending  BOOLEAN DEFAULT FALSE,
    is_latest    BOOLEAN DEFAULT FALSE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
    id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

-- Seed admin user (password: admin123)
INSERT INTO admins (username, password) VALUES ('admin', 'admin123')
ON DUPLICATE KEY UPDATE username = username;

-- Seed movies data
INSERT INTO movies (title, genre, mood, rating, image_url, description, release_year, is_trending, is_latest) VALUES
('Inception', 'Sci-Fi', 'Thriller', 9.0, 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', 2010, TRUE, FALSE),
('The Dark Knight', 'Action', 'Action', 9.0, 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', 'Batman faces the Joker, a criminal mastermind who plunges Gotham into chaos.', 2008, TRUE, FALSE),
('Interstellar', 'Sci-Fi', 'Happy', 8.6, 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.', 2014, TRUE, FALSE),
('Titanic', 'Romance', 'Romantic', 7.8, 'https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg', 'A love story aboard the ill-fated R.M.S. Titanic.', 1997, FALSE, FALSE),
('The Shawshank Redemption', 'Drama', 'Sad', 9.3, 'https://image.tmdb.org/t/p/w500/lyQBXzOQSuE59IsHyhrp0qIiPAz.jpg', 'Two imprisoned men bond over a number of years, finding solace and eventual redemption.', 1994, FALSE, FALSE),
('Avengers: Endgame', 'Action', 'Action', 8.4, 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg', 'The Avengers assemble once more to reverse Thanos'' actions and restore balance to the universe.', 2019, TRUE, FALSE),
('La La Land', 'Musical', 'Happy', 8.0, 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', 'While navigating their careers in Los Angeles, a pianist and an actress fall in love.', 2016, FALSE, FALSE),
('Get Out', 'Horror', 'Thriller', 7.7, 'https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg', 'A young African-American man visits his white girlfriend''s family estate for a weekend getaway.', 2017, FALSE, FALSE),
('Parasite', 'Thriller', 'Thriller', 8.5, 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', 'A poor family schemes to become employed by a wealthy family by infiltrating their household.', 2019, TRUE, TRUE),
('The Notebook', 'Romance', 'Romantic', 7.8, 'https://image.tmdb.org/t/p/w500/rNzQyW4f8B8cQeg7Dgj3n6eT5k9.jpg', 'A poor yet passionate young man falls in love with a rich young woman.', 2004, FALSE, FALSE),
('Dune', 'Sci-Fi', 'Action', 8.0, 'https://image.tmdb.org/t/p/w500/d5NXSklpcvkCgnpLIOUh3p9WT9y.jpg', 'A noble family becomes embroiled in a war for control over the galaxy''s most valuable asset.', 2021, TRUE, TRUE),
('Spider-Man: No Way Home', 'Action', 'Happy', 8.2, 'https://image.tmdb.org/t/p/w500/uJYYizSuA9Y3DCs0qS4qWvHfZg4.jpg', 'Peter Parker''s identity is revealed and he asks Doctor Strange for help.', 2021, TRUE, TRUE),
('The Batman', 'Action', 'Thriller', 7.8, 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg', 'When the Riddler, a sadistic serial killer, begins murdering key political figures in Gotham...', 2022, FALSE, TRUE),
('Everything Everywhere All at Once', 'Sci-Fi', 'Happy', 8.0, 'https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg', 'A middle-aged Chinese immigrant is swept up in an insane adventure with parallel universes.', 2022, FALSE, TRUE),
('Top Gun: Maverick', 'Action', 'Action', 8.3, 'https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg', 'Maverick must confront his deepest fears while training a new generation of pilots.', 2022, TRUE, TRUE),
('Hereditary', 'Horror', 'Thriller', 7.3, 'https://image.tmdb.org/t/p/w500/lodB9bzNLPAbIdBGqNTOX5y1e8.jpg', 'A grieving family is haunted by tragic and disturbing occurrences after a grandmother''s death.', 2018, FALSE, FALSE),
('Schindler''s List', 'Drama', 'Sad', 9.0, 'https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg', 'Oskar Schindler saves Polish-Jewish refugees during the Holocaust.', 1993, FALSE, FALSE),
('Pride & Prejudice', 'Romance', 'Romantic', 7.8, 'https://image.tmdb.org/t/p/w500/bwAMQaMhFpgX4Q8Wv79d5Rma13f.jpg', 'Sparks fly when spirited Elizabeth Bennet meets the proud Mr. Darcy.', 2005, FALSE, FALSE),
('Joker', 'Drama', 'Sad', 8.4, 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', 'The origin story of Arthur Fleck, a man disregarded by society who becomes the infamous Joker.', 2019, TRUE, FALSE),
('Oppenheimer', 'Drama', 'Thriller', 8.5, 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.', 2023, TRUE, TRUE),
('Barbie', 'Comedy', 'Happy', 7.0, 'https://image.tmdb.org/t/p/w500/iuFNMS8vlzmfa58EpLyMd5MoDo5.jpg', 'Barbie and Ken go on a journey of self-discovery after being expelled from Barbieland.', 2023, TRUE, TRUE),
('The Conjuring', 'Horror', 'Thriller', 7.5, 'https://image.tmdb.org/t/p/w500/wVYREutTvI2tmxr6ujrHT704wGF.jpg', 'Paranormal investigators Ed and Lorraine Warren work to help a family terrorized by a dark presence.', 2013, FALSE, FALSE),
('Forrest Gump', 'Drama', 'Happy', 8.8, 'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg', 'The presidencies of Kennedy and Johnson through the eyes of Forrest Gump.', 1994, FALSE, FALSE),
('Mad Max: Fury Road', 'Action', 'Action', 8.1, 'https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', 'In a post-apocalyptic world, a woman rebels against a tyrannical ruler in the desert wasteland.', 2015, FALSE, FALSE);

-- Add index for performance
CREATE INDEX idx_genre ON movies(genre);
CREATE INDEX idx_mood ON movies(mood);
CREATE INDEX idx_trending ON movies(is_trending);
CREATE INDEX idx_latest ON movies(is_latest);
