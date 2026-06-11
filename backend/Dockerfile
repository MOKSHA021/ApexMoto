# ============================================================================
# ApexMoto Backend — Multi-stage Docker Build (Java 21 + Gradle)
# ============================================================================

# --- Stage 1: Build ---
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY gradle/ gradle/
COPY gradlew build.gradle settings.gradle ./
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon || true
COPY src/ src/
RUN ./gradlew bootJar --no-daemon -x test

# --- Stage 2: Runtime ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S apexmoto && adduser -S apexmoto -G apexmoto
COPY --from=builder /app/build/libs/*.jar app.jar
USER apexmoto
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
