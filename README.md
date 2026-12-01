# Site de Deyvidy Alves

Portfolio e pagina de vendas em um unico monolito Spring Boot. Conteudo versionado no repositorio,
sem banco de dados.

## Stack

Java 21, Spring Boot 3.3, Spring Security, Thymeleaf, HTMX, Tailwind CSS (standalone CLI), Maven.
Envio de contato por SMTP via Spring Mail. Sem CDN: HTMX, fontes e CSS sao servidos de `static/`.

## Rodar localmente

1. Copie `.env.example` para `.env` e preencha `SMTP_PASSWORD` (as demais ja vem prontas).
2. `mvn spring-boot:run`
3. Abra http://localhost:8080

O CSS do Tailwind e compilado no build do Maven: o binario standalone e baixado para `target/` e
gera `target/classes/static/css/app.css`. Nao ha dependencia de Node.

Sem `SMTP_PASSWORD`, a aplicacao sobe normalmente, registra um aviso e, ao receber o formulario,
devolve a mensagem generica de erro com o link do WhatsApp.

### Build e testes

```bash
mvn verify
```

## Variaveis de ambiente

| Variavel | Descricao |
|---|---|
| `SITE_CONTACT_EMAIL` | E-mail exibido no site |
| `SITE_WHATSAPP_NUMBER` | WhatsApp em formato internacional, so digitos (ex. 5588993544345) |
| `SITE_BASE_URL` | URL publica, usada em canonical, OG e sitemap |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Credenciais SMTP (STARTTLS) |
| `SMTP_FROM` | Remetente verificado |
| `SMTP_TO` | Destinatario das mensagens do formulario |

`SMTP_PASSWORD` nunca fica no repositorio. Em producao, use o painel da hospedagem. `.env` esta no
`.gitignore`.

## Adicionar um projeto

Crie um arquivo `.md` em `src/main/resources/content/projects/`. Detalhes em
[content/projects/README.md](src/main/resources/content/projects/README.md). Nenhum codigo muda.

## Docker

```bash
docker build -t deyvidy-site .
docker run --rm -p 8080:8080 --env-file .env deyvidy-site
```

Imagem multi-stage: compila o Tailwind, empacota com Maven (layered jar) e roda com JRE 21 como
usuario nao-root.

### Flags da JVM (512 MB)

- `-XX:MaxRAMPercentage=65` limita o heap a 65% da RAM do container; o resto fica para metaspace,
  threads e buffers nativos, evitando o OOM killer num plano de 512 MB.
- `-XX:+UseSerialGC` usa o coletor serial, de menor overhead de memoria e CPU, adequado a um
  servico pequeno de um nucleo.
- `-Xss512k` reduz a pilha por thread; com muitas threads do Tomcat, economiza memoria nativa sem
  prejudicar este codigo.
- `-XX:+ExitOnOutOfMemoryError` encerra o processo no primeiro OOM para a hospedagem reinicia-lo,
  em vez de ficar num estado degradado.

## Deploy gratuito

`server.port` segue `${PORT:8080}` e o healthcheck usa `/actuator/health`. Assets estaticos tem
hash no nome e cache longo. O startup nao faz trabalho pesado, entao a primeira resposta depois do
cold start e rapida.

- **Koyeb**: crie um servico a partir do Dockerfile, defina as variaveis de ambiente, health check
  em `/actuator/health`, porta 8080.
- **Render**: Web Service via Docker, mesma porta e health check; o free tier hiberna e acorda na
  primeira requisicao.
- **Railway**: deploy pelo Dockerfile; defina as variaveis e exponha a porta 8080.
- **Oracle Cloud Always Free**: VM Ampere/x86, instale Docker, rode a imagem com `--env-file` e
  ponha um proxy (Caddy ou Nginx) na frente para TLS.
