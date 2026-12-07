// Shiki transformer: wraps each highlighted block in a figure with a header
// (filename or language) and a copy button. The button is hidden without JS.
//
// In Markdown:  ```python title="trend.py"

/** @returns {import("shiki").ShikiTransformer} */
export function codeBlock() {
  return {
    name: "alia:code-block",
    root(root) {
      const pre = root.children.find(
        (n) => n.type === "element" && n.tagName === "pre"
      )
      if (!pre) return
      const raw = this.options.meta?.__raw ?? ""
      const title = /title=["']([^"']+)["']/.exec(raw)?.[1]
      const lang = this.options.lang
      const label = title ?? (lang && lang !== "plaintext" ? lang : "")

      pre.properties.tabindex = "0"
      const head = {
        type: "element",
        tagName: "div",
        properties: { className: ["code-head"] },
        children: [
          {
            type: "element",
            tagName: "span",
            properties: {
              className: title ? ["code-title"] : ["code-lang"],
            },
            children: [{ type: "text", value: label }],
          },
          {
            type: "element",
            tagName: "button",
            properties: {
              type: "button",
              className: ["copy-btn"],
              "aria-label": "Copy code",
              "data-copy-code": "",
            },
            children: [
              {
                type: "element",
                tagName: "span",
                properties: { "aria-hidden": "true" },
                children: [{ type: "text", value: "Copy" }],
              },
            ],
          },
        ],
      }
      root.children = [
        {
          type: "element",
          tagName: "figure",
          properties: { className: ["code-block"] },
          children: [head, pre],
        },
      ]
    },
  }
}
