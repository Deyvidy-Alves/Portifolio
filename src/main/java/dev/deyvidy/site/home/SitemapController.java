package dev.deyvidy.site.home;

import dev.deyvidy.shared.config.SiteProperties;
import dev.deyvidy.site.projects.ProjectRepository;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.List;

@Controller
public class SitemapController {

    private static final String XML_HEADER = """
            <?xml version="1.0" encoding="UTF-8"?>
            <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
                    xmlns:xhtml="http://www.w3.org/1999/xhtml">
            """;

    private final SiteProperties site;
    private final ProjectRepository projects;

    public SitemapController(SiteProperties site, ProjectRepository projects) {
        this.site = site;
        this.projects = projects;
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    @ResponseBody
    public String sitemap() {
        String base = site.baseUrl();
        StringBuilder sb = new StringBuilder(XML_HEADER);

        staticPage(sb, base, "/", "/en");
        staticPage(sb, base, "/casos", "/en/cases");
        staticPage(sb, base, "/contato", "/en/contato");

        List<String> slugs = projects.all("pt").stream().map(p -> p.slug()).distinct().toList();
        for (String slug : slugs) {
            staticPage(sb, base, "/casos/" + slug, "/en/cases/" + slug);
        }

        sb.append("</urlset>");
        return sb.toString();
    }

    private void staticPage(StringBuilder sb, String base, String ptPath, String enPath) {
        sb.append("  <url>\n");
        sb.append("    <loc>").append(base).append(ptPath).append("</loc>\n");
        sb.append("    <xhtml:link rel=\"alternate\" hreflang=\"pt-BR\" href=\"").append(base).append(ptPath).append("\"/>\n");
        sb.append("    <xhtml:link rel=\"alternate\" hreflang=\"en\" href=\"").append(base).append(enPath).append("\"/>\n");
        sb.append("    <changefreq>monthly</changefreq>\n");
        sb.append("  </url>\n");
    }
}
