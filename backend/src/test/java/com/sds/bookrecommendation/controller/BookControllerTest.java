package com.sds.bookrecommendation.controller;

import com.sds.bookrecommendation.dto.BookRequest;
import com.sds.bookrecommendation.dto.BookResponse;
import com.sds.bookrecommendation.dto.PageResponse;
import com.sds.bookrecommendation.exception.BookNotFoundException;
import com.sds.bookrecommendation.exception.GlobalExceptionHandler;
import com.sds.bookrecommendation.service.BookService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * MockMvc tests for BookController. The service is mocked and the shared error handler is
 * attached, so the 404 and 400 responses use the team's error format. Security is not
 * involved here.
 */
@ExtendWith(MockitoExtension.class)
class BookControllerTest {

    private static final String VALID_BODY = "{\"title\":\"Dune\",\"author\":\"Frank Herbert\",\"genre\":\"sci-fi\"}";

    @Mock
    private BookService bookService;

    private MockMvc mockMvc;

    /** Builds a MockMvc around the controller with the shared error handler. */
    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new BookController(bookService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    /** Builds a sample book response. */
    private BookResponse sample() {
        return new BookResponse(1L, "Dune", "Frank Herbert", "sci-fi", null, 1965, null, null, "classic", 4.2, 1000);
    }

    @Test
    void listBooksReturns200WithPage() throws Exception {
        when(bookService.getAllBooks(0, 20, "title,asc"))
                .thenReturn(new PageResponse<>(List.of(sample()), 0, 20, 1, 1));

        mockMvc.perform(get("/api/books"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Dune"));
    }

    @Test
    void listBooksPassesFiltersToSearch() throws Exception {
        when(bookService.searchBooks("dune", "sci-fi", 4.0, 0, 20, "title,asc"))
                .thenReturn(new PageResponse<>(List.of(sample()), 0, 20, 1, 1));

        mockMvc.perform(get("/api/books").param("query", "dune").param("genre", "sci-fi").param("minRating", "4"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].genre").value("sci-fi"));
    }

    @Test
    void getBookReturns200() throws Exception {
        when(bookService.getBook(1L)).thenReturn(sample());

        mockMvc.perform(get("/api/books/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.author").value("Frank Herbert"));
    }

    @Test
    void getBookUnknownIdReturns404InErrorFormat() throws Exception {
        when(bookService.getBook(99L)).thenThrow(new BookNotFoundException(99L));

        mockMvc.perform(get("/api/books/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Book not found with id 99"))
                .andExpect(jsonPath("$.error").exists())
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void badSortReturns400() throws Exception {
        when(bookService.getAllBooks(0, 20, "banana"))
                .thenThrow(new IllegalArgumentException("Cannot sort by 'banana'"));

        mockMvc.perform(get("/api/books").param("sort", "banana"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Cannot sort by 'banana'"));
    }

    @Test
    void createBookReturns201() throws Exception {
        when(bookService.addBook(any(BookRequest.class))).thenReturn(sample());

        mockMvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Dune"));
    }

    @Test
    void createBookWithBlankTitleReturns400() throws Exception {
        mockMvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"author\":\"A\",\"genre\":\"fantasy\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(containsString("title")));

        verify(bookService, never()).addBook(any(BookRequest.class));
    }

    @Test
    void updateBookUnknownIdReturns404() throws Exception {
        when(bookService.updateBook(eq(99L), any(BookRequest.class))).thenThrow(new BookNotFoundException(99L));

        mockMvc.perform(put("/api/books/99").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void deleteBookReturns204() throws Exception {
        mockMvc.perform(delete("/api/books/1")).andExpect(status().isNoContent());

        verify(bookService).deleteBook(1L);
    }

    @Test
    void deleteBookUnknownIdReturns404() throws Exception {
        doThrow(new BookNotFoundException(99L)).when(bookService).deleteBook(99L);

        mockMvc.perform(delete("/api/books/99")).andExpect(status().isNotFound());
    }

    @Test
    void listGenresReturns200() throws Exception {
        when(bookService.getGenres()).thenReturn(List.of("fantasy", "sci-fi"));

        mockMvc.perform(get("/api/books/genres"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("fantasy"));
    }
}