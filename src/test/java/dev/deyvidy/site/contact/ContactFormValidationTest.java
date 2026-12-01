package dev.deyvidy.site.contact;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ContactFormValidationTest {

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        factory.close();
    }

    private ContactForm valid() {
        return new ContactForm("Maria Souza", "maria@exemplo.com",
                DemandType.API_INTEGRACAO, Deadline.UM_MES,
                "Preciso integrar dois sistemas internos.", "", 0L);
    }

    @Test
    void acceptsValidForm() {
        assertThat(validator.validate(valid())).isEmpty();
    }

    @Test
    void acceptsWhatsappAsContact() {
        ContactForm form = new ContactForm("Joao", "+55 88 99354-4345",
                DemandType.OUTRO, Deadline.SEM_PRAZO,
                "Mensagem suficientemente longa.", "", 0L);
        assertThat(validator.validate(form)).isEmpty();
        assertThat(form.looksLikeEmail()).isFalse();
    }

    @Test
    void rejectsBlankName() {
        ContactForm form = new ContactForm("", "maria@exemplo.com",
                DemandType.OUTRO, Deadline.SEM_PRAZO, "Mensagem longa o suficiente.", "", 0L);
        assertThat(validator.validate(form)).isNotEmpty();
    }

    @Test
    void rejectsUnrecognizedContact() {
        ContactForm form = new ContactForm("Maria", "nao-e-contato",
                DemandType.OUTRO, Deadline.SEM_PRAZO, "Mensagem longa o suficiente.", "", 0L);
        assertThat(validator.validate(form)).isNotEmpty();
    }

    @Test
    void rejectsLineBreakInName() {
        ContactForm form = new ContactForm("Maria\r\nBcc: x@y.com", "maria@exemplo.com",
                DemandType.OUTRO, Deadline.SEM_PRAZO, "Mensagem longa o suficiente.", "", 0L);
        assertThat(validator.validate(form)).isNotEmpty();
    }

    @Test
    void rejectsShortMessage() {
        ContactForm form = new ContactForm("Maria", "maria@exemplo.com",
                DemandType.OUTRO, Deadline.SEM_PRAZO, "curta", "", 0L);
        assertThat(validator.validate(form)).isNotEmpty();
    }

    @Test
    void replyToOnlyWhenEmail() {
        assertThat(valid().replyToEmail()).isEqualTo("maria@exemplo.com");
        ContactForm phone = new ContactForm("Joao", "+5588993544345",
                DemandType.OUTRO, Deadline.SEM_PRAZO, "Mensagem longa o suficiente.", "", 0L);
        assertThat(phone.replyToEmail()).isNull();
    }
}
