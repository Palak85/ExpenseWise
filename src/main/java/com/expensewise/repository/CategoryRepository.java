package com.expensewise.repository;

import com.expensewise.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

/**
 * CategoryRepository manages database records for categories.
 */
@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * Find a category by name and type.
     */
    Optional<Category> findByNameAndType(String name, com.expensewise.entity.TransactionType type);

    /**
     * Check if a category exists by name and type.
     */
    boolean existsByNameAndType(String name, com.expensewise.entity.TransactionType type);
}
