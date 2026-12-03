
"""Remove Google OAuth fields and require credentials.

Revision ID: d7e91a42b603
Revises: cf8ae45a8c0d
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d7e91a42b603"
down_revision: Union[str, Sequence[str], None] = "cf8ae45a8c0d"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Safety check: never enforce NOT NULL if existing users lack credentials.
    connection = op.get_bind()

    invalid_users = connection.execute(
        sa.text("""
            SELECT COUNT(*)
            FROM users
            WHERE hashed_password IS NULL
               OR hashed_password = ''
               OR bank_account_id IS NULL
               OR bank_account_id = ''
        """)
    ).scalar_one()

    if invalid_users:
        raise RuntimeError(
            f"OAuth removal aborted: {invalid_users} user(s) "
            "have a missing password or bank account ID."
        )

    with op.batch_alter_table("users") as batch_op:
        batch_op.alter_column(
            "hashed_password",
            existing_type=sa.String(),
            nullable=False,
        )
        batch_op.alter_column(
            "bank_account_id",
            existing_type=sa.String(),
            nullable=False,
        )
        batch_op.drop_column("oauth_provider")
        batch_op.drop_column("oauth_id")


def downgrade() -> None:
    # OAuth values previously stored in these columns cannot be recovered.
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(
            sa.Column("oauth_provider", sa.String(), nullable=True)
        )
        batch_op.add_column(
            sa.Column("oauth_id", sa.String(), nullable=True)
        )
        batch_op.alter_column(
            "hashed_password",
            existing_type=sa.String(),
            nullable=True,
        )
        batch_op.alter_column(
            "bank_account_id",
            existing_type=sa.String(),
            nullable=True,
        )

