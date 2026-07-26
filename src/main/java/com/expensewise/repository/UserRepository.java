package com.expensewise.repository;

import com.expensewise.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

/**
 * UserRepository provides database CRUD operations for the User entity.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find a user by their email address.
     * @param email The email to search for.
     * @return An Optional containing the User if found, or empty otherwise.
     */
    Optional<User> findByEmail(String email);

    /**
     * Check if a user exists with the given email address.
     * @param email The email to check.
     * @return true if a user exists, false otherwise.
     */
    boolean existsByEmail(String email);
}
