package dev.deyvidy.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "site")
public record SiteProperties(
        String contactEmail,
        String whatsappNumber,
        String baseUrl,
        String github,
        String linkedin,
        Mail mail
) {
    public record Mail(String from, String to) {
    }

    public String whatsappLink() {
        return "https://wa.me/" + whatsappNumber;
    }

    public String whatsappDisplay() {
        String n = whatsappNumber;
        if (n != null && n.startsWith("55") && n.length() == 13) {
            String ddd = n.substring(2, 4);
            String part1 = n.substring(4, 9);
            String part2 = n.substring(9);
            return "(" + ddd + ") " + part1 + "-" + part2;
        }
        return whatsappNumber;
    }
}
