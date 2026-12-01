package dev.deyvidy.shared.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .headers(headers -> {
                    headers.frameOptions(frame -> frame.deny());
                    headers.httpStrictTransportSecurity(hsts -> hsts
                            .includeSubDomains(true)
                            .maxAgeInSeconds(31536000));
                    headers.referrerPolicy(ref -> ref.policy(
                            ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN));
                    headers.permissionsPolicy(pp -> pp.policy(
                            "camera=(), microphone=(), geolocation=(), interest-cohort=()"));
                    headers.addHeaderWriter(this::writeCsp);
                })
                .logout(logout -> logout.disable());
        return http.build();
    }

    private void writeCsp(HttpServletRequest request, HttpServletResponse response) {
        Object nonce = request.getAttribute(CspNonceFilter.ATTRIBUTE);
        String n = nonce == null ? "" : "'nonce-" + nonce + "'";
        String policy = String.join("; ",
                "default-src 'self'",
                "script-src 'self' " + n,
                "style-src 'self' " + n,
                "img-src 'self' data:",
                "font-src 'self'",
                "connect-src 'self'",
                "form-action 'self'",
                "frame-ancestors 'none'",
                "base-uri 'self'",
                "object-src 'none'");
        response.setHeader("Content-Security-Policy", policy);
    }
}
