# Rui Barbosa — Portfólio v2 (Sci-Fi Clean · monocromático)

Portfólio comercial de Rui Barbosa: sites, lojas online e sistemas sob medida.
Next.js 16, paleta estrita preto e branco (a exceção é o cartão de perfil do hero, no formato do
LinkedIn, com banner colorido, um orbe de metal líquido no lugar do sol e o nome em vidro), cursor
"Target Lock" e configurador de orçamento que gera o briefing direto no WhatsApp.

- **Conteúdo editável:** `src/data/*` (nada de texto ou contato hardcoded em componentes).
- **Guia para IA/colaboradores:** `CLAUDE.md` e as skills em `.claude/skills/`.

## Rodando localmente

Requer Node.js 20.9+ (recomendado 22).

```bash
npm install
cp .env.example .env.local   # opcional — tudo funciona sem variáveis
npm run dev                  # http://localhost:3000
```

| Script | O que faz |
|---|---|
| `npm run dev` | desenvolvimento (Turbopack) |
| `npm run build` / `npm start` | build e servidor de produção |
| `npm run typecheck` · `npm run lint` | TypeScript estrito · ESLint 9 |
| `npm run check` | typecheck + lint + build (rode antes de todo deploy) |
| `npm run qa` | QA Playwright cross-device (ver "QA" abaixo) |

## Variáveis de ambiente

Para rodar localmente nenhuma é obrigatória (modelo comentado em `.env.example`). Na VPS, o `.env`
fica na raiz do repositório (`cp .env.example .env` e `chmod 600 .env`) e é lido pelo Docker
Compose e pelo `scripts/deploy.sh`. Os caminhos A, B e C estão em "Deploy".

| Variável | Onde | Quando usar |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | todos | URL pública **sem barra final** (ex.: `https://ruibarbosadev.com.br`). Usada em canonical, OpenGraph, sitemap e JSON-LD. Vazia → domínio de produção da Vercel; fora da Vercel → `http://localhost:3000` (no Caminho A, o overlay usa `https://` + `SITE_DOMAIN`). Entra no build: mudou, faça novo deploy. |
| `RESEND_API_KEY` | todos | ativa o envio do formulário por e-mail ([resend.com](https://resend.com)). Sem ela, o formulário avisa e oferece o mesmo briefing pelo WhatsApp (a API nunca responde 500). |
| `CONTACT_TO_EMAIL` | todos | quem recebe os briefings (padrão: `ruibarbosadev@gmail.com`). |
| `CONTACT_FROM_EMAIL` | todos | remetente. Sem domínio verificado no Resend use `onboarding@resend.dev`, que só entrega para o e-mail dono da conta Resend; com domínio verificado, um endereço desse domínio. |
| `COMPOSE_FILE` | VPS | padrão do exemplo: `compose.yaml:compose.vps.yaml` (Caminho A, Traefik da VPS). Nos caminhos B e C, **apague ou comente a linha**: vazia, o Compose falha com `read …: is a directory`. |
| `COMPOSE_PROFILES` | VPS | Caminho A: deixe comentada (o script recusa perfil junto com o overlay). Caminho B: `tunnel`. Caminho C: `proxy`. |
| `SITE_DOMAIN` | VPS | domínio sem `https://` e sem barra (ex.: `ruibarbosadev.com.br`). Caminho A (obrigatória): regras do Traefik para a raiz e 301 do `www`. Caminho C: domínio do Caddy. |
| `CLOUDFLARE_TUNNEL_TOKEN` | VPS | só no Caminho B: token do túnel próprio. É segredo. |
| `WEB_PORT` | VPS | caminhos B e C: porta do app no `127.0.0.1` da VPS (padrão `3000`), só para diagnóstico. Sem efeito no Caminho A (nenhuma porta publicada). |

- `APP_VERSION` não vai no `.env`: o `scripts/deploy.sh` usa o hash do commit, exibido em
  `GET /api/health` (`{ ok, version, uptime }`).
- O container do app só recebe `RESEND_API_KEY`, `CONTACT_TO_EMAIL` e `CONTACT_FROM_EMAIL` em
  runtime; variável nova lida em runtime precisa ser repassada em `compose.yaml`.

SMTP (opcional): instale `nodemailer` e implemente o provider no ponto de extensão
documentado em `src/lib/mailer.ts`.

## Editando o conteúdo

| Arquivo | Conteúdo |
|---|---|
| `src/data/site-config.ts` | nome, local, perfil do hero (`profile.tagline`; `offer`, o que ele faz, também no título do site; `profile.photo`: caminho da foto, hoje `/profile/photo.webp`; `null` mostra o monograma "RB"), títulos/SEO, WhatsApp, e-mail, Instagram, GitHub/LinkedIn, currículo (`resume: null` oculta o link), menu (máx. 3 itens; `section` = id da seção que acende o item) |
| `src/data/services.ts` | serviços (lista e opções do configurador): `quote` = o problema na voz do cliente, `deliverables` = entregas em até ~35 letras, `goal` = objetivo que o serviço já responde no passo 2. O "Na prática" vem sozinho dos projetos com o serviço em `relatedServices`; sem nenhum, escreva um `example` |
| `src/data/projects.ts` | cases, textos, tags, filtros e capas |
| `src/data/journey.ts` | trajetória: experiência e formação, **sem datas** (o QA reprova anos). No celular, `gained` e `tags` abrem ao tocar |
| `src/data/tools.ts` | ferramentas da faixa; o logo de cada uma vem de `public/icons/tools.svg` |
| `src/data/briefing-options.ts` | opções de objetivo do configurador (passos: serviços → objetivo → seus dados) |

O link do WhatsApp é sempre gerado por `src/lib/whatsapp.ts` no formato
`https://wa.me/5599991722391?text=...`.

## Capas dos projetos

As capas são prints dos sites no ar, montados numa cena 16:10 (navegador + celular) por
`scripts/capture-covers.mjs`, em `public/projects/<slug>.webp` (1600×1000, ~75 KB):

```bash
npm run covers -- lk-stored    # refaz só uma capa; sem nome, refaz todas
AUXILIADOR_FIXTURES=<auxiliador-web>/tests/fixtures npm run covers -- auxiliador-fiscal
```

O Auxiliador Fiscal é fotografado com os arquivos **sintéticos** de teste dele. A capa é pública:
nunca use arquivo de cliente.

`npm run covers -- banners-lojas` fotografa os banners da LK Stored e da JM Style (`public/projects/banners/`)
e refaz a capa do case "Banners para Lojas". A capa principal da LK (a dos MCs) fica **fora** dele: a arte veio
pronta. A JM é fotografada só na home enquanto o catálogo tiver peças de exemplo.

O case **Redesign de Loja** foi montado à mão (`public/projects/redesign-loja.webp` e `redesign/`), a partir das
telas do projeto, e **não identifica a loja**: nome, logo, contatos, cidade e textos de rascunho foram retirados.
Mantenha assim, também no código e nos commits, porque o repositório é público.

O **Gestor Astra**, em construção, usa só o ícone da marca (`npm run covers -- gestor-astra`, com o SVG em
`ASTRA_ICON`). Quando o sistema estiver no ar, troque por um print e apague `inDevelopment`.

Com `coverImage: null` o projeto exibe uma capa procedural P&B: é o caso do **BarberPRO** (fica assim
a pedido do Rui) e da **AC**, em construção. Para pôr a imagem da AC quando houver:

1. Site no ar: inclua a AC em `COVERS` no script e rode `npm run covers -- ac`. Imagem pronta: salve em
   16:10 (1600×1000, `.webp`, até ~300 KB) como `public/projects/ac.webp`.
2. Em `src/data/projects.ts`, use `coverImage: "/projects/ac.webp"`, ajuste `coverAlt`, preencha `link`
   e apague `inDevelopment`.
3. `npm run check`, `git push` e deploy (na VPS: `./scripts/deploy.sh`).

As fotos aparecem em cores e são servidas direto do `/public` (`unoptimized`):
o arquivo já precisa chegar leve.

## Foto e banner do perfil

A foto já está configurada: `public/profile/photo.webp` (`profile.photo` em
`src/data/site-config.ts`), exibida em cores no círculo sobre o banner. Para trocar:

1. Recorte **quadrada**, rosto centralizado, no mínimo **400×400 px**, em `.webp`.
2. Sobrescreva `public/profile/photo.webp` (mesmo nome: nada muda no código). Em outro formato
   (ex.: `.jpg`), salve em `public/profile/` e ajuste o caminho em `profile.photo`.

A foto atual tem ~300×300 px (recortada de um print); com o arquivo original ela fica mais nítida.
Com `photo: null`, o círculo mostra o monograma "RB".

**Banner:** o site serve `src/assets/profile/banner.webp` (3216×804, ~40 KB, URL com hash e
pré-carregado), rasterizado do vetor `src/assets/profile/banner.svg` (1608×402). O vetor sai de um
gerador: cores, cristas das ondas, sombras, sol e brilho do céu ficam no dicionário `P` de
`scripts/banner/build-banner.py`. Para mudar o banner:

```bash
python3 scripts/banner/build-banner.py src/assets/profile/banner.svg   # gera o vetor
node --no-warnings scripts/banner/rasterize-banner.mjs                  # vetor + orbe → .webp (Chrome do sistema, Node ≥ 22.18)
```

O nome em vidro recorta a mesma imagem, então a mudança aparece nos dois. Em telas estreitas o
banner é cortado (`cover`); a posição horizontal do corte é `--banner-x`, no `.profile-banner` de
`src/app/globals.css` (vale para o banner, o nome e o orbe). Por que bitmap e não o SVG direto: o
vetor tem 14 desfoques que o navegador refazia a cada pintura do cartão, e no Safari/iPhone o
vidro do nome já pesa (filtro SVG na CPU).

**Orbe no lugar do sol:** o `banner.webp` já sai com o orbe parado; com WebGL, a versão animada
entra por cima, entre dois recortes do próprio banner (`sun-back.webp`, o céu, e `sun-front.webp`, a
duna), que o mesmo comando gera. Forma, tamanho, giro e cores ficam em
`src/components/three/shaders.ts` (`orbScene` e `sunset()`). Mudou algo lá? Rode o rasterizador de
novo: ele usa os mesmos shaders e confere se o orbe parado é igual ao 1º quadro da animação.

## Deploy

| Caminho | Quando usar |
|---|---|
| **A — VPS com Traefik + túnel Cloudflare (já existentes)** | **recomendado**: é a VPS atual |
| B — túnel próprio (perfil `tunnel`) | domínio numa conta do Cloudflare diferente da do túnel da VPS, ou VPS sem Traefik |
| C — sem túnel (Caddy + Certificado de Origem) | só em **outra** VPS, porque abre 80/443 |
| Vercel | sem VPS |

> **Antes de começar**
>
> - Os exemplos usam o domínio do site, `ruibarbosadev.com.br`. Em outro domínio, troque em todos os
>   passos.
> - Menus do Cloudflare conferidos na documentação oficial em 21/12/2026. O painel muda de nome
>   com frequência; quando há um nome antigo conhecido, ele aparece como "antes: …".
> - A VPS publica o branch que estiver em checkout (o clone pega o `main`). A v2, com
>   `compose.yaml`, `compose.vps.yaml` e `scripts/deploy.sh`, precisa estar no `main` antes.

## Caminho A — VPS com Traefik + túnel Cloudflare (já existentes)

```text
Visitante → (HTTPS) Cloudflare → (túnel) cloudflared da VPS → Traefik http://traefik:80 → (Host) container web :3000
```

- **Já pronto na VPS, nada a instalar:** Docker + Compose, UFW liberando só o SSH, fail2ban,
  atualizações automáticas de segurança, swap, e o cloudflared (túnel gerenciado pelo painel) com
  o Traefik na rede Docker externa `proxy`. As portas 80/443 estão fechadas e **devem continuar
  fechadas**.
- Cada hostname público do túnel aponta para `http://traefik:80`, e o Traefik escolhe o container
  pela regra `Host()`. O overlay `compose.vps.yaml` (ligado por `COMPOSE_FILE` no `.env`) tira a
  porta publicada do `web`, liga-o à rede `proxy` e cria as regras do Traefik para `SITE_DOMAIN`,
  com 301 de `www.` para a raiz.
- Por que nada pode ficar exposto: o rate limit do formulário identifica o visitante pelo
  cabeçalho `CF-Connecting-IP`, que só é confiável quando todo acesso passa pelo Cloudflare. A
  porta do app nunca pode ser publicada na internet. (O limite é em memória, numa instância; para
  várias, troque `src/lib/rate-limit.ts` por um armazenamento compartilhado, ex.: Redis.)

### A1. Comprar o domínio

Em [registro.br](https://registro.br) (o `.com.br` pode ser registrado com CPF). Na compra, deixe
os servidores DNS em branco (o domínio fica no DNS gratuito do Registro.br até o passo A2) e ative
a renovação automática.

### A2. Levar o DNS para o Cloudflare

1. Em [dash.cloudflare.com](https://dash.cloudflare.com), **na mesma conta do túnel da VPS**:
   **Domains → Onboard a domain** (ou "Add a domain") → `ruibarbosadev.com.br` → **Continue** →
   plano **Free**.
2. Na revisão dos registros importados, apague qualquer A/AAAA/CNAME da raiz e do `www` (o túnel
   cria os dele no passo A6). Domínio recém-comprado normalmente não traz nenhum.
3. Anote os **2 nameservers** mostrados (`….ns.cloudflare.com`; eles também ficam na
   **Overview** do domínio).
4. No Registro.br: **Acessar conta** → clique no domínio → **Alterar servidores DNS** →
   **Servidor 1** e **Servidor 2** = os 2 do Cloudflare (substitua; não misture com os do
   Registro.br) → campos de DNSSEC vazios → **Salvar alterações** → deve aparecer "DNS atualizado
   com sucesso".
   - Erro como "Pesquisa recusada": o Registro.br só aceita servidores que já respondem pelo
     domínio. Confira se o item 1 foi concluído e se os nomes foram copiados sem erro.
5. Espere o status **Active** no Cloudflare (chega um e-mail). Ao sair do DNS do Registro.br, a
   publicação leva **no mínimo 2 h** (tempo para o Registro.br remover a chave DNSSEC dele) e a
   transição completa, até ~3 h; o Cloudflare fala em até 24 h. Enquanto isso, siga com A3 a A6.

   ```bash
   dig NS ruibarbosadev.com.br +short   # deve listar os 2 servidores do Cloudflare
   ```

**DNSSEC:** no DNS do Registro.br ele é obrigatório e automático, e o próprio Registro.br remove a
chave dele na troca. Não cadastre DS agora; reativar pelo Cloudflare é opcional (passo A7).

### A3. Clonar na VPS

```bash
cd /srv/projetos
git clone https://github.com/RuiBarbosaJ/Portfolio.git portfolio
cd portfolio && ls compose.yaml compose.vps.yaml scripts/deploy.sh
```

Sem permissão de escrita em `/srv/projetos`? Crie a pasta com
`sudo mkdir -p /srv/projetos/portfolio && sudo chown "$USER": /srv/projetos/portfolio` e clone
direto nela (`git clone <url> /srv/projetos/portfolio`).

**Repositório privado:** use uma *deploy key* só de leitura (vale só para este repositório). O
apelido `github-portfolio` evita conflito com chaves de outros repositórios na mesma VPS.

```bash
ssh-keygen -t ed25519 -N "" -C "vps-portfolio" -f ~/.ssh/portfolio_deploy
cat ~/.ssh/portfolio_deploy.pub
```

No GitHub: repositório → **Settings → Deploy keys → Add deploy key** → cole a chave, deixe
**Allow write access** desmarcado → **Add key**. Depois, na VPS:

```bash
cat >> ~/.ssh/config <<'EOF'
Host github-portfolio
  HostName github.com
  User git
  IdentityFile ~/.ssh/portfolio_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
ssh -T github-portfolio     # responda "yes"; deve dizer "successfully authenticated"
git clone github-portfolio:RuiBarbosaJ/Portfolio.git /srv/projetos/portfolio
```

Por HTTPS com token *fine-grained* também funciona, mas o `git pull` do script pede a credencial
a cada deploy, a menos que ela fique salva em texto puro.

### A4. Criar o `.env`

```bash
cd /srv/projetos/portfolio
cp .env.example .env
chmod 600 .env
nano .env
```

Confira ou preencha estas linhas (o resto pode ficar como veio do exemplo):

```dotenv
NEXT_PUBLIC_SITE_URL=https://ruibarbosadev.com.br
RESEND_API_KEY=
CONTACT_TO_EMAIL=ruibarbosadev@gmail.com
CONTACT_FROM_EMAIL="Portfólio Rui Barbosa <onboarding@resend.dev>"
COMPOSE_FILE=compose.yaml:compose.vps.yaml
SITE_DOMAIN=ruibarbosadev.com.br
```

- `COMPOSE_FILE` já vem assim do exemplo. Deixe a linha `# COMPOSE_PROFILES=…` **comentada**:
  com o overlay, o script recusa perfil ativo (túnel e Traefik já existem na VPS).
- `NEXT_PUBLIC_SITE_URL` entra no build; se ficar vazia, o overlay usa `https://` + `SITE_DOMAIN`.
- `RESEND_API_KEY` fica vazia por enquanto, para testar o aviso do formulário no passo A8. A
  chave entra no A9.
- `CLOUDFLARE_TUNNEL_TOKEN` e `WEB_PORT` não têm efeito no Caminho A.

### A5. Primeiro deploy

```bash
cd /srv/projetos/portfolio
docker compose version     # precisa ser 2.24 ou mais nova (o overlay usa !reset)
./scripts/deploy.sh
```

O script confere o `.env` (inclusive se a rede `proxy` existe), faz `git pull --ff-only`, gera a
imagem na própria VPS com `APP_VERSION` = hash do commit, sobe com `docker compose up -d`, espera
o container ficar **healthy** e limpa imagens antigas do projeto. O primeiro build leva alguns
minutos.

No Caminho A nenhuma porta é publicada, então o teste roda dentro do container:

```bash
docker compose ps                                                      # web: healthy
docker compose exec -T web wget -qO- http://127.0.0.1:3000/api/health  # {"ok":true,"version":"<hash>","uptime":...}
```

### A6. Publicar no túnel da VPS

Cloudflare → **Networking → Tunnels** (antes: **Zero Trust → Networks → Tunnels**) → túnel da
VPS → aba **Routes** → **Add route → Published application** (antes: aba **Public Hostname** →
**Add a public hostname**):

| Hostname | Service URL |
|---|---|
| subdomínio vazio + domínio `ruibarbosadev.com.br` | `http://traefik:80` |
| subdomínio `www` + domínio `ruibarbosadev.com.br` | `http://traefik:80` |

- No formulário antigo, o serviço vem em dois campos: **Type** `HTTP` e **URL** `traefik:80`.
- O painel cria sozinho os CNAMEs (proxied) para o túnel; confira em **DNS → Records**.
- `An A, AAAA, or CNAME record with that host already exists`: apague esse registro em
  **DNS → Records** e tente de novo.
- **O domínio não aparece na lista?** A zona está em outra conta do Cloudflare. Adicione o domínio
  na conta do túnel (A2) ou crie um túnel próprio na sua conta (Caminho B).

### A7. Ajustes do Cloudflare (com o domínio Active)

| Onde | Ajuste | Por quê |
|---|---|---|
| **SSL/TLS → Edge Certificates** | **Always Use HTTPS: On** | o HTTPS é do Cloudflare (do túnel ao Traefik o tráfego é HTTP interno) |
| **SSL/TLS → Edge Certificates** | **Minimum TLS Version: TLS 1.2** | recusa TLS 1.0 e 1.1 |
| **Security → Settings** (filtro *Client-side abuse*) | **Email Address Obfuscation: Off** | vem ligado por padrão e reescreve o e-mail no HTML (`[email protected]` + script), o que quebra a hidratação do React |
| **Speed → Settings → Content Optimization** | **Rocket Loader: Off** | reescreve os `<script>` e pode quebrar o JavaScript do Next.js |
| **SSL/TLS → Overview → Configure** | **Custom SSL/TLS → Full (strict)** (recomendado) | o padrão é *Automatic*; Full (strict) é obrigatório no Caminho C |
| **Security → Settings** (filtro *Bot traffic*) | **Bot fight mode: Off** (recomendado) | não aceita exceções e pode desafiar robôs de prévia de link (WhatsApp, Instagram, LinkedIn) |

- **Cache:** não mude nada. O Cloudflare não cacheia HTML por padrão, e `/_next/static/*` já sai
  do Next.js com `Cache-Control: public, max-age=31536000, immutable` (nomes com hash): depois de
  um deploy não precisa purgar. **Não** crie regra de cache de HTML ("Cache Everything"): o HTML
  ficaria velho, apontando para arquivos de um build que não existe mais (site sem estilo).
- **`www` → raiz:** quem faz é o Traefik (301). Não crie Redirect Rule para isso.
- **HSTS** (só depois de alguns dias com tudo certo): **SSL/TLS → Edge Certificates → HTTP Strict
  Transport Security (HSTS) → Enable HSTS**, com *Max Age* curto, sem *includeSubDomains* e sem
  *Preload*. Enquanto o Max Age valer, o site fica inacessível se o HTTPS quebrar.
- **DNSSEC** (opcional, com tudo funcionando): **DNS → Settings → Enable DNSSEC** → copie **Key
  Tag** e **Digest** (card DNSSEC → **DS record**) → Registro.br → domínio → **Alterar servidores
  DNS** → DNSSEC → informe os dois e salve (o Registro.br valida antes de publicar). Confira na
  [Verificação de registros DS](https://registro.br/tecnologia/ferramentas/verificacao-de-ds/).
  DS errado tira o domínio do ar para quem valida DNSSEC: na dúvida, deixe sem.
- **Google Search Console** (opcional): verificação por registro TXT (crie em **DNS → Records**)
  e envio de `https://ruibarbosadev.com.br/sitemap.xml`.

### A8. Conferências (do seu computador)

```bash
D=ruibarbosadev.com.br
curl -s -o /dev/null -w '%{http_code}\n' "https://$D/"                       # 200
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' "https://www.$D/"    # 301 https://ruibarbosadev.com.br/
curl -s "https://$D/api/health"                                             # {"ok":true,"version":"<hash>",...}
curl -s "https://$D/" | grep -o 'https://wa.me/[0-9]*' | sort -u            # https://wa.me/5599991722391
curl -s "https://$D/" | grep -c -E 'data-cfemail|email-decode|rocket-loader' # 0
```

- Use GET como acima: com `curl -I` (HEAD) o Traefik responde `308` no `www`, não `301`.
- O `version` do health deve ser o hash de `git rev-parse --short HEAD` na VPS.
- **Formulário sem `RESEND_API_KEY`:** envie um briefing pelo site. Ele deve avisar que o e-mail
  não está configurado e oferecer o mesmo briefing pelo WhatsApp (a API responde `200` com
  `EMAIL_NOT_CONFIGURED`, nunca 500).
- **Navegador** (aba anônima): console sem erros de hidratação.
- **Prévias de link:** [Sharing Debugger da Meta](https://developers.facebook.com/tools/debug/)
  (WhatsApp e Instagram leem as mesmas tags Open Graph) e
  [Post Inspector do LinkedIn](https://www.linkedin.com/post-inspector/).

### A9. E-mail com o domínio (Resend)

1. [resend.com](https://resend.com) → **Domains → Add Domain** → `ruibarbosadev.com.br` (ou um
   subdomínio, como o Resend recomenda, ex.: `mail.ruibarbosadev.com.br`).
2. Registros DNS: o mais fácil é o botão **Sign in to Cloudflare** do Resend, que cria tudo
   sozinho. Manual: no Cloudflare, **DNS → Records → Add record**, crie **exatamente** os registros
   da aba **Records** do Resend (em geral MX e TXT em `send` e TXT em `resend._domainkey`), com o
   nome sem o domínio e **Proxy status: DNS only** (nuvem cinza).
3. Aguarde a verificação (costuma levar minutos; pode levar até 72 h; se travar, **Restart
   verification**). Depois, o Resend recomenda um registro DMARC.
4. Crie a chave em [resend.com/api-keys](https://resend.com/api-keys) e, na VPS, edite o `.env`:

   ```dotenv
   RESEND_API_KEY=re_...
   CONTACT_FROM_EMAIL="Rui Barbosa <contato@ruibarbosadev.com.br>"
   ```

   O remetente precisa ser do domínio verificado (verificou `mail.ruibarbosadev.com.br`? use
   `contato@mail.ruibarbosadev.com.br`).
5. `./scripts/deploy.sh --no-pull` e envie um briefing de teste pelo site.

### A10. Atualizar e voltar versão

```bash
# no seu computador, depois de npm run check
git push

# na VPS
cd /srv/projetos/portfolio && ./scripts/deploy.sh
```

- O `git pull --ff-only` já está no script. Mudou só o `.env`? `./scripts/deploy.sh --no-pull`.
- Não edite arquivos versionados na VPS (o `git pull --ff-only` falha). O `.env` fica fora do git.
- Voltar para uma versão anterior (e depois retornar):

  ```bash
  git log --oneline -5
  git checkout <hash> && ./scripts/deploy.sh --no-pull   # sobe a versão antiga
  git checkout main && ./scripts/deploy.sh                # volta para a atual
  ```

- Reiniciar a VPS é seguro: o Docker sobe no boot e o container volta sozinho
  (`restart: unless-stopped`).

### Solução de problemas

Rode os comandos na pasta do projeto (`cd /srv/projetos/portfolio`). Vale para os três caminhos.

- **Erro 1033 (ou 1016)** — o túnel não está conectado. Veja o status dele no painel
  (**Healthy**?). No Caminho A, o cloudflared é o da VPS (ache o container com `docker ps`); no
  Caminho B, `docker compose logs --tail=100 tunnel`. Falha de conexão na porta `7844` = saída
  TCP/UDP 7844 bloqueada.
- **"404 page not found" em texto puro** — é o Traefik: nenhuma regra casou com o domínio. Confira
  `grep -E '^(COMPOSE_FILE|SITE_DOMAIN)=' .env`, se o `web` está **healthy** (`docker compose ps`)
  e se está na rede `proxy`
  (`docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' $(docker compose ps -q web)`);
  rode o deploy de novo.
- **502 Bad Gateway** — o túnel não alcança o destino. O hostname público deve apontar para
  `http://traefik:80` (Caminho A) ou `http://web:3000` (Caminho B), nunca `localhost`. Depois,
  `docker compose logs --tail=100 web`.
- **`ERR_TOO_MANY_REDIRECTS`** — redirecionamento HTTP→HTTPS na origem brigando com o Cloudflare.
  Com túnel, quem força HTTPS é o **Always Use HTTPS**; no Caminho C, use **Full (strict)**, nunca
  *Flexible*.
- **Domínio não abre (`DNS_PROBE_FINISHED_NXDOMAIN`)** — ainda não está **Active** ou os
  nameservers estão errados: `dig NS ruibarbosadev.com.br +short` (passo A2).
- **Erro de certificado logo depois de ativar** — o certificado do Cloudflare sai de 15 min a 24 h
  após a ativação (status em **SSL/TLS → Edge Certificates**).
- **Site sem estilo (HTML sem CSS/JS)** — HTML velho em cache, apontando para outro build. Remova
  regra de cache de HTML e use **Caching → Configuration → Purge Everything**; teste em aba anônima.
- **Erro de hidratação só no domínio** — recurso do Cloudflare reescrevendo o HTML: o último
  `curl` do passo A8 precisa dar `0`. Desligue Email Address Obfuscation e Rocket Loader.
- **Build morre (`Killed`, código 137, `heap out of memory`)** — falta memória: confira `free -h`
  e o swap, e rode `./scripts/deploy.sh --no-pull`.
- **"não ficou healthy" / healthcheck falhando** — o script mostra o fim do log; veja mais com
  `docker compose logs --tail=200 web`.
- **`defina SITE_DOMAIN no .env`** — preencha `SITE_DOMAIN` (Caminho A).
- **`rede Docker 'proxy' não encontrada`** — a stack do Traefik e do túnel da VPS não está no ar;
  ela é mantida fora deste repositório.
- **Script recusa perfil junto com o `compose.vps.yaml`** — no Caminho A, deixe `COMPOSE_PROFILES`
  comentado.
- **Erro com `!reset`** — Compose antigo: precisa ser 2.24 ou mais nova (`docker compose version`).
- **`read …: is a directory`** — `COMPOSE_FILE=` vazio no `.env`: preencha (Caminho A) ou apague a
  linha (caminhos B e C).
- **`permission denied` no `docker.sock`** — usuário fora do grupo `docker`:
  `sudo usermod -aG docker $USER` e entre de novo no SSH.
- **`git pull --ff-only` falhou** — alteração local em arquivo versionado: `git status` e
  `git restore <arquivo>`.
- **E-mail não chega** — no painel do Resend, confira se o domínio está verificado e se
  `CONTACT_FROM_EMAIL` usa esse domínio; mudou o `.env`? `./scripts/deploy.sh --no-pull`.
- **Prévia sem imagem / canonical com `localhost`** — `NEXT_PUBLIC_SITE_URL` vazia no build:
  preencha e rode o deploy de novo.
- **Disco enchendo** — `docker system df`; libere o cache de build com `docker builder prune -f`.

## Caminho B — túnel próprio (perfil `tunnel`)

Use quando o domínio estiver numa conta do Cloudflare diferente da do túnel da VPS, ou numa VPS
sem Traefik. O serviço `tunnel` do `compose.yaml` roda um cloudflared só deste projeto, que fala
direto com o `web`.

1. Na conta do domínio: **Networking → Tunnels** (antes: **Zero Trust → Networks → Tunnels**) →
   **Create Tunnel** → nome → **Create Tunnel**. Se o painel pedir para ativar o Zero Trust,
   escolha o plano **Free ($0)**. As fontes divergem sobre cartão: o onboarding do Zero Trust diz
   que pede meio de pagamento mesmo no Free (sem cobrança); a documentação atual do Tunnel diz
   "disponível em todos os planos" e não fala em pagamento.
2. Não rode o comando de instalação que o painel mostra: copie só o **token** (o texto longo que
   começa com `eyJ`). Ele também fica em túnel → **Overview** → **Tunnel token**, onde há
   **Rotate token** se vazar. É segredo.
3. Túnel → **Routes → Add route → Published application**: raiz e `www`, ambos com
   **Service URL** `http://web:3000` (não `localhost`: no container do túnel, `localhost` é o
   próprio túnel).
4. `.env` como no passo A4, mas **apague ou comente** a linha `COMPOSE_FILE` (vazia, o Compose
   falha) e use `COMPOSE_PROFILES=tunnel` e `CLOUDFLARE_TUNNEL_TOKEN=<token>`. Se a porta 3000 do
   `127.0.0.1` já estiver em uso, troque `WEB_PORT`.
5. `./scripts/deploy.sh`. Confira `docker compose logs --tail=30 tunnel`
   (`Registered tunnel connection`), o túnel **Healthy** no painel e
   `curl -s http://127.0.0.1:3000/api/health` (ou a porta de `WEB_PORT`).
6. Sem Traefik, o `www` → raiz fica no Cloudflare: **Rules → Overview → Create rule → Redirect
   Rule** (se houver modelo pronto de www → raiz, use-o e confira os campos) → *Wildcard pattern*
   · Request URL `https://www.*` · Target URL `https://${1}` · **301** · *Preserve query string*.
7. Ajustes e conferências: passos A7 e A8.

## Caminho C — sem túnel (Caddy + Certificado de Origem)

Só em **outra** VPS: abre 80/443, o que não pode acontecer na VPS atual. O serviço `caddy`
(perfil `proxy`) recebe o tráfego do Cloudflare com um Certificado de Origem, sem Let's Encrypt.

1. Cloudflare → **SSL/TLS → Origin Server → Create Certificate** → *Generate private key and CSR
   with Cloudflare* → hostnames padrão (a raiz e `*.` do domínio) → **Create** → formato **PEM**.
   Copie certificado e chave: **a chave só aparece nessa tela**.
2. Na pasta do projeto, fora do git (`deploy/certs/` está no `.gitignore`):

   ```bash
   mkdir -p deploy/certs
   nano deploy/certs/origin.pem    # cole o "Origin Certificate"
   nano deploy/certs/origin.key    # cole a "Private Key"
   chmod 600 deploy/certs/origin.key
   ```

3. **DNS → Records:** registros A da raiz e do `www` → IP da VPS, ambos **Proxied** (nuvem
   laranja). **SSL/TLS:** **Full (strict)** (com *Flexible* entra em loop) e os ajustes do A7.
4. `.env`: sem a linha `COMPOSE_FILE`, com `COMPOSE_PROFILES=proxy` e
   `SITE_DOMAIN=ruibarbosadev.com.br`. Libere 80/443 (`sudo ufw allow 80,443/tcp`) e rode
   `./scripts/deploy.sh`.
5. **Atenção:** portas publicadas pelo Docker **ignoram o UFW**. O 80/443 fica aberto para
   qualquer IP, e quem acessa direto pode forjar `CF-Connecting-IP` e burlar o rate limit. Aceite
   só o Cloudflare:
   - **Authenticated Origin Pulls** (recomendado): siga, na ordem, os passos comentados em
     `deploy/Caddyfile` (CA de origin-pull em `deploy/certs/`, ligar **SSL/TLS → Origin Server →
     Authenticated Origin Pulls** e ativar o bloco `client_auth`, editado no seu computador, com
     push e deploy). Teste:
     `curl -skI --resolve ruibarbosadev.com.br:443:IP_DA_VPS https://ruibarbosadev.com.br` precisa
     **falhar**. O certificado global só prova que a conexão veio da rede do Cloudflare; para algo
     mais rígido, use AOP por zona com certificado próprio.
   - **Cadeia `DOCKER-USER`:** regras de iptables aceitando só os
     [IPs do Cloudflare](https://www.cloudflare.com/ips/) nas portas publicadas
     ([doc do Docker](https://docs.docker.com/engine/network/packet-filtering-firewalls/));
     persista as regras, senão elas somem no reboot.

<details>
<summary><strong>VPS nova (do zero), para os caminhos B e C</strong></summary>

A VPS atual já tem tudo isto. Em outra, escolha **Ubuntu 24.04 LTS** no painel do provedor.

1. **Compatibilidade** (como root):

   ```bash
   systemd-detect-virt   # kvm, qemu, vmware, xen ou microsoft: ok
   lsb_release -a        # Ubuntu 24.04 LTS
   free -h               # RAM; com 2 GB ou menos, crie o swap (item 4)
   df -h /               # espaço livre
   ```

   `openvz` ou `lxc` = a VPS é um contêiner e o Docker pode não funcionar: fale com o suporte ou
   troque de plano antes de seguir.

2. **Usuário e SSH:** como root, `adduser SEU_USUARIO && usermod -aG sudo SEU_USUARIO`; do seu
   computador, `ssh-copy-id SEU_USUARIO@IP_DA_VPS`. Com o login por chave testado em outro
   terminal, desligue senha e root:

   ```bash
   printf 'PasswordAuthentication no\nPermitRootLogin no\n' | sudo tee /etc/ssh/sshd_config.d/00-seguranca.conf
   sudo sshd -t && sudo systemctl restart ssh
   sudo sshd -T | grep -Ei '^(passwordauthentication|permitrootlogin) '   # "no" nos dois
   ```

   O prefixo `00-` importa: o `50-cloud-init.conf` pode trazer `PasswordAuthentication yes`, e o
   SSH usa o primeiro valor que encontra.

3. **Firewall e atualizações:**

   ```bash
   sudo ufw allow OpenSSH && sudo ufw enable
   sudo apt install -y unattended-upgrades fail2ban
   cat /etc/apt/apt.conf.d/20auto-upgrades     # as duas linhas devem terminar em "1";
   sudo fail2ban-client status sshd            # jail do SSH ativa
   ```

4. **Swap de 2 GB** (RAM de 2 GB ou menos; o `next build` no Docker precisa de memória):

   ```bash
   swapon --show                       # se já houver 2 GB ou mais, pule
   sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
   sudo mkswap /swapfile && sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   ```

5. **Docker Engine + Compose** ([método oficial](https://docs.docker.com/engine/install/ubuntu/)):

   ```bash
   sudo apt update && sudo apt install -y ca-certificates curl
   sudo install -m 0755 -d /etc/apt/keyrings
   sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
   sudo chmod a+r /etc/apt/keyrings/docker.asc
   sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
   Types: deb
   URIs: https://download.docker.com/linux/ubuntu
   Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
   Components: stable
   Architectures: $(dpkg --print-architecture)
   Signed-By: /etc/apt/keyrings/docker.asc
   EOF
   sudo apt update
   sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   sudo usermod -aG docker $USER      # o deploy.sh usa docker sem sudo; saia e entre de novo
   ```

   O grupo `docker` equivale a acesso de root: só para usuários de confiança.

</details>

## Alternativa: Vercel

1. Importe o repositório em [vercel.com/new](https://vercel.com/new) (Next.js detectado; nada a
   configurar).
2. **Settings → Environment Variables** (Production): `RESEND_API_KEY`, `CONTACT_TO_EMAIL`,
   `CONTACT_FROM_EMAIL` e, com o domínio pronto, `NEXT_PUBLIC_SITE_URL`. As variáveis da VPS
   (`COMPOSE_*`, `SITE_DOMAIN`, `CLOUDFLARE_TUNNEL_TOKEN`, `WEB_PORT`) não se aplicam.
3. **Settings → Domains:** adicione a raiz e o `www` (redirecionando para a raiz) e crie no DNS os
   registros que a Vercel mostrar: no Cloudflare, como **DNS only** (nuvem cinza), que é o que a
   Vercel recomenda; sem Cloudflare, na zona do Registro.br (**Configurar zona DNS**, modo
   avançado).
4. Mudou `NEXT_PUBLIC_SITE_URL`? **Redeploy** (entra no build). Sem domínio próprio, canonical,
   sitemap e OG usam o `*.vercel.app`.

## QA

```bash
npm run check
npx next start -p 3100 &                       # servidor de produção
BASE_URL=http://localhost:3100 npm run qa      # Desktop 1440, Mobile 390, 320px, telas de apoio, reduced motion, contraste, forced-colors
```

`QA_ONLY=desktop npm run qa` roda só uma parte (`desktop`, `mobile`, `narrow`, `screens`, `reduced`,
`forced`, `contrast`, separadas por vírgula); dá para rodar em paralelo, um processo por parte.
Porta 3100 ocupada? Use outra no `next start` e no `BASE_URL`: o QA recusa um servidor local que não
seja o desta build.

A suíte valida console limpo, overflow, o cartão de perfil do hero (nome em vidro inteiro no
primeiro viewport, dentro do banner e sem colidir com a foto; foto, tagline, o que ele faz, botões, redes,
link de contato e banner WebP pré-carregado), o orbe de metal líquido (WebGL no desktop e no celular, no
lugar do sol do banner e em movimento), menu (até 3 itens) e botão principal sempre à vista, inclusive
com a fonte do aparelho ampliada (130% e 200%, sem texto cortado), a 1ª tela de 11 tamanhos de
celular, tablet, notebook e Full HD, "Pedir orçamento" caindo nas opções do formulário, trajetória sem
datas e curta no celular, faixa de ferramentas, cursor, configurador, link do WhatsApp, fallback da API, drawer, touch targets, alto contraste
(`prefers-contrast` e `forced-colors`), reduced motion e 404. Screenshots e `report.json`
ficam em `qa-artifacts/`. Protocolo completo: `.claude/skills/cross-device-webgl-qa/SKILL.md`.

## Performance e acessibilidade

- Orbe de metal líquido (WebGL) no lugar do sol do banner: o three é carregado sob demanda
  (`dynamic`, sem SSR) e pausa fora da tela e com a aba oculta. Sem WebGL, com erro, com o contexto
  perdido ou em aparelho fraco, fica o orbe parado que já vem no banner, no mesmo lugar e sem salto
  (`?tier=low` na URL força esse modo).
- Cartão do hero: banner em WebP com hash (cache imutável) e pré-carregado; o vidro do nome é um
  filtro SVG, sem JavaScript, com área mínima (a caixa do h1) para pesar pouco no Safari/iPhone.
- `prefers-reduced-motion`: sem cursor customizado, sem rolagem suave, sem WebGL (orbe parado do
  banner) e animações instantâneas.
- Cursor customizado só com mouse/trackpad. Em touch fica o comportamento nativo.
- Alvos de toque ≥ 44×44 px, `lang="pt-BR"`, foco visível, menu sempre à vista, dialogs fecham com Esc.
- O nome do hero é texto real. Com `prefers-contrast: more` ou `prefers-reduced-transparency:
  reduce`, o vidro vira branco sólido sobre o banner escurecido; em `forced-colors`, sem banner e
  sem vidro.
- axe sem violações de WCAG 2.2 AA (320 → 1920 px, drawer e os 3 passos do
  configurador); foco nunca se perde no configurador; resultado do envio anunciado para
  leitores de tela; texto ampliado (200%) e espaçamento de texto aumentado sem cortes;
  modo de alto contraste do sistema (`forced-colors`) com estados visíveis.

## Licenças

Fontes Syne, Inter e Geist Mono: SIL Open Font License 1.1. No site, elas são carregadas via
`next/font/google`. Os arquivos usados nas imagens OG estão em `src/assets/fonts/`
(`LICENSES.txt`).

Logos das ferramentas (`public/icons/tools.svg`): traçados do [Simple Icons](https://simpleicons.org),
licença CC0 1.0. As marcas pertencem aos respectivos donos e só identificam as ferramentas.
