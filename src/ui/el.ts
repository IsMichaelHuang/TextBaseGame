export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: HTMLElement,
  cls = '',
) {
  const node = document.createElement(tag)
  node.className = cls
  parent.append(node)
  return node
}
