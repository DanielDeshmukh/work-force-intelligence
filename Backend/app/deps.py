from typing import Annotated

from fastapi import Depends

from app.auth import flow_hr

HrDep = Annotated[dict, Depends(flow_hr)]