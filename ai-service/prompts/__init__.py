"""
Prompts package — EasiTex AI Compliance Assistant
All agent-specific prompt templates are imported from here.
"""
from prompts.base_prompt import build_prompt
from prompts.knowledge_prompt import build_knowledge_prompt, KNOWLEDGE_SYSTEM
from prompts.regulation_prompt import build_regulation_prompt, REGULATION_SYSTEM
from prompts.compliance_prompt import build_compliance_prompt, COMPLIANCE_SYSTEM
from prompts.action_plan_prompt import build_action_plan_prompt, ACTION_PLAN_SYSTEM
from prompts.lca_prompt import build_lca_prompt, LCA_SYSTEM
from prompts.passport_prompt import build_passport_prompt, PASSPORT_SYSTEM

__all__ = [
    "build_prompt",
    "build_knowledge_prompt",
    "build_regulation_prompt",
    "build_compliance_prompt",
    "build_action_plan_prompt",
    "build_lca_prompt",
    "build_passport_prompt",
    "KNOWLEDGE_SYSTEM",
    "REGULATION_SYSTEM",
    "COMPLIANCE_SYSTEM",
    "ACTION_PLAN_SYSTEM",
    "LCA_SYSTEM",
    "PASSPORT_SYSTEM",
]
