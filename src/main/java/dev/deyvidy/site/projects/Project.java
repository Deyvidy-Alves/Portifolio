package dev.deyvidy.site.projects;

import java.util.List;

public record Project(
        String slug,
        String lang,
        String title,
        ProjectStatus status,
        String track,
        String summary,
        List<String> stack,
        int order,
        String bodyHtml
) {
    public boolean planned() {
        return status.isPlanned();
    }

    public boolean isStudy() {
        return "study".equals(track);
    }
}
