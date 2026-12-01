package dev.deyvidy.site.i18n;

import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Properties;
import java.util.TreeSet;

import static org.assertj.core.api.Assertions.assertThat;

class MessagesParityTest {

    private Properties load(String name) throws Exception {
        Properties props = new Properties();
        try (InputStream in = getClass().getClassLoader().getResourceAsStream(name);
             InputStreamReader reader = new InputStreamReader(in, StandardCharsets.UTF_8)) {
            props.load(reader);
        }
        return props;
    }

    @Test
    void bothBundlesHaveTheSameKeys() throws Exception {
        Properties pt = load("messages.properties");
        Properties en = load("messages_en.properties");

        var ptKeys = new TreeSet<>(pt.stringPropertyNames());
        var enKeys = new TreeSet<>(en.stringPropertyNames());

        assertThat(ptKeys).withFailMessage("Chaves so em PT: %s",
                diff(ptKeys, enKeys)).isEqualTo(enKeys);
    }

    @Test
    void noBlankValues() throws Exception {
        for (String name : new String[]{"messages.properties", "messages_en.properties"}) {
            Properties props = load(name);
            for (String key : props.stringPropertyNames()) {
                assertThat(props.getProperty(key)).as("%s / %s", name, key).isNotBlank();
            }
        }
    }

    private TreeSet<String> diff(TreeSet<String> a, TreeSet<String> b) {
        TreeSet<String> d = new TreeSet<>(a);
        d.removeAll(b);
        return d;
    }
}
