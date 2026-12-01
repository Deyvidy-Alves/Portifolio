package dev.deyvidy.site.projects;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ProjectRepositoryTest {

    private final ProjectRepository repository = new ProjectRepository();

    @Test
    void loadsBothLanguagesFromClasspath() {
        repository.load();

        List<Project> pt = repository.all("pt");
        List<Project> en = repository.all("en");

        assertThat(pt).hasSizeGreaterThanOrEqualTo(2);
        assertThat(en).hasSameSizeAs(pt);
        assertThat(pt).allSatisfy(p -> {
            assertThat(p.lang()).isEqualTo("pt");
            assertThat(p.slug()).isNotBlank();
            assertThat(p.stack()).isNotEmpty();
        });
        assertThat(pt).isSortedAccordingTo((a, b) -> Integer.compare(a.order(), b.order()));
    }

    @Test
    void findsBySlugAndLanguage() {
        repository.load();
        assertThat(repository.bySlug("pipeline-midia", "pt")).isPresent();
        assertThat(repository.bySlug("pipeline-midia", "en")).isPresent();
        assertThat(repository.bySlug("pipeline-midia", "pt").get().title())
                .isNotEqualTo(repository.bySlug("pipeline-midia", "en").get().title());
        assertThat(repository.bySlug("nao-existe", "pt")).isEmpty();
    }

    @Test
    void parsesValidFrontMatterAndBody() {
        String raw = """
                ---
                slug: exemplo
                title: Projeto exemplo
                status: planned
                summary: Resumo curto
                stack:
                  - Java 21
                order: 3
                ---

                ## Problema

                Texto do problema.
                """;

        Project project = repository.parse("exemplo.pt.md", "pt", raw);

        assertThat(project.slug()).isEqualTo("exemplo");
        assertThat(project.lang()).isEqualTo("pt");
        assertThat(project.status()).isEqualTo(ProjectStatus.PLANNED);
        assertThat(project.stack()).containsExactly("Java 21");
        assertThat(project.bodyHtml()).contains("<h2>Problema</h2>");
    }

    @Test
    void rejectsMissingFrontMatter() {
        assertThatThrownBy(() -> repository.parse("ruim.pt.md", "pt", "sem front matter"))
                .isInstanceOf(ProjectFormatException.class)
                .hasMessageContaining("ruim.pt.md");
    }

    @Test
    void rejectsInvalidStatus() {
        String raw = """
                ---
                slug: x
                title: X
                status: concluido
                summary: s
                stack:
                  - Java
                order: 1
                ---
                corpo
                """;
        assertThatThrownBy(() -> repository.parse("x.pt.md", "pt", raw))
                .isInstanceOf(ProjectFormatException.class)
                .hasMessageContaining("status");
    }

    @Test
    void rejectsMissingRequiredField() {
        String raw = """
                ---
                slug: x
                status: planned
                summary: s
                stack:
                  - Java
                order: 1
                ---
                corpo
                """;
        assertThatThrownBy(() -> repository.parse("x.pt.md", "pt", raw))
                .isInstanceOf(ProjectFormatException.class)
                .hasMessageContaining("title");
    }
}
