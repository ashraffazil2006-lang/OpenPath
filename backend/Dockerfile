# Stage 1: Build the Spring Boot executable JAR using Maven + Eclipse Temurin Java 17
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app

# Download Maven dependencies first so Docker layer caching speeds up rebuilds
COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline

# Copy backend source code and package the JAR (automated tests run separately via mvn test)
COPY src ./src
RUN mvn -B -ntp clean package -DskipTests && cp target/openpath-backend-*.jar app.jar

# Stage 2: Minimal Java 17 JRE runtime container
FROM eclipse-temurin:17-jre
WORKDIR /app

# Run as a non-root user inside the container
RUN addgroup --system openpath && adduser --system --ingroup openpath openpath
USER openpath

COPY --from=build /app/app.jar /app/app.jar

# Railway assigns PORT dynamically at runtime; 8080 is used when running Docker locally
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java -XX:MaxRAMPercentage=75.0 -Dserver.port=${PORT:-8080} -jar /app/app.jar"]
