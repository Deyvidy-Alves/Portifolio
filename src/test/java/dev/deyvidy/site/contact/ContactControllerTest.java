package dev.deyvidy.site.contact;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.concurrent.CompletableFuture;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ContactControllerTest {

    @Autowired
    MockMvc mvc;

    @MockBean
    ContactMailer mailer;

    @Test
    void successReturns200ConfirmationFragment() throws Exception {
        when(mailer.isEnabled()).thenReturn(true);
        when(mailer.send(any(), any())).thenReturn(CompletableFuture.completedFuture(null));

        mvc.perform(post("/contato").with(csrf()).with(r -> { r.setRemoteAddr("10.1.0.1"); return r; })
                        .param("nome", "Maria Souza")
                        .param("contato", "maria@exemplo.com")
                        .param("tipo", "API_INTEGRACAO")
                        .param("prazo", "UM_MES")
                        .param("mensagem", "Preciso integrar dois sistemas internos.")
                        .param("website", "")
                        .param("renderedAt", "0"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("WhatsApp")))
                .andExpect(content().string(not(containsString("id=\"contact-form\""))));
    }

    @Test
    void validationErrorsReturn422AndForm() throws Exception {
        mvc.perform(post("/contato").with(csrf()).with(r -> { r.setRemoteAddr("10.1.0.2"); return r; })
                        .param("nome", "")
                        .param("contato", "invalido")
                        .param("tipo", "API_INTEGRACAO")
                        .param("prazo", "UM_MES")
                        .param("mensagem", "curta")
                        .param("renderedAt", "0"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(content().string(containsString("id=\"contact-form\"")));
    }

    @Test
    void englishValidationUsesEnglishMessages() throws Exception {
        mvc.perform(post("/en/contato").with(csrf()).with(r -> { r.setRemoteAddr("10.1.0.5"); return r; })
                        .param("nome", "")
                        .param("contato", "not-a-contact")
                        .param("tipo", "OUTRO")
                        .param("prazo", "SEM_PRAZO")
                        .param("mensagem", "short")
                        .param("renderedAt", "0"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(content().string(containsString("valid email")));
    }

    @Test
    void honeypotIsSilentlyAcceptedWithoutSending() throws Exception {
        when(mailer.isEnabled()).thenReturn(true);

        mvc.perform(post("/contato").with(csrf()).with(r -> { r.setRemoteAddr("10.1.0.3"); return r; })
                        .param("nome", "Bot")
                        .param("contato", "bot@exemplo.com")
                        .param("tipo", "OUTRO")
                        .param("prazo", "SEM_PRAZO")
                        .param("mensagem", "Mensagem automatizada qualquer.")
                        .param("website", "http://spam.example")
                        .param("renderedAt", "0"))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("id=\"contact-form\""))));

        verify(mailer, never()).send(any(), any());
    }

    @Test
    void rateLimitReturns429AfterBurst() throws Exception {
        when(mailer.isEnabled()).thenReturn(true);
        when(mailer.send(any(), any())).thenReturn(CompletableFuture.completedFuture(null));

        for (int i = 0; i < 5; i++) {
            mvc.perform(post("/contato").with(csrf()).with(r -> { r.setRemoteAddr("10.1.0.9"); return r; })
                            .param("nome", "Maria")
                            .param("contato", "maria@exemplo.com")
                            .param("tipo", "OUTRO")
                            .param("prazo", "SEM_PRAZO")
                            .param("mensagem", "Mensagem suficientemente longa.")
                            .param("renderedAt", "0"))
                    .andExpect(status().isOk());
        }

        mvc.perform(post("/contato").with(csrf()).with(r -> { r.setRemoteAddr("10.1.0.9"); return r; })
                        .param("nome", "Maria")
                        .param("contato", "maria@exemplo.com")
                        .param("tipo", "OUTRO")
                        .param("prazo", "SEM_PRAZO")
                        .param("mensagem", "Mensagem suficientemente longa.")
                        .param("renderedAt", "0"))
                .andExpect(status().isTooManyRequests());
    }
}
