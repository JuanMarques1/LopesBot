from fastapi import APIRouter, HTTPException, Query, Request
from ..config import settings

router = APIRouter(prefix="/whatsapp", tags=["WhatsApp"])

@router.get("/webhook")
def verify_webhook(
    hub_mode: str | None = Query(default=None, alias="hub.mode"),
    hub_verify_token: str | None = Query(default=None, alias="hub.verify_token"),
    hub_challenge: str | None = Query(default=None, alias="hub.challenge"),
):
    # Configure WHATSAPP_VERIFY_TOKEN before connecting the official webhook.
    expected = getattr(settings, "whatsapp_verify_token", "")
    if hub_mode == "subscribe" and expected and hub_verify_token == expected:
        return int(hub_challenge or "0")
    raise HTTPException(403, "Verificação do webhook não configurada.")

@router.post("/webhook")
async def receive_webhook(request: Request):
    # Base endpoint only: no message processing or outbound replies yet.
    payload = await request.json()
    return {"received": True, "pilot": True, "message_processing": "not_implemented"}
