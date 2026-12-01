# syntax=docker/dockerfile:1

FROM debian:bookworm-slim AS css
ARG TAILWIND_VERSION=v3.4.14
WORKDIR /build
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN curl -sSL -o tailwindcss \
      https://github.com/tailwindlabs/tailwindcss/releases/download/${TAILWIND_VERSION}/tailwindcss-linux-x64 \
    && chmod +x tailwindcss
COPY tailwind.config.js ./
COPY src/main/css ./src/main/css
COPY src/main/resources/templates ./src/main/resources/templates
RUN ./tailwindcss -c tailwind.config.js -i src/main/css/app.css -o dist/app.css --minify

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml ./
RUN mvn -B -q dependency:go-offline
COPY src ./src
COPY --from=css /build/dist/app.css ./src/main/resources/static/css/app.css
RUN mvn -B -q clean package -Dtailwind.skip=true -DskipTests
RUN java -Djarmode=layertools -jar target/site.jar extract --destination target/layers

FROM eclipse-temurin:21-jre-jammy AS runtime
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app --home /app app
COPY --from=build /app/target/layers/dependencies/ ./
COPY --from=build /app/target/layers/spring-boot-loader/ ./
COPY --from=build /app/target/layers/snapshot-dependencies/ ./
COPY --from=build /app/target/layers/application/ ./
USER app
ENV JAVA_OPTS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC -Xss512k -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
    CMD ["sh", "-c", "exec 3<>/dev/tcp/127.0.0.1/${PORT:-8080}; echo -e 'GET /actuator/health HTTP/1.0\\r\\n\\r\\n' >&3; grep -q UP <&3"]
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS org.springframework.boot.loader.launch.JarLauncher"]
