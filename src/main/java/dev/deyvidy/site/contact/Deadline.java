package dev.deyvidy.site.contact;

public enum Deadline {
    URGENTE("Urgente, dias"),
    UM_MES("Ate um mes"),
    UM_A_TRES_MESES("Um a tres meses"),
    SEM_PRAZO("Sem prazo definido");

    private final String label;

    Deadline(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
