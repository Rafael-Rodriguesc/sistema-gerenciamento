FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn --batch-mode --no-transfer-progress dependency:go-offline

COPY BackEnd ./BackEnd
RUN mvn --batch-mode --no-transfer-progress -DskipTests clean package

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

RUN useradd --system --create-home --shell /usr/sbin/nologin bioclin
COPY --from=build /app/target/bioclin-api.jar /app/bioclin-api.jar
RUN chown bioclin:bioclin /app/bioclin-api.jar

USER bioclin
ENV BIOCLIN_API_PORT=8080
EXPOSE 8080

ENTRYPOINT ["java", "--add-modules", "jdk.httpserver", "-jar", "/app/bioclin-api.jar"]
