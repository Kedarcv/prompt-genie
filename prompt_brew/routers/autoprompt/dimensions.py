"""Helper functions for generating prompt dimensions."""

import json
import logging
import re

from .open_ai import call_open_ai
from .prompts import NOM_GEN_PROMPT, ORD_GEN_PROMPT

logger = logging.getLogger(__name__)


def _parse_json_object(text: str) -> dict:
    """Parse the first JSON object from an LLM response.

    Tolerates ```json fences, prose preambles, and trailing extra content
    that some OpenAI-compatible providers (e.g. NVIDIA NIM Llama models)
    emit alongside the requested JSON.
    """
    if text is None:
        raise ValueError("empty LLM response")
    s = text.strip()
    # Strip ```json ... ``` or ``` ... ``` fences.
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```", s, flags=re.DOTALL | re.IGNORECASE)
    if fence:
        s = fence.group(1).strip()
    # Locate the first '{' and use raw_decode to read exactly one JSON object,
    # ignoring whatever follows it.
    start = s.find("{")
    if start == -1:
        logger.error("LLM response did not contain JSON: %s", text)
        raise ValueError("LLM response did not contain a JSON object")
    decoder = json.JSONDecoder()
    candidate = s[start:]
    try:
        obj, _ = decoder.raw_decode(candidate)
        return obj
    except json.JSONDecodeError:
        pass
    # Fallback: LLM sometimes truncates and omits closing brackets. Append the
    # missing ']' / '}' by counting open vs. closed brackets outside of strings.
    repaired = _close_json_brackets(candidate)
    if repaired != candidate:
        try:
            obj, _ = decoder.raw_decode(repaired)
            logger.warning("Recovered truncated JSON from LLM response")
            return obj
        except json.JSONDecodeError:
            pass
    logger.error("Failed to decode JSON from LLM response: %s", text)
    raise json.JSONDecodeError("Could not parse LLM JSON", candidate, 0)


def _close_json_brackets(s: str) -> str:
    """Append missing closing ']' / '}' tokens to a possibly truncated JSON string."""
    stack: list[str] = []
    in_string = False
    escape = False
    for ch in s:
        if escape:
            escape = False
            continue
        if ch == "\\" and in_string:
            escape = True
            continue
        if ch == '"':
            in_string = not in_string
            continue
        if in_string:
            continue
        if ch in "{[":
            stack.append(ch)
        elif ch == "}" and stack and stack[-1] == "{":
            stack.pop()
        elif ch == "]" and stack and stack[-1] == "[":
            stack.pop()
    # Trim trailing comma/whitespace before closing.
    repaired = s.rstrip().rstrip(",")
    for opener in reversed(stack):
        repaired += "}" if opener == "{" else "]"
    return repaired


def get_dimensions(
    prompt: str,
    cat_num_nominal: int = 5,
    val_num_nominal: int = 5,
    cat_num_ordinal: int = 5,
) -> dict[str, list[str]]:
    """Given a prompt, generate and return suggested nominal and ordinal dimensions.

    Parameters
    ----------
    prompt : str
        User prompt to generate dimensions for.
    cat_num_nominal : int greater than 0, default 5
        Number of nominal dimensions to generate.
    val_num_nominal : int greater than 0, default 5
        Number of possible values to generate for each nominal dimension.
    cat_num_ordinal : int greater than 0, default 5
        Number of ordinal dimensions to generate.

    Returns
    -------
    dict of str to list of str
        Mapping of dimension names to possible values.

    """
    nominal_dimensions = get_nomimal_dimensions(
        prompt=prompt,
        cat_num=cat_num_nominal,
        val_num=val_num_nominal,
    )
    ordinal_dimensions = get_ordinal_dimensions(
        prompt=prompt,
        cat_num=cat_num_ordinal,
    )
    return dict(nominal_dimensions | ordinal_dimensions)


def get_nomimal_dimensions(
    prompt: str,
    cat_num: int = 5,
    val_num: int = 5,
    temperature: float = 0.3,
    metaprompt: str = NOM_GEN_PROMPT,
) -> dict[str, list[str]]:
    """Given a prompt, generate and return suggested nominal dimensions.

    Nominal dimensions are categorical properties that can be applied to the prompt.
    For example: What genre of short story should the LLM generate?

    Parameters
    ----------
    prompt : str
        User prompt to generate dimensions for.
    cat_num : int greater than 0, default 5
        Number of dimensions to generate.
    val_num : int greater than 0, default 5
        Number of possible values to generate for each dimension.
    temperature : float between 0 and 2, default 0.3
        How much randomness the LLM should employ when generating its response.
    metaprompt : f-str, default :const:`~prompt_brew.routers.autoprompt.prompts.NOM_GEN_PROMPT`
        Prompt to send to the LLM to generate dimensions for `prompt`.

    Returns
    -------
    dict of str to list of str
        Mapping of dimension names to possible values.

    """
    logger.debug("Getting nominal dimensions")
    nom_messages = [
        {
            "role": "user",
            "content": metaprompt.format(
                cat_num=cat_num,
                val_num=val_num,
                prompt=prompt,
            ),
        },
    ]

    logger.debug(
        "Calling OpenAI for nominal dimensions: %s",
        nom_messages,
    )
    nom_response = call_open_ai(
        messages=nom_messages,
        temperature=temperature,
    )
    logger.debug(
        "OpenAI response with nominal dimensions: %s",
        nom_response,
    )
    nominal_dimensions = _parse_json_object(nom_response)
    return nominal_dimensions


def get_ordinal_dimensions(
    prompt: str,
    cat_num: int = 5,
    temperature: float = 0.3,
    metaprompt: str = ORD_GEN_PROMPT,
) -> dict[str, list[str]]:
    """Given a prompt, generate and return suggested ordinal dimensions.

    Ordinal dimensions are quantitatively adjustable properties that that can be
    applied to the prompt. For example: How healthy of a recipe should the LLM
    generate?

    Parameters
    ----------
    prompt : str
        User prompt to generate dimensions for.
    cat_num : int greater than 0, default 5
        Number of dimensions to generate.
    temperature : float between 0 and 2, default 0.3
        How much randomness the LLM should employ when generating its response.
    metaprompt : f-str, default :const:`~prompt_brew.routers.autoprompt.prompts.ORD_GEN_PROMPT`
        Prompt to send to the LLM to generate dimensions for `prompt`.

    Returns
    -------
    dict of str to list of str
        Mapping of dimension names to possible values (e.g. ``"Most"``, ``"Least"``).

    """
    logger.debug("Getting ordinal dimensions")
    ord_messages = [
        {
            "role": "user",
            "content": metaprompt.format(
                cat_num=cat_num,
                prompt=prompt,
            ),
        },
    ]
    logger.debug(
        "Calling OpenAI for ordinal dimensions: %s",
        ord_messages,
    )
    ord_response = call_open_ai(
        messages=ord_messages,
        temperature=temperature,
    )
    logger.debug(
        "OpenAI response with ordinal dimensions: %s",
        ord_response,
    )
    ordinal_dimensions = _parse_json_object(ord_response)
    return ordinal_dimensions
