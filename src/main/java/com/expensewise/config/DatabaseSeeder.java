package com.expensewise.config;

import com.expensewise.entity.Category;
import com.expensewise.entity.TransactionType;
import com.expensewise.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.Arrays;
import java.util.List;

/**
 * DatabaseSeeder seeds default transaction categories into the MySQL database upon startup.
 */
@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public DatabaseSeeder(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {
        seedCategories();
    }

    private void seedCategories() {
        // Expense Categories to Seed
        List<String> expenseCategories = Arrays.asList(
                "Food", "Transport", "Shopping", "Education", "Entertainment",
                "Medical", "Rent", "Utilities", "Travel", "Bills", "Others"
        );

        // Income Categories to Seed
        List<String> incomeCategories = Arrays.asList(
                "Salary", "Freelancing", "Scholarship", "Bonus", "Business",
                "Investment", "Pocket Money", "Others"
        );

        int seededCount = 0;

        // Save Expense Categories
        for (String name : expenseCategories) {
            if (!categoryRepository.existsByNameAndType(name, TransactionType.EXPENSE)) {
                categoryRepository.save(Category.builder()
                        .name(name)
                        .type(TransactionType.EXPENSE)
                        .build());
                seededCount++;
            }
        }

        // Save Income Categories
        for (String name : incomeCategories) {
            if (!categoryRepository.existsByNameAndType(name, TransactionType.INCOME)) {
                categoryRepository.save(Category.builder()
                        .name(name)
                        .type(TransactionType.INCOME)
                        .build());
                seededCount++;
            }
        }

        if (seededCount > 0) {
            System.out.println(">>> Seeded " + seededCount + " new transaction categories successfully!");
        }
    }
}
