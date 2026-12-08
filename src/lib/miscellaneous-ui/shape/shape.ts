export const shapes = ["square", "soft", "rounded", "full"] as const

export type Shape = (typeof shapes)[number]
