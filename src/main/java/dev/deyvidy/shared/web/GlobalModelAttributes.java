package dev.deyvidy.shared.web;

import dev.deyvidy.shared.config.CspNonceFilter;
import dev.deyvidy.shared.config.SiteProperties;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice
public class GlobalModelAttributes {

    private final SiteProperties site;

    public GlobalModelAttributes(SiteProperties site) {
        this.site = site;
    }

    @ModelAttribute("site")
    SiteProperties site() {
        return site;
    }

    @ModelAttribute("nonce")
    String nonce(HttpServletRequest request) {
        Object n = request.getAttribute(CspNonceFilter.ATTRIBUTE);
        return n == null ? "" : n.toString();
    }

    @ModelAttribute("renderedAt")
    long renderedAt() {
        return System.currentTimeMillis();
    }

    @ModelAttribute
    void i18nLinks(HttpServletRequest request, org.springframework.ui.Model model) {
        String uri = request.getRequestURI();
        boolean english = uri.equals("/en") || uri.startsWith("/en/");

        String ptPath;
        String enPath;
        if (english) {
            enPath = uri;
            ptPath = uri.equals("/en") ? "/" : uri.substring(3);
        } else {
            ptPath = uri;
            enPath = uri.equals("/") ? "/en" : "/en" + uri;
        }

        String lang = english ? "en" : "pt";
        model.addAttribute("lang", lang);
        model.addAttribute("htmlLang", english ? "en" : "pt-BR");
        model.addAttribute("ogLocale", english ? "en_US" : "pt_BR");
        model.addAttribute("base", english ? "/en" : "");
        model.addAttribute("casesPath", english ? "/en/cases/" : "/casos/");
        model.addAttribute("homeHref", english ? "/en" : "/");
        model.addAttribute("ptPath", ptPath);
        model.addAttribute("enPath", enPath);
        model.addAttribute("altHref", english ? ptPath : enPath);
        model.addAttribute("canonicalUrl", site.baseUrl() + (english ? enPath : ptPath));
        model.addAttribute("ptUrl", site.baseUrl() + ptPath);
        model.addAttribute("enUrl", site.baseUrl() + enPath);
        model.addAttribute("jsonLd", jsonLd(english));
    }

    @ModelAttribute
    void eagerCsrf(HttpServletRequest request) {
        Object token = request.getAttribute(CsrfToken.class.getName());
        if (token instanceof CsrfToken csrf) {
            csrf.getToken();
        }
    }

    private String jsonLd(boolean english) {
        String jobTitle = english
                ? "Software Engineer, Backend, Infrastructure and Cloud"
                : "Engenheiro de Software, Back-end, Infraestrutura e Cloud";
        return """
                {"@context":"https://schema.org","@type":"Person",\
                "name":"Deyvidy Alves",\
                "jobTitle":"%s",\
                "url":"%s","email":"%s",\
                "sameAs":["%s","%s"],\
                "address":{"@type":"PostalAddress","addressLocality":"Icó","addressRegion":"CE","addressCountry":"BR"},\
                "knowsAbout":["Java","Spring Boot","Apache Kafka","PostgreSQL","Redis","Docker","Kubernetes","Linux","Cloud"]}\
                """.formatted(jobTitle, site.baseUrl(), site.contactEmail(), site.github(), site.linkedin());
    }
}
