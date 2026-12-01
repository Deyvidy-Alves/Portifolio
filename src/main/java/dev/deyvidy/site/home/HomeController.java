package dev.deyvidy.site.home;

import dev.deyvidy.site.contact.ContactForm;
import dev.deyvidy.site.contact.Deadline;
import dev.deyvidy.site.contact.DemandType;
import dev.deyvidy.site.projects.ProjectRepository;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.Locale;

@Controller
public class HomeController {

    private final ProjectRepository projects;

    public HomeController(ProjectRepository projects) {
        this.projects = projects;
    }

    @GetMapping({"/", "/en"})
    String home(Locale locale, Model model) {
        String lang = "en".equals(locale.getLanguage()) ? "en" : "pt";
        model.addAttribute("projects", projects.all(lang));
        model.addAttribute("demandTypes", DemandType.values());
        model.addAttribute("deadlines", Deadline.values());
        if (!model.containsAttribute("contactForm")) {
            model.addAttribute("contactForm", ContactForm.empty());
        }
        return "home/index";
    }
}
