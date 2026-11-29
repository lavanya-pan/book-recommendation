package com.sds.bookrecommendation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * One logged action of a user on a book (VIEW, CLICK or SAVE).
 * Person 4's trending list counts these rows from the last 7 days.
 */
@Entity
@Table(name = "interactions")
public class Interaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id")
    private Book book;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InteractionType type;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    /** Empty constructor required by JPA. */
    public Interaction() {
    }

    /** Creates an interaction of the given type; the time is set to now. */
    public Interaction(User user, Book book, InteractionType type) {
        this.user = user;
        this.book = book;
        this.type = type;
    }

    /** Returns the id. */
    public Long getId() { return id; }
    /** Sets the id. */
    public void setId(Long id) { this.id = id; }

    /** Returns the user. */
    public User getUser() { return user; }
    /** Sets the user. */
    public void setUser(User user) { this.user = user; }

    /** Returns the book. */
    public Book getBook() { return book; }
    /** Sets the book. */
    public void setBook(Book book) { this.book = book; }

    /** Returns the type. */
    public InteractionType getType() { return type; }
    /** Sets the type. */
    public void setType(InteractionType type) { this.type = type; }

    /** Returns the time the record was created. */
    public LocalDateTime getCreatedAt() { return createdAt; }
    /** Sets the time the record was created. */
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}