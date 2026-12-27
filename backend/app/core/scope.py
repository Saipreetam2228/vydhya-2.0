"""
Keeps every workspace private.

db.info["owner"] is set from the login token:
  None -> the original hospital (admin and guest), rows where owner_id is empty
  5    -> the private workspace of Google user 5
If "owner" is not set at all (seed scripts), nothing is filtered.
"""
from fastapi import HTTPException
from sqlalchemy import event
from sqlalchemy.orm import Session, with_loader_criteria

from app.models.appointment import Appointment
from app.models.doctor import Doctor
from app.models.patient import Patient

SCOPED = (Patient, Doctor, Appointment)


@event.listens_for(Session, "do_orm_execute")
def _only_own_rows(state):
    if "owner" not in state.session.info or state.execution_options.get("skip_scope"):
        return
    if not (state.is_select or state.is_update or state.is_delete):
        return
    owner = state.session.info["owner"]
    for model in SCOPED:
        rule = model.owner_id.is_(None) if owner is None else model.owner_id == owner
        state.statement = state.statement.options(
            with_loader_criteria(model, rule, include_aliases=True)
        )


@event.listens_for(Session, "before_flush")
def _stamp_and_check(session, flush_context, instances):
    if "owner" not in session.info:
        return
    for row in list(session.new):
        if isinstance(row, SCOPED):
            row.owner_id = session.info["owner"]
    # A record may only point to a doctor or patient in the same workspace
    for row in list(session.new) + list(session.dirty):
        for field, model in (("doctor_id", Doctor), ("patient_id", Patient)):
            if not isinstance(row, (Patient, Appointment)):
                continue
            if isinstance(row, Patient) and field == "patient_id":
                continue  # this is the PAT-00001 text code, not a link
            value = getattr(row, field)
            if value is not None and not session.query(model.id).filter(model.id == value).first():
                raise HTTPException(status_code=400, detail=f"{model.__name__} not found")
