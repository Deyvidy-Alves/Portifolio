package dev.deyvidy.site.projects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.SequencedSet;

@Controller
public class ProjectController {

    private final ProjectRepository repository;

    public ProjectController(ProjectRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/casos")
    String listPt(Model model) {
        List<Project> projects = repository.all("pt");
        model.addAttribute("projects", projects);
        model.addAttribute("allTechs", allTechs(projects));
        return "projects/list";
    }

    @GetMapping("/en/cases")
    String listEn(Model model) {
        List<Project> projects = repository.all("en");
        model.addAttribute("projects", projects);
        model.addAttribute("allTechs", allTechs(projects));
        return "projects/list";
    }

    private SequencedSet<String> allTechs(List<Project> projects) {
        SequencedSet<String> techs = new LinkedHashSet<>();
        for (Project p : projects) {
            techs.addAll(p.stack());
        }
        return techs;
    }

    @GetMapping({"/casos/{slug}", "/projetos/{slug}"})
    String detailPt(@PathVariable String slug, Model model) {
        List<Project> all = repository.all("pt");
        Project project = all.stream().filter(p -> p.slug().equals(slug)).findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        model.addAttribute("project", project);
        addNavigation(model, all, project);
        return "projects/detail";
    }

    @GetMapping({"/en/cases/{slug}", "/en/projetos/{slug}"})
    String detailEn(@PathVariable String slug, Model model) {
        List<Project> all = repository.all("en");
        Project project = all.stream().filter(p -> p.slug().equals(slug)).findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        model.addAttribute("project", project);
        addNavigation(model, all, project);
        return "projects/detail";
    }

    private void addNavigation(Model model, List<Project> all, Project current) {
        int idx = all.indexOf(current);
        model.addAttribute("prevProject", idx > 0 ? all.get(idx - 1) : all.get(all.size() - 1));
        model.addAttribute("nextProject", idx < all.size() - 1 ? all.get(idx + 1) : all.get(0));
    }
}
