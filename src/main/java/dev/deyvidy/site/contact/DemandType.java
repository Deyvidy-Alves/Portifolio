package dev.deyvidy.site.contact;

public enum DemandType {
    SISTEMA_SOB_MEDIDA("Sistema sob medida"),
    API_INTEGRACAO("API ou integracao"),
    AUTOMACAO("Automacao de processo"),
    REFATORACAO_PERFORMANCE("Refatoracao ou performance"),
    INFRA_DEPLOY("Infraestrutura e deploy"),
    OUTRO("Outro");

    private final String label;

    DemandType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
