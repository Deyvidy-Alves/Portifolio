package dev.deyvidy.site.seo;

import dev.deyvidy.shared.config.SiteProperties;
import dev.deyvidy.site.projects.Project;
import dev.deyvidy.site.projects.ProjectRepository;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SeoController {

    private final SiteProperties site;
    private final ProjectRepository projects;

    public SeoController(SiteProperties site, ProjectRepository projects) {
        this.site = site;
        this.projects = projects;
    }

    @GetMapping(value = "/robots.txt", produces = MediaType.TEXT_PLAIN_VALUE)
    String robots() {
        return """
                User-agent: *
                Allow: /

                Sitemap: %s/sitemap.xml
                """.formatted(base());
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    String sitemap() {
        StringBuilder sb = new StringBuilder();
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        sb.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        url(sb, base() + "/");
        url(sb, base() + "/en");
        for (Project p : projects.all("pt")) {
            if (!p.planned()) {
                url(sb, base() + "/casos/" + p.slug());
            }
        }
        for (Project p : projects.all("en")) {
            if (!p.planned()) {
                url(sb, base() + "/en/cases/" + p.slug());
            }
        }

        sb.append("</urlset>\n");
        return sb.toString();
    }

    private void url(StringBuilder sb, String loc) {
        sb.append("  <url><loc>").append(loc).append("</loc></url>\n");
    }

    private String base() {
        String b = site.baseUrl();
        return b.endsWith("/") ? b.substring(0, b.length() - 1) : b;
    }
}
