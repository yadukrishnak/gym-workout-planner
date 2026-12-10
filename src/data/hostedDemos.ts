import guides from './hostedDemos.json'

interface HostedDemo {
  videoId: string
  creator: string
  variant?: string
}

export const hostedDemos: Readonly<Record<string, HostedDemo | undefined>> = guides

export const reviewedExercises = new Set(["spider_curl", "reverse_curl", "cable_wrist_curl", "glute_ham_raise", "cable_shoulder_press", "smith_shoulder_press", "incline_lateral_raise", "rear_delt_row"])
