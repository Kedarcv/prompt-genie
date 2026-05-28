"""Configure prompt_brew logger."""

import logging
import sys

from uvicorn.logging import DefaultFormatter

logger = logging.getLogger(__name__)


def configure_logger(level: int) -> None:
    """Configure logger formatting and verbosity."""
    formatter = DefaultFormatter("%(levelprefix)s [%(name)s] %(message)s")

    handler = logging.StreamHandler(sys.stdout)
    handler.setLevel(level)
    handler.setFormatter(formatter)

    logger.setLevel(level)
    logger.addHandler(handler)


configure_logger(logging.INFO)
