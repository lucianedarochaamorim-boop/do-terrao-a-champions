# Loja de teste — v1.16

A interface é uma simulação local, sem cobrança, gateway ou credenciais. Os benefícios são persistidos exclusivamente na carreira selecionada; não são direitos de compra restauráveis. Os preços exibidos são ilustrativos. Antes da publicação comercial, desative a simulação e implemente o fluxo real em ambiente separado.

## Integração futura
* Confirmar a tecnologia e o identificador do pacote Android gerado pelo PWABuilder (TWA). Verificar suporte a Digital Goods API/Payment Request e integração do wrapper com Google Play Billing, ou usar uma integração Android nativa compatível.
* Configurar produtos de compra única no Play Console: starter, attr_1, attr_3, attr_5, attr_10, attr_30, world_star. Trazer os preços localizados diretamente do Google, nunca do HTML.
* Criar um backend com identidade de conta e ID estável de carreira. Validar recibo/token via Play Developer API, estado PURCHASED, produto, usuário e elegibilidade; impedir entrega duplicada pela unicidade do token. Não entregar enquanto PENDING; tratar cancelamentos, reembolsos, perda de conexão e restauração. Consumir/reconhecer após entrega segura e persistente.
* O estado local dos cinco saves não é uma fonte de autoridade para compras reais. Migrar a persistência para um sistema que restaure benefícios após reinstalação e não misture compras de teste com pagas.
* Testar em faixa interna com contas de teste/licença, aprovação dos responsáveis pela conta e revisão de políticas aplicáveis ao público infantil antes de ativar pagamentos.

Documentação: https://developer.android.com/google/play/billing/integrate e https://developer.android.com/google/play/billing/security

## Testes
`node --test tests/*.cjs` (Node.js, sem dependências).
