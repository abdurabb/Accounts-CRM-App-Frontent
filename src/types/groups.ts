export type AcGroup = {
  uuid: string
  ACGCODE: number
  name: string
}

export type AcSubGroup = {
  uuid: string
  ACGCODE: number
  name: string
  parentUuid: string
}

export type AcGrandSubGroup = {
  uuid: string
  ACGCODE: number
  name: string
  parentUuid: string
}

export type AcGroupPayload = {
  name: string
}

export type AcSubGroupPayload = {
  parentUuid: string
  name: string
}

export type AcGrandSubGroupPayload = {
  parentUuid: string
  name: string
}

export type AcChildPagination = {
  totalPage: number
  currentPage: number
  limit: number
}

export type AcGroupListResponse = {
  success: boolean
  data: AcGroup[]
}

export type AcSubGroupListResponse = {
  success: boolean
  data: AcSubGroup[]
  pagination: AcChildPagination
}

export type AcGrandSubGroupListResponse = {
  success: boolean
  data: AcGrandSubGroup[]
  pagination: AcChildPagination
}

export type AcGroupResponse = {
  success: boolean
  message?: string
  data: AcGroup
}

export type AcSubGroupResponse = {
  success: boolean
  message?: string
  data: AcSubGroup
}

export type AcGrandSubGroupResponse = {
  success: boolean
  message?: string
  data: AcGrandSubGroup
}

export type AcGroupDeleteResponse = {
  success: boolean
  message?: string
  data?: unknown
}
