# NEXO 1.0 — companheiro robótico digital

A versão 1.0 parte do NEXO v0.9 e mantém o mesmo site GitHub Pages, o mesmo Worker da Cloudflare e os vínculos já configurados. O design é original: visor escuro, olhos expressivos e acessórios próprios, inspirado de forma geral em robôs de companhia, sem copiar os arquivos, as animações, o código ou os rostos proprietários do EMO.

## O que mudou

### Emoções e cores
- Cada emoção tem cor própria dos olhos e brilho ambiental: felicidade, curiosidade, sono, surpresa, carinho, concentração, confusão, coragem, diversão e muitas outras.
- Um emoji animado acompanha a mudança de humor. O rosto continua sendo feito de olhos digitais, sem boca ou nariz.
- O sistema híbrido reage primeiro no próprio telefone; se o Worker estiver conectado, a IA pode refinar a emoção depois. Gestos e animações simples não precisam esperar a internet.

### Animações e sons
- Novas ações originais: wobble, stretch, spin-bounce, olhar para os lados, shimmy, espirro digital, scoot, trilha de brilho, chuva de corações, explosão de estrelas, pulinho, aceno, sim/não com a cabeça.
- Mais efeitos sonoros sintetizados com Web Audio: bolhas, whoosh, espirro, risadinhas alternativas, brilho, mini vitória, ronronado e melodias curtas.
- Quatro botões de reação rápida no painel: carinho, dança, surpresa e reação aleatória.
- Toques continuam funcionando: toque simples, toque duplo, toque longo e deslizes.

### Gestos e expressões
- Gestos base do MediaPipe: mão aberta, punho, indicador, polegar para cima/baixo, paz e sinal de amor.
- Gestos adicionais estimados pelo formato da mão: OK, pinça, coração com os dedos, três/quatro dedos, rock, me liga, mindinho, deslizes laterais e aceno repetido.
- Duas mãos próximas geram uma reação de mãos juntas; duas palmas abertas geram uma reação de festa.
- Expressões faciais observáveis, como sorriso, piscadela e boca aberta, também geram reações. Isso não identifica pessoas nem determina sentimentos reais.
- O loop de análise foi ajustado para reagir com mais frequência em baixa resolução, buscando equilíbrio entre fluidez e uso de CPU no Galaxy A34.

**Limite importante:** nenhum navegador consegue reconhecer literalmente todos os gestos possíveis. A lista acima é o repertório que foi implementado; iluminação, ângulo, distância, mão parcialmente fora do quadro e desempenho do telefone podem afetar a precisão.

## O que funciona offline e online
- **No telefone:** paleta de emoções, emojis de reação, animações, sons, toques, jogos e análise local dos gestos/expressões após ativar a câmera.
- **Online:** respostas livres de conversa e refinamento das emoções pelo Worker AI. Sem conexão, NEXO continua com reações programadas, mas não responde perguntas abertas pela IA.
- O reconhecimento de voz continua com ativação manual. A opção “Só responder quando eu chamar NEXO” reduz confusões, mas a transcrição é fornecida pelo navegador e pode usar um serviço externo.

## Atualizar o mesmo repositório GitHub
1. Extraia o ZIP.
2. Abra a pasta `NEXO_V1.0`.
3. No repositório existente `nexo-07`, substitua `index.html`, `app.js`, `styles.css` e `README_PT.md` pelos arquivos desta versão. Não crie um repositório novo.
4. Clique em **Commit changes**.
5. No site publicado, faça `Ctrl + F5` no computador. No Android, feche e reabra a aba ou o atalho PWA.

## Atualizar o mesmo Worker Cloudflare
1. Abra Cloudflare → Workers & Pages → seu Worker atual → **Edit Code**.
2. Substitua todo o código pelo arquivo `servidor-cloudflare/worker.js` desta versão.
3. Clique em **Deploy**.
4. Preserve o binding `AI`, a variável `ALLOWED_ORIGIN` com `https://pitisaac19-cell.github.io` e o endereço `workers.dev` que você já configurou. Não crie um Worker novo.

## Teste e privacidade
- Câmera e microfone só iniciam depois de tocar nos respectivos botões. Há controles visíveis para desligá-los. Ao sair da página ou colocá-la em segundo plano, os sensores são interrompidos.
- Os quadros da câmera são processados no aparelho. O vídeo não é enviado ao Worker; somente rótulos de eventos podem ser enviados para uma reação da IA.
- A primeira ativação da câmera pode precisar baixar os arquivos do MediaPipe pela internet.
- Sons podem ser desligados pelo painel.
- A câmera pode consumir bateria e CPU. Se o telefone esquentar ou ficar lento, desligue-a.
- A IA online depende da internet e dos limites/custos da conta Workers AI. Um responsável deve acompanhar configurações e eventuais cobranças.
- NEXO é um software com personalidade simulada; não é consciente e não sente emoções reais.

## Verificações desta entrega
- JavaScript do site e Worker verificados por parser do Node.js.
- HTML verificado estruturalmente.
- A lista de gestos, humores e animações foi conferida contra os identificadores usados no código.
- Não foi possível testar chamadas reais à conta Cloudflare, câmera/microfone no Galaxy A34 ou a precisão dos modelos no aparelho; isso precisa ser confirmado no telefone.
