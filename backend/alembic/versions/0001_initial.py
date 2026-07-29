"""initial schema: users + person module

Revision ID: 0001_initial
Revises:
Create Date: 2026-07-27

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ------------------------------------------------------------------
    # users
    # ------------------------------------------------------------------
    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("is_superuser", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    # ------------------------------------------------------------------
    # persons
    # ------------------------------------------------------------------
    gender_enum = postgresql.ENUM(
    "masculino",
    "femenino",
    "otro",
    name="gender_enum",
    create_type=False
    )
    marital_status_enum = postgresql.ENUM(
    "soltero",
    "casado",
    "divorciado",
    "viudo",
    "union_libre",
    name="marital_status_enum",
    create_type=False
    )
    gender_enum.create(op.get_bind(), checkfirst=True)
    marital_status_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "persons",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("full_name", sa.String(length=255), nullable=False),
        sa.Column("dni", sa.String(length=20), nullable=False),
        sa.Column("birth_date", sa.Date(), nullable=False),
        sa.Column("gender", gender_enum, nullable=False),
        sa.Column("marital_status", marital_status_enum, nullable=False),
        sa.Column("birth_place", sa.String(length=255), nullable=False),
        sa.Column("residence_place", sa.String(length=255), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=True),
        sa.Column("signature_path", sa.String(length=500), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_persons_full_name", "persons", ["full_name"])
    op.create_index("ix_persons_dni", "persons", ["dni"], unique=True)
    op.create_index("ix_persons_email", "persons", ["email"], unique=True)

    # ------------------------------------------------------------------
    # person_photos
    # ------------------------------------------------------------------
    op.create_table(
        "person_photos",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "person_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("persons.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("file_path", sa.String(length=500), nullable=False),
        sa.Column("is_primary", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )

    # ------------------------------------------------------------------
    # phones
    # ------------------------------------------------------------------
    phone_type_enum = postgresql.ENUM(
    "personal",
    "trabajo",
    "casa",
    "otro",
    name="phone_type_enum",
    create_type=False
    )
    phone_status_enum = postgresql.ENUM(
    "actual",
    "historico",
    name="phone_status_enum",
    create_type=False
    )
    phone_type_enum.create(op.get_bind(), checkfirst=True)
    phone_status_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "phones",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "person_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("persons.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("number", sa.String(length=30), nullable=False),
        sa.Column("operator", sa.String(length=100), nullable=True),
        sa.Column("phone_type", phone_type_enum, nullable=False, server_default="personal"),
        sa.Column("registered_at", sa.Date(), nullable=False),
        sa.Column("ended_at", sa.Date(), nullable=True),
        sa.Column("status", phone_status_enum, nullable=False, server_default="actual"),
    )

    # ------------------------------------------------------------------
    # education_records
    # ------------------------------------------------------------------
    academic_status_enum = postgresql.ENUM(
    "en_curso",
    "egresado",
    "titulado",
    "abandonado",
    "no_aplica",
    name="academic_status_enum",
    create_type=False
    )
    academic_status_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "education_records",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "person_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("persons.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("school", sa.String(length=255), nullable=True),
        sa.Column("institute", sa.String(length=255), nullable=True),
        sa.Column("university", sa.String(length=255), nullable=True),
        sa.Column("career", sa.String(length=255), nullable=True),
        sa.Column("academic_status", academic_status_enum, nullable=False, server_default="en_curso"),
    )

    # ------------------------------------------------------------------
    # family_relationships
    # ------------------------------------------------------------------
    family_relation_type_enum = postgresql.ENUM(
    "padre",
    "madre",
    "hermano",
    "hermana",
    "abuelo",
    "abuela",
    "hijo",
    "hija",
    "tio",
    "tia",
    "primo",
    "prima",
    name="family_relation_type_enum",
    create_type=False
    )
    family_relation_type_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "family_relationships",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "person_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("persons.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "related_person_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("persons.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("related_person_name", sa.String(length=255), nullable=True),
        sa.Column("relationship_type", family_relation_type_enum, nullable=False),
    )


def downgrade() -> None:
    op.drop_table("family_relationships")
    op.drop_table("education_records")
    op.drop_table("phones")
    op.drop_table("person_photos")
    op.drop_index("ix_persons_email", table_name="persons")
    op.drop_index("ix_persons_dni", table_name="persons")
    op.drop_index("ix_persons_full_name", table_name="persons")
    op.drop_table("persons")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")

    bind = op.get_bind()
    postgresql.ENUM(name="family_relation_type_enum").drop(bind, checkfirst=True)
    postgresql.ENUM(name="academic_status_enum").drop(bind, checkfirst=True)
    postgresql.ENUM(name="phone_status_enum").drop(bind, checkfirst=True)
    postgresql.ENUM(name="phone_type_enum").drop(bind, checkfirst=True)
    postgresql.ENUM(name="marital_status_enum").drop(bind, checkfirst=True)
    postgresql.ENUM(name="gender_enum").drop(bind, checkfirst=True)
