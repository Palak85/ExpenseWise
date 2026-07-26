# =========================================================================
# Multi-stage Dockerfile for packaging and executing Spring Boot Backend
# =========================================================================

# 1. Build Phase
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copy pom.xml and dependency details
COPY pom.xml .
# Copy source files
COPY src ./src

# Compile and package executable JAR
RUN mvn clean package -DskipTests

# 2. Runtime Phase
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copy the built JAR from compile stage
COPY --from=build /app/target/expensewise-*.jar app.jar

# Expose backend port
EXPOSE 8080

# Run JVM application
ENTRYPOINT ["java", "-jar", "app.jar"]
