"""initial schema (managed by init.sql)

Revision ID: 0001
Revises:
Create Date: 2026-02-14

"""
from typing import Sequence, Union

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # スキーマは db/init.sql で作成済みのため、ここでは何もしない
    pass


def downgrade() -> None:
    pass
