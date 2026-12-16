# Barbearia Lopes — Lopes Bot

MVP de atendimento e gestão de agendamentos para a Barbearia Lopes.

## Estrutura
- `backend/`: API FastAPI + SQLAlchemy + SQLite (local).
- `frontend/`: painel administrativo React + Vite, identidade preta/dourada/branca.

## Executar localmente
### API
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://localhost:8000 · Swagger: http://localhost:8000/docs

### Painel
```bash
cd frontend
npm install
npm run dev
```
Painel: http://localhost:5173

## Configuração
Copie `backend/.env.example` para `backend/.env`. Defina `DATABASE_URL` e `CORS_ORIGINS` conforme o ambiente. No frontend, configure `VITE_API_URL` (vazio em desenvolvimento com proxy).

## Catálogo inicial
Serviços e barbeiros são inseridos automaticamente quando o banco está vazio. Os valores e nomes vieram das informações fornecidas para o MVP e devem ser confirmados pelo responsável antes de uso real.

## Importante — estágio de piloto
Este repositório é um MVP de desenvolvimento, não um sistema pronto para produção. O webhook do WhatsApp é apenas um endpoint-base: ainda não envia respostas nem integra com a API oficial. O painel ainda não tem autenticação. Não publique dados reais de clientes nem conecte o número ativo antes de implementar autenticação, validação de assinatura do webhook, tratamento de mensagens, políticas de privacidade e testes.

Durante o piloto, agendamentos ficam como `pending` e `pilot_only=true`. Confirme manualmente a disponibilidade no AppBarber antes de prometer ou confirmar um horário. O sistema impede sobreposição interna, mas não enxerga conflitos criados diretamente no AppBarber.

Fuso horário previsto: America/Sao_Paulo. Horários de funcionamento ainda precisam ser informados pelo proprietário; não há grade de disponibilidade automática nesta versão.
