package dev.deyvidy.site.projects;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.yaml.YAMLFactory;
import jakarta.annotation.PostConstruct;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Repository
public class ProjectRepository {

    static final String DEFAULT_LANG = "pt";

    private static final Pattern FRONT_MATTER =
            Pattern.compile("^---\\s*\\R(.*?)\\R---\\s*\\R(.*)$", Pattern.DOTALL);
    private static final Pattern FILENAME =
            Pattern.compile("^([a-z0-9-]+)\\.(pt|en)\\.md$");

    private final ObjectMapper yaml = new ObjectMapper(new YAMLFactory());
    private final Parser markdownParser = Parser.builder().build();
    private final HtmlRenderer markdownRenderer = HtmlRenderer.builder().build();

    private List<Project> projects = List.of();

    @PostConstruct
    void load() {
        var resolver = new PathMatchingResourcePatternResolver();
        Resource[] resources;
        try {
            resources = resolver.getResources("classpath:content/projects/*.md");
        } catch (IOException e) {
            throw new IllegalStateException("Nao foi possivel listar os projetos", e);
        }

        List<Project> parsed = new java.util.ArrayList<>();
        for (Resource resource : resources) {
            String filename = resource.getFilename();
            if (filename == null || filename.equalsIgnoreCase("README.md")) {
                continue;
            }
            Matcher m = FILENAME.matcher(filename);
            if (!m.matches()) {
                throw new ProjectFormatException(filename, "nome deve seguir slug.pt.md ou slug.en.md");
            }
            parsed.add(parse(filename, m.group(2), read(resource)));
        }
        parsed.sort(Comparator.comparing(Project::lang)
                .thenComparingInt(Project::order)
                .thenComparing(Project::title));
        this.projects = List.copyOf(parsed);
    }

    private String read(Resource resource) {
        try (InputStream in = resource.getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new ProjectFormatException(resource.getFilename(), "falha ao ler o arquivo", e);
        }
    }

    Project parse(String name, String lang, String raw) {
        Matcher matcher = FRONT_MATTER.matcher(raw.replace("\r\n", "\n"));
        if (!matcher.matches()) {
            throw new ProjectFormatException(name, "front matter YAML ausente ou malformado");
        }

        Map<String, Object> meta;
        try {
            meta = yaml.readValue(matcher.group(1), Map.class);
        } catch (IOException e) {
            throw new ProjectFormatException(name, "YAML invalido no front matter", e);
        }

        String slug = requireText(name, meta, "slug");
        String title = requireText(name, meta, "title");
        String summary = requireText(name, meta, "summary");
        ProjectStatus status = parseStatus(name, meta.get("status"));
        String track = parseTrack(meta.get("track"));
        int order = parseOrder(name, meta.get("order"));
        List<String> stack = parseStack(name, meta.get("stack"));

        String bodyHtml = markdownRenderer.render(markdownParser.parse(matcher.group(2).trim()));

        return new Project(slug, lang, title, status, track, summary, stack, order, bodyHtml);
    }

    private static String requireText(String file, Map<String, Object> meta, String key) {
        Object value = meta.get(key);
        if (value == null || value.toString().isBlank()) {
            throw new ProjectFormatException(file, "campo obrigatorio ausente: " + key);
        }
        return value.toString().trim();
    }

    private static ProjectStatus parseStatus(String file, Object value) {
        if (value == null) {
            throw new ProjectFormatException(file, "campo obrigatorio ausente: status");
        }
        try {
            return ProjectStatus.valueOf(value.toString().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ProjectFormatException(file, "status invalido: " + value + " (use planned ou published)");
        }
    }

    private static String parseTrack(Object value) {
        if (value == null) return "real";
        String v = value.toString().trim().toLowerCase();
        return "study".equals(v) ? "study" : "real";
    }

    private static int parseOrder(String file, Object value) {
        if (value == null) {
            throw new ProjectFormatException(file, "campo obrigatorio ausente: order");
        }
        try {
            return Integer.parseInt(value.toString().trim());
        } catch (NumberFormatException e) {
            throw new ProjectFormatException(file, "order deve ser um numero inteiro");
        }
    }

    @SuppressWarnings("unchecked")
    private static List<String> parseStack(String file, Object value) {
        if (!(value instanceof List<?> list) || list.isEmpty()) {
            throw new ProjectFormatException(file, "stack deve ser uma lista nao vazia");
        }
        return list.stream().map(Object::toString).map(String::trim).toList();
    }

    public List<Project> all(String lang) {
        return projects.stream().filter(p -> p.lang().equals(lang)).toList();
    }

    public Optional<Project> bySlug(String slug, String lang) {
        return projects.stream()
                .filter(p -> p.lang().equals(lang) && p.slug().equals(slug))
                .findFirst();
    }
}
