export type HeadStyle = string

declare module 'claude-code' {
  interface PluginState {
    'talking-head': { isTalking: boolean; frame: number; isHidden: boolean; character: HeadStyle }
  }
}
