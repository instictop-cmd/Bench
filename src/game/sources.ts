export type SourceRef = {
  id: string;
  title: string;
  url: string;
  authority: string;
};

export const SOURCES: Record<string, SourceRef> = {
  "mdn-http": {
    id: "mdn-http",
    title: "HTTP — MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP",
    authority: "MDN",
  },
  "mdn-web-apis": {
    id: "mdn-web-apis",
    title: "Web APIs — MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/API",
    authority: "MDN",
  },
  "mcp-spec": {
    id: "mcp-spec",
    title: "Model Context Protocol Specification",
    url: "https://modelcontextprotocol.io/specification",
    authority: "MCP specification",
  },
  "mcp-intro": {
    id: "mcp-intro",
    title: "Introduction to MCP",
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
    authority: "MCP documentation",
  },
  "hf-course": {
    id: "hf-course",
    title: "Hugging Face LLM Course",
    url: "https://huggingface.co/docs/transformers-course",
    authority: "Hugging Face",
  },
  "hf-rag": {
    id: "hf-rag",
    title: "Retrieval Augmented Generation — HF Agents Course",
    url: "https://huggingface.co/learn/agents-course/unit2/rag",
    authority: "Hugging Face",
  },
  "hf-embeddings": {
    id: "hf-embeddings",
    title: "Sentence Transformers documentation",
    url: "https://sbert.net/",
    authority: "Sentence Transformers",
  },
  "pytorch": {
    id: "pytorch",
    title: "PyTorch documentation",
    url: "https://pytorch.org/docs/stable/index.html",
    authority: "PyTorch",
  },
  "attention-paper": {
    id: "attention-paper",
    title: "Attention Is All You Need",
    url: "https://arxiv.org/abs/1706.03762",
    authority: "arXiv paper",
  },
  "openai-docs": {
    id: "openai-docs",
    title: "OpenAI API documentation",
    url: "https://platform.openai.com/docs",
    authority: "OpenAI",
  },
  "anthropic-docs": {
    id: "anthropic-docs",
    title: "Anthropic API documentation",
    url: "https://docs.anthropic.com/en/api",
    authority: "Anthropic",
  },
  "cloudflare-workers": {
    id: "cloudflare-workers",
    title: "Cloudflare Workers documentation",
    url: "https://developers.cloudflare.com/workers/",
    authority: "Cloudflare",
  },
  "vllm": {
    id: "vllm",
    title: "vLLM documentation",
    url: "https://docs.vllm.ai/en/latest/",
    authority: "vLLM",
  },
  "owasp-llm": {
    id: "owasp-llm",
    title: "OWASP Top 10 for LLM Applications",
    url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
    authority: "OWASP",
  },
  "git-docs": {
    id: "git-docs",
    title: "Git documentation",
    url: "https://git-scm.com/doc",
    authority: "Git",
  },
  "json-schema": {
    id: "json-schema",
    title: "JSON Schema",
    url: "https://json-schema.org/",
    authority: "JSON Schema",
  },
  "react-docs": {
    id: "react-docs",
    title: "React documentation",
    url: "https://react.dev/",
    authority: "React",
  },
  "typescript": {
    id: "typescript",
    title: "TypeScript Handbook",
    url: "https://www.typescriptlang.org/docs/",
    authority: "TypeScript",
  },
};

export const sourceById = (id: string) => SOURCES[id];
