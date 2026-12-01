package dev.deyvidy.site.projects;

public class ProjectFormatException extends RuntimeException {

    public ProjectFormatException(String file, String reason) {
        super("Projeto invalido [" + file + "]: " + reason);
    }

    public ProjectFormatException(String file, String reason, Throwable cause) {
        super("Projeto invalido [" + file + "]: " + reason, cause);
    }
}
