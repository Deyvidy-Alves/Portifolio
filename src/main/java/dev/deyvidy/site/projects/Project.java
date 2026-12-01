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

    public int readTimeMinutes() {
        String text = bodyHtml.replaceAll("<[^>]+>", " ");
        long words = java.util.Arrays.stream(text.split("\\s+"))
                .filter(w -> !w.isBlank()).count();
        return (int) Math.max(1, Math.round(words / 200.0));
    }
}
