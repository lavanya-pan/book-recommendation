package com.sds.bookrecommendation.service;

import com.sds.bookrecommendation.dto.BookRequest;
import com.sds.bookrecommendation.dto.BookResponse;
import com.sds.bookrecommendation.dto.PageResponse;
import com.sds.bookrecommendation.entity.Book;
import com.sds.bookrecommendation.exception.BookNotFoundException;
import com.sds.bookrecommendation.repository.BookRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for BookService, using a mocked repository (no database needed).
 */
@ExtendWith(MockitoExtension.class)
class BookServiceTest {

    @Mock
    private BookRepository bookRepository;

    @InjectMocks
    private BookService bookService;

    /** Builds a small book for the tests. */
    private Book book(String title) {
        Book book = new Book();
        book.setTitle(title);
        book.setAuthor("Test Author");
        book.setGenre("fantasy");
        return book;
    }

    /** Builds a valid request with the given title. */
    private BookRequest request(String title) {
        return new BookRequest(title, "Test Author", "fantasy", "A description", 2000, null, 300, "tag1, tag2");
    }

    @Test
    void addBookTrimsTextAndStartsWithZeroRatings() {
        when(bookRepository.save(any(Book.class))).thenAnswer(inv -> inv.getArgument(0));

        BookResponse response = bookService.addBook(
                new BookRequest("  New Book  ", " Author ", "fantasy", null, 2020, null, 300, null));

        assertEquals("New Book", response.title());
        assertEquals("Author", response.author());
        assertEquals(0.0, response.avgRating(), 0.0001);
        assertEquals(0, response.ratingCount());
    }

    @Test
    void getBookReturnsTheBook() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book("Dune")));

        assertEquals("Dune", bookService.getBook(1L).title());
    }

    @Test
    void getBookUnknownIdThrows() {
        when(bookRepository.findById(99L)).thenReturn(Optional.empty());

        BookNotFoundException ex = assertThrows(BookNotFoundException.class, () -> bookService.getBook(99L));

        assertTrue(ex.getMessage().contains("99"));
    }

    @Test
    void updateBookChangesFieldsButKeepsRatings() {
        Book existing = book("Old title");
        existing.setAvgRating(4.5);
        existing.setRatingCount(10);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(bookRepository.save(any(Book.class))).thenAnswer(inv -> inv.getArgument(0));

        BookResponse response = bookService.updateBook(1L, request("New title"));

        assertEquals("New title", response.title());
        assertEquals(4.5, response.avgRating(), 0.0001);
        assertEquals(10, response.ratingCount());
    }

    @Test
    void updateBookUnknownIdThrowsAndSavesNothing() {
        when(bookRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(BookNotFoundException.class, () -> bookService.updateBook(99L, request("X")));

        verify(bookRepository, never()).save(any(Book.class));
    }

    @Test
    void deleteBookRemovesExistingBook() {
        when(bookRepository.existsById(1L)).thenReturn(true);

        bookService.deleteBook(1L);

        verify(bookRepository).deleteById(1L);
    }

    @Test
    void deleteBookUnknownIdThrowsAndDeletesNothing() {
        when(bookRepository.existsById(99L)).thenReturn(false);

        assertThrows(BookNotFoundException.class, () -> bookService.deleteBook(99L));

        verify(bookRepository, never()).deleteById(any(Long.class));
    }

    @Test
    void getAllBooksCapsPageSizeAt100() {
        when(bookRepository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(book("A"))));

        PageResponse<BookResponse> page = bookService.getAllBooks(0, 500, "title,asc");

        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        verify(bookRepository).findAll(captor.capture());
        assertEquals(100, captor.getValue().getPageSize());
        assertEquals(1, page.content().size());
    }

    @Test
    void getAllBooksRejectsBadPageOrSize() {
        assertThrows(IllegalArgumentException.class, () -> bookService.getAllBooks(-1, 20, "title,asc"));
        assertThrows(IllegalArgumentException.class, () -> bookService.getAllBooks(0, 0, "title,asc"));
    }

    @Test
    void searchBooksTurnsNullFiltersIntoEmptyText() {
        when(bookRepository.searchFiltered(eq(""), eq(""), eq(0.0), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(book("Harry"))));

        PageResponse<BookResponse> page = bookService.searchBooks(null, null, 0.0, 0, 20, "title,asc");

        assertEquals(1, page.content().size());
    }

    @Test
    void searchBooksTrimsText() {
        when(bookRepository.searchFiltered(eq("harry"), eq("fantasy"), eq(4.0), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(book("Harry"))));

        PageResponse<BookResponse> page = bookService.searchBooks("  harry  ", " fantasy ", 4.0, 0, 20, "title,asc");

        assertEquals(1, page.content().size());
    }

    @Test
    void parseSortBuildsSortWithIdTieBreaker() {
        Sort sort = BookService.parseSort("avgRating,desc");

        assertEquals(Sort.Direction.DESC, sort.getOrderFor("avgRating").getDirection());
        assertEquals(Sort.Direction.ASC, sort.getOrderFor("id").getDirection());
    }

    @Test
    void parseSortDefaultsToTitleAscending() {
        Sort sort = BookService.parseSort(null);

        assertEquals(Sort.Direction.ASC, sort.getOrderFor("title").getDirection());
    }

    @Test
    void parseSortRejectsUnknownFieldOrDirection() {
        assertThrows(IllegalArgumentException.class, () -> BookService.parseSort("banana,asc"));
        assertThrows(IllegalArgumentException.class, () -> BookService.parseSort("title,sideways"));
    }

    @Test
    void getGenresReturnsRepositoryList() {
        when(bookRepository.findAllGenres()).thenReturn(List.of("fantasy", "sci-fi"));

        assertEquals(List.of("fantasy", "sci-fi"), bookService.getGenres());
    }
}