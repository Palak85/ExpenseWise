package com.expensewise;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * Base integration test class verifying context loads.
 */
@SpringBootTest
@ActiveProfiles("test")
class ExpenseWiseApplicationTests {

    @Test
    void contextLoads() {
        // Verifies the Spring context initialized cleanly
    }
}
