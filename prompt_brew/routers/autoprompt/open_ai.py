"""Helper functions for calling OpenAI."""

import logging

from openai import AzureOpenAI, OpenAI

from ...config import settings
from .prompts import GEN_EXAMPLES, PROMPT_GEN_PROMPT_TEMPLATE, PromptStyle

logger = logging.getLogger(__name__)


def get_refined_prompt(
    prompt: str,
    requirements: dict[str, str],
    input_variables: dict[str, str],
    temperature: float = 0.3,
    metaprompt_template: str = PROMPT_GEN_PROMPT_TEMPLATE,
    prompt_style: PromptStyle = PromptStyle.SIMPLE,
) -> str:
    """Given a prompt, dimensions, and variables, generate and return a refined prompt.

    Parameters
    ----------
    prompt : str
        User prompt to refine.
    requirements : dict of str to str
        User-selected dimensions and values for the LLM to augment `prompt`.
    input_variables : dict or str to str
        User-specified variable names and descriptions for the LLM to templatize into `prompt`.
    temperature : float between 0 and 2, default 0.3
        How much randomness the LLM should employ when generating its response.
    metaprompt_template : f-str, default :const:`~prompt_brew.routers.autoprompt.prompts.PROMPT_GEN_PROMPT_TEMPLATE`
        Prompt to send to the LLM to refine `prompt`.
    prompt_style : :class:`~prompt_brew.routers.autoprompt.prompts.PromptStyle`, default ``PromptStyle.SIMPLE``
        What strategy to use for prompt refinement.

    Returns
    -------
    str
        Refined `prompt`.

    """
    logger.info(
        "Generating refined prompt with style: %s",
        prompt_style,
    )

    joined_requirements = "\n" + "\n".join(
        [f"{k}: {v}" for k, v in requirements.items()],
    )
    joined_input_variables = "\n" + "\n".join(
        [f"{k}: {v}" for k, v in input_variables.items()],
    )
    system_message = """You are an expert at creating instructional prompts for LLMs."""
    prompt_gen_messages = [
        {"role": "system", "content": system_message},
        {
            "role": "user",
            "content": metaprompt_template.format(
                prompt=prompt,
                requirements=joined_requirements,
                input_variables=joined_input_variables,
                examples=GEN_EXAMPLES[prompt_style],
            ),
        },
    ]

    logger.debug(
        "Calling OpenAI to generate refined prompt: %s",
        prompt_gen_messages,
    )
    prompt_gen_response = call_open_ai(
        messages=prompt_gen_messages,
        temperature=temperature,
    )
    logger.debug(
        "OpenAI response with refined prompt: %s",
        prompt_gen_response,
    )
    return prompt_gen_response


def call_open_ai(
    messages: list[dict[str, str]],
    temperature: float,
) -> str:
    """Send chat messages to an LLM and return its response.

    Parameters
    ----------
    messages : list of dict of str to str
        Conversation messages to send to the LLM. For the format, see
        https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages.
    temperature : float between 0 and 2
        How much randomness the LLM should employ when generating its response.

    Returns
    -------
    str
        LLM response.

    """
    client = _build_client()
    model = settings.openai.openai_model
    completions = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=temperature,
    )
    completion = completions.choices[0]
    if completion.finish_reason == "length":
        raise ValueError(
            f'incomplete model output for model "{model}" due to token limit'
        )
    elif completion.finish_reason == "content_filter":
        raise ValueError(f'omitted content due to content filter from model "{model}"')

    if not (
        completion.message.content.startswith('"')
        or completion.message.content.endswith('"')
    ):
        return completion.message.content

    return completion.message.content.strip('"')


def _build_client() -> AzureOpenAI | OpenAI:
    """Instantiate and return an LLM client.

    Returns
    -------
    :class:`openai.AzureOpenAI` or :class:`openai.OpenAI`
        Client compatible with the OpenAI Chat Completions API. Will point at
        NVIDIA NIM when ``NVIDIA_API_KEY`` is set, Azure OpenAI when
        ``AZURE_OPENAI_ENDPOINT`` is set, or OpenAI by default.

    """
    if settings.openai.nvidia_api_key:
        # NVIDIA NIM exposes an OpenAI-compatible API at a custom base URL.
        client = OpenAI(
            api_key=settings.openai.nvidia_api_key,
            base_url=settings.openai.nvidia_llm_base_url,
        )
    elif settings.openai.azure_openai_endpoint:
        client = AzureOpenAI(
            api_key=settings.openai.openai_api_key,
            api_version=settings.openai.api_version,
        )
    else:
        client = OpenAI(api_key=settings.openai.openai_api_key)
    return client


def run_prompt(prompt: str) -> str:
    """Send a prompt to an LLM and return its response.

    Parameters
    ----------
    prompt : str
        Prompt to send to the LLM.

    Returns
    -------
    str
        LLM response.

    """
    prompt_gen_messages = [
        {
            "role": "user",
            "content": prompt,
        },
    ]
    return call_open_ai(
        messages=prompt_gen_messages,
        temperature=0.3,
    )
