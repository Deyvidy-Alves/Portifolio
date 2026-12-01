package dev.deyvidy.site.i18n;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.fail;

class EmDashTest {

    static Stream<Path> textFiles() throws IOException {
        Path root = Paths.get("src/main/resources");
        return Files.walk(root)
                .filter(Files::isRegularFile)
                .filter(p -> {
                    String name = p.toString();
                    return name.endsWith(".properties")
                            || name.endsWith(".md")
                            || name.endsWith(".html");
                });
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("textFiles")
    void noEmDash(Path file) throws IOException {
        String content = Files.readString(file);
        boolean hasEmDash = content.contains("—") || content.contains("–");
        if (hasEmDash) {
            fail("Em-dash (— or –) found in " + file + ". Remove it.");
        }
    }
}
