package dev.deyvidy.site.projects;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ProjectListRouteTest {

    @Autowired
    MockMvc mvc;

    @Test
    void ptCasosRouteRendersAllCases() throws Exception {
        mvc.perform(get("/casos"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("lang=\"pt-BR\"")))
                .andExpect(content().string(containsString("case-card")))
                .andExpect(content().string(containsString("stack-filter-btn")));
    }

    @Test
    void enCasesRouteRendersAllCases() throws Exception {
        mvc.perform(get("/en/cases"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("lang=\"en\"")))
                .andExpect(content().string(containsString("case-card")))
                .andExpect(content().string(containsString("stack-filter-btn")));
    }

    @Test
    void casosListHasSixCases() throws Exception {
        var result = mvc.perform(get("/casos"))
                .andExpect(status().isOk())
                .andReturn();
        String body = result.getResponse().getContentAsString();
        int count = countOccurrences(body, "class=\"case-card");
        // deve ter pelo menos 6 cards (os 6 casos configurados)
        org.assertj.core.api.Assertions.assertThat(count).isGreaterThanOrEqualTo(6);
    }

    @Test
    void casosListHasStackExplorer() throws Exception {
        mvc.perform(get("/casos"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("stack-explorer")))
                .andExpect(content().string(containsString("data-filter=\"all\"")));
    }

    @Test
    void casosListHasBreadcrumb() throws Exception {
        mvc.perform(get("/casos"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("breadcrumb")));
    }

    @Test
    void caseDetailHasNavigationLinks() throws Exception {
        mvc.perform(get("/casos/pipeline-midia"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("case-nav-link")));
    }

    @Test
    void caseDetailHasProgressBar() throws Exception {
        mvc.perform(get("/casos/pipeline-midia"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("reading-progress")));
    }

    @Test
    void caseDetailHasDiagramContainer() throws Exception {
        mvc.perform(get("/casos/pipeline-midia"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("case-diagram")))
                .andExpect(content().string(containsString("data-slug=\"pipeline-midia\"")));
    }

    @Test
    void caseDetailHasToc() throws Exception {
        mvc.perform(get("/casos/pipeline-midia"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("toc-list")));
    }

    @Test
    void cmdPaletteIsPresent() throws Exception {
        mvc.perform(get("/casos"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("cmd-palette")))
                .andExpect(content().string(containsString("data-cmd-input")));
    }

    private int countOccurrences(String text, String sub) {
        int count = 0, idx = 0;
        while ((idx = text.indexOf(sub, idx)) != -1) { count++; idx += sub.length(); }
        return count;
    }
}
