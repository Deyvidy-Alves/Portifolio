package dev.deyvidy.site.contact;

import dev.deyvidy.shared.config.SiteProperties;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import java.util.Locale;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class ContactMailerTest {

    private final SiteProperties site = new SiteProperties(
            "contato@exemplo.com", "5588993544345", "http://localhost:8080",
            "https://github.com/x", "https://linkedin.com/in/x",
            new SiteProperties.Mail("remetente@exemplo.com", "destino@exemplo.com"));

    private ContactForm emailForm() {
        return new ContactForm("Maria", "maria@exemplo.com",
                DemandType.API_INTEGRACAO, Deadline.UM_MES,
                "Mensagem de teste suficiente.", "", 0L);
    }

    @Test
    void sendsWithFromSubjectAndReplyTo() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        ContactMailer mailer = new ContactMailer(sender, site, "segredo");

        mailer.send(emailForm(), Locale.forLanguageTag("pt-BR")).get();

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(sender).send(captor.capture());
        SimpleMailMessage msg = captor.getValue();

        assertThat(msg.getFrom()).isEqualTo("remetente@exemplo.com");
        assertThat(msg.getTo()).containsExactly("destino@exemplo.com");
        assertThat(msg.getReplyTo()).isEqualTo("maria@exemplo.com");
        assertThat(msg.getSubject()).isEqualTo("Contato pelo site: API ou integracao");
        assertThat(msg.getText()).contains("Maria").contains("Mensagem de teste suficiente.")
                .contains("Idioma do visitante");
    }

    @Test
    void marksEnglishVisitorInBody() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        ContactMailer mailer = new ContactMailer(sender, site, "segredo");

        mailer.send(emailForm(), Locale.ENGLISH).get();

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(sender).send(captor.capture());
        assertThat(captor.getValue().getText()).contains("Idioma do visitante").contains("Ingl");
    }

    @Test
    void omitsReplyToWhenOnlyWhatsapp() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        ContactMailer mailer = new ContactMailer(sender, site, "segredo");

        ContactForm form = new ContactForm("Joao", "+5588993544345",
                DemandType.OUTRO, Deadline.SEM_PRAZO, "Mensagem de teste suficiente.", "", 0L);
        mailer.send(form, Locale.forLanguageTag("pt-BR")).get();

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(sender).send(captor.capture());
        SimpleMailMessage msg = captor.getValue();
        assertThat(msg.getReplyTo()).isNull();
        assertThat(msg.getText()).contains("WhatsApp");
    }

    @Test
    void disabledWhenPasswordBlank() {
        ContactMailer mailer = new ContactMailer(mock(JavaMailSender.class), site, "");
        assertThat(mailer.isEnabled()).isFalse();
    }

    @Test
    void propagatesSmtpFailure() {
        JavaMailSender sender = mock(JavaMailSender.class);
        doThrow(new MailSendException("smtp down")).when(sender)
                .send(org.mockito.ArgumentMatchers.any(SimpleMailMessage.class));
        ContactMailer mailer = new ContactMailer(sender, site, "segredo");

        assertThatThrownBy(() -> mailer.send(emailForm(), Locale.ENGLISH))
                .isInstanceOf(MailSendException.class);
    }
}
