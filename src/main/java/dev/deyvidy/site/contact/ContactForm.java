package dev.deyvidy.site.contact;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactForm(

        @NotBlank(message = "{contact.nome.notblank}")
        @Size(min = 2, max = 80, message = "{contact.nome.size}")
        @Pattern(regexp = "^[^\\r\\n]+$", message = "{contact.nome.pattern}")
        String nome,

        @NotBlank(message = "{contact.contato.notblank}")
        @Size(max = 120, message = "{contact.contato.size}")
        @Pattern(regexp = "^(?:[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+|\\+?[0-9()\\s-]{8,20})$",
                message = "{contact.contato.pattern}")
        String contato,

        @NotNull(message = "{contact.tipo.notnull}")
        DemandType tipo,

        @NotNull(message = "{contact.prazo.notnull}")
        Deadline prazo,

        @NotBlank(message = "{contact.mensagem.notblank}")
        @Size(min = 10, max = 2000, message = "{contact.mensagem.size}")
        String mensagem,

        String website,

        Long renderedAt
) {
    private static final java.util.regex.Pattern EMAIL =
            java.util.regex.Pattern.compile("^[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+$");

    public static ContactForm empty() {
        return new ContactForm(null, null, null, null, null, null, null);
    }

    public boolean looksLikeEmail() {
        return contato != null && EMAIL.matcher(contato.trim()).matches();
    }

    public String replyToEmail() {
        return looksLikeEmail() ? contato.trim() : null;
    }
}
