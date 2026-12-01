package dev.deyvidy.site.i18n;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class I18nRoutesTest {

    @Autowired
    MockMvc mvc;

    @Test
    void portugueseHomeRendersPortuguese() throws Exception {
        mvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("lang=\"pt-BR\"")))
                .andExpect(content().string(containsString("aguentam")))
                .andExpect(content().string(containsString("hreflang=\"en\"")));
    }

    @Test
    void englishHomeRendersEnglish() throws Exception {
        mvc.perform(get("/en"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("lang=\"en\"")))
                .andExpect(content().string(containsString("survive production")))
                .andExpect(content().string(containsString("data-lang-switch=\"/\"")));
    }

    @Test
    void projectRouteRendersLanguage() throws Exception {
        mvc.perform(get("/projetos/pipeline-midia"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Reconstru")));
        mvc.perform(get("/en/projetos/pipeline-midia"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Rebuilding")));
    }

    @Test
    void sitemapListsBothLanguages() throws Exception {
        mvc.perform(get("/sitemap.xml"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("/en")))
                .andExpect(content().string(containsString("/en/cases/pipeline-midia")));
    }
}
