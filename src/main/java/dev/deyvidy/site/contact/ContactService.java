package dev.deyvidy.site.contact;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.concurrent.TimeUnit;

@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);
    private static final long MIN_FILL_MILLIS = 3_000L;
    private static final long SEND_TIMEOUT_SECONDS = 6L;

    private final ContactMailer mailer;

    public ContactService(ContactMailer mailer) {
        this.mailer = mailer;
    }

    public Outcome submit(ContactForm form, long now, Locale visitorLocale) {
        if (looksAutomated(form, now)) {
            log.info("Contato descartado por heuristica anti-spam");
            return Outcome.SUCCESS;
        }

        if (!mailer.isEnabled()) {
            log.warn("SMTP nao configurado; contato recebido nao foi enviado por e-mail");
            return Outcome.ERROR;
        }

        try {
            mailer.send(form, visitorLocale).get(SEND_TIMEOUT_SECONDS, TimeUnit.SECONDS);
            log.info("Contato enviado (tipo={})", form.tipo());
            return Outcome.SUCCESS;
        } catch (Exception e) {
            log.error("Falha ao enviar o e-mail de contato", e);
            return Outcome.ERROR;
        }
    }

    private boolean looksAutomated(ContactForm form, long now) {
        if (form.website() != null && !form.website().isBlank()) {
            return true;
        }
        Long rendered = form.renderedAt();
        return rendered == null || now - rendered < MIN_FILL_MILLIS;
    }

    public enum Outcome {
        SUCCESS,
        ERROR
    }
}
