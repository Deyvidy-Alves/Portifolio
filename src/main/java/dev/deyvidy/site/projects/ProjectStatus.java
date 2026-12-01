package dev.deyvidy.site.projects;

public enum ProjectStatus {
    PLANNED,
    PUBLISHED;

    public boolean isPlanned() {
        return this == PLANNED;
    }
}
