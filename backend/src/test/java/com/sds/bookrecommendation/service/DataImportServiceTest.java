package com.sds.bookrecommendation.service;

import com.sds.bookrecommendation.dto.ImportSummary;
import com.sds.bookrecommendation.entity.Book;
import com.sds.bookrecommendation.repository.BookRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Tests for the CSV import: genre mapping, CSV parsing and a small sample import
 * (src/test/resources/import-test) with a blank title, a duplicate and an untagged book.
 */
@ExtendWith(MockitoExtension.class)
class DataImportServiceTest {

    private static final String BOOKS = "import-test/books.csv";
    private static final String TAGS = "import-test/tags.csv";
    private static final String BOOK_TAGS = "import-test/book_tags.csv";

    @Mock
    private BookRepository bookRepository;

    @InjectMocks
    private DataImportService importService;

    @Test
    void parseLineKeepsCommasAndQuotesInsideQuotedValues() {
        List<String> fields = DataImportService.parseLine("1,\"Title, with comma\",\"He said \"\"hi\"\"\",x");

        assertEquals(List.of("1", "Title, with comma", "He said \"hi\"", "x"), fields);
    }

    @Test
    void pickGenreAddsCountsOfAliasTags() {
        List<DataImportService.TagCount> tags = List.of(
                new DataImportService.TagCount("science-fiction", 30),
                new DataImportService.TagCount("dystopian", 30),
                new DataImportService.TagCount("romance", 50),
                new DataImportService.TagCount("fiction", 900));

        assertEquals("sci-fi", DataImportService.pickGenre(tags));
    }

    @Test
    void pickGenreReturnsNullWhenNothingMatches() {
        assertNull(DataImportService.pickGenre(List.of(new DataImportService.TagCount("fiction", 10))));
        assertNull(DataImportService.pickGenre(List.of()));
    }

    @Test
    void everyAliasPointsToAnOfficialGenre() {
        DataImportService.GENRE_ALIASES.values()
                .forEach(genre -> assertTrue(DataImportService.OFFICIAL_GENRES.contains(genre), genre));
    }

    @Test
    void everyOfficialGenreHasAnAlias() {
        DataImportService.OFFICIAL_GENRES
                .forEach(genre -> assertTrue(DataImportService.GENRE_ALIASES.containsValue(genre), genre));
    }

    @Test
    void officialGenresMatchTheTeamList() {
        assertEquals(List.of("fantasy", "adventure", "sci-fi", "mystery", "crime", "thriller", "romance",
                "history", "non-fiction", "philosophy", "science", "biography", "classics", "contemporary",
                "humor", "young-adult", "poetry", "horror"), DataImportService.OFFICIAL_GENRES);
    }

    @Test
    @SuppressWarnings("unchecked")
    void importSavesValidBooksAndSkipsBlankAndDuplicateRows() {
        ImportSummary summary = importService.importBooks(BOOKS, TAGS, BOOK_TAGS);

        assertEquals(5, summary.totalRows());
        assertEquals(3, summary.imported());
        assertEquals(1, summary.skippedBlankTitle());
        assertEquals(1, summary.skippedDuplicate());
        assertEquals(1, summary.fallbackGenre());

        ArgumentCaptor<List<Book>> captor = ArgumentCaptor.forClass(List.class);
        verify(bookRepository).saveAll(captor.capture());
        List<Book> saved = captor.getValue();
        assertEquals(3, saved.size());

        Book dune = saved.get(0);
        assertEquals("Dune, Part One", dune.getTitle());
        assertEquals("Frank Herbert", dune.getAuthor());
        assertEquals("sci-fi", dune.getGenre());
        assertEquals("science-fiction", dune.getTags());
        assertEquals(Integer.valueOf(1965), dune.getPublishedYear());
        assertEquals("https://example.com/dune.jpg", dune.getCoverUrl());
        assertEquals(4.2, dune.getAvgRating(), 0.0001);
        assertEquals(1000, dune.getRatingCount());

        assertEquals("fantasy", saved.get(1).getGenre());
        assertEquals("contemporary", saved.get(2).getGenre());
        assertNull(saved.get(2).getPublishedYear());
        assertNull(saved.get(2).getCoverUrl());
    }

    @Test
    void importSkipsBooksAlreadyInTheDatabase() {
        Book existing = new Book();
        existing.setTitle("Dune, Part One");
        existing.setAuthor("Frank Herbert");
        when(bookRepository.findAll()).thenReturn(List.of(existing));

        ImportSummary summary = importService.importBooks(BOOKS, TAGS, BOOK_TAGS);

        assertEquals(2, summary.imported());
        assertEquals(2, summary.skippedDuplicate());
    }

    @Test
    void importMissingFileFailsWithReadableMessage() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> importService.importBooks("import-test/nope.csv", TAGS, BOOK_TAGS));

        assertTrue(ex.getMessage().contains("nope.csv"));
    }
}