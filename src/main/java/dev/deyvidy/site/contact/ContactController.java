package dev.deyvidy.site.contact;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;

import java.util.Locale;

@Controller
public class ContactController {

    private final ContactService contactService;
    private final RateLimitService rateLimit;

    public ContactController(ContactService contactService, RateLimitService rateLimit) {
        this.contactService = contactService;
        this.rateLimit = rateLimit;
    }

    @PostMapping({"/contato", "/en/contato"})
    String submit(@Valid @ModelAttribute("contactForm") ContactForm form,
                  BindingResult result,
                  Locale locale,
                  HttpServletRequest request,
                  HttpServletResponse response,
                  Model model) {
        addFormMetadata(model);

        if (!rateLimit.tryConsume(request.getRemoteAddr())) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            return "contact/fragments :: error";
        }

        if (result.hasErrors()) {
            response.setStatus(HttpStatus.UNPROCESSABLE_ENTITY.value());
            return "contact/fragments :: form";
        }

        ContactService.Outcome outcome = contactService.submit(form, System.currentTimeMillis(), locale);
        if (outcome == ContactService.Outcome.SUCCESS) {
            return "contact/fragments :: success";
        }
        response.setStatus(HttpStatus.SERVICE_UNAVAILABLE.value());
        return "contact/fragments :: error";
    }

    private void addFormMetadata(Model model) {
        model.addAttribute("demandTypes", DemandType.values());
        model.addAttribute("deadlines", Deadline.values());
    }
}
