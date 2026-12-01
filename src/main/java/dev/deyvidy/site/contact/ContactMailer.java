package dev.deyvidy.site.contact;

import dev.deyvidy.shared.config.SiteProperties;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.concurrent.CompletableFuture;

@Component
public class ContactMailer {

    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final JavaMailSender mailSender;
    private final SiteProperties site;
    private final boolean enabled;

    private static final org.slf4j.Logger log = LoggerFactory.getLogger(ContactMailer.class);

    public ContactMailer(JavaMailSender mailSender,
                         SiteProperties site,
                         @Value("${spring.mail.password:}") String smtpPassword) {
        this.mailSender = mailSender;
        this.site = site;
        this.enabled = smtpPassword != null && !smtpPassword.isBlank();
        if (!enabled) {
            log.warn("SMTP_PASSWORD ausente: emails serao impressos no log (modo dev)");
        }
    }

    public boolean isEnabled() {
        return enabled;
    }

    @Async("mailExecutor")
    public CompletableFuture<Void> send(ContactForm form, Locale visitorLocale) {
        String body = buildBody(form, visitorLocale);

        if (!enabled) {
            log.info("[DEV] Email nao enviado (SMTP ausente). Conteudo:\nAssunto: Contato pelo site: {}\n{}", form.tipo().getLabel(), body);
            return CompletableFuture.completedFuture(null);
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(site.mail().from());
        message.setTo(site.mail().to());
        message.setSubject("Contato pelo site: " + form.tipo().getLabel());

        String replyTo = form.replyToEmail();
        if (replyTo != null) {
            message.setReplyTo(replyTo);
        }

        message.setText(body);
        mailSender.send(message);
        return CompletableFuture.completedFuture(null);
    }

    private String buildBody(ContactForm form, Locale visitorLocale) {
        boolean english = visitorLocale != null && "en".equals(visitorLocale.getLanguage());
        StringBuilder sb = new StringBuilder();
        sb.append("Idioma do visitante: ").append(english ? "Inglês" : "Português").append('\n');
        sb.append("Nome: ").append(form.nome().trim()).append('\n');
        if (form.looksLikeEmail()) {
            sb.append("Contato: ").append(form.contato().trim()).append('\n');
        } else {
            sb.append("Contato (WhatsApp): ").append(form.contato().trim()).append('\n');
        }
        sb.append("Tipo de demanda: ").append(form.tipo().getLabel()).append('\n');
        sb.append("Prazo estimado: ").append(form.prazo().getLabel()).append('\n');
        sb.append("Data e hora: ").append(LocalDateTime.now().format(STAMP)).append('\n');
        sb.append('\n');
        sb.append("Mensagem:\n");
        sb.append(form.mensagem().trim()).append('\n');
        return sb.toString();
    }
}
