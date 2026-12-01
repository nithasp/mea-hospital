import { ORAptStatusEnum, ORRequestStatusEnum } from "@shared/enums/or-request.enum"
import { OPDPharmacyStatusEnum } from "@shared/enums/phamracy-opd.enum"
import { Status } from "@ui/shared-resources/computed-types/status.type"

export const APT_STATUS_CHIP_COLOR: { [key: string]: Status } = {
  [ORAptStatusEnum.SCHEDULED]: "primary",
  [ORAptStatusEnum.RESCHEDULED]: "yellow",
  [ORAptStatusEnum.VISITED]: "cyan",
  [ORAptStatusEnum.MISSED]: "danger",
  [ORAptStatusEnum.CANCELLED]: "error"
}

export const OR_STATUS_CHIP_COLOR: { [key: string]: Status } = {
  [ORRequestStatusEnum.pending]: "yellow",
  [ORRequestStatusEnum.scheduled]: "primary",
  [ORRequestStatusEnum.completed]: "cyan",
  [ORRequestStatusEnum.cancelled]: "error"
}

export const OR_STATUS_ALERT_COLOR: { [key: string]: Status } = {
  [ORRequestStatusEnum.pending]: "alert",
  [ORRequestStatusEnum.scheduled]: "primary",
  [ORRequestStatusEnum.completed]: "success",
  [ORRequestStatusEnum.cancelled]: "error",
  [ORRequestStatusEnum.Completed]: "success",
}

export const OR_STATUS_CLASS: { [key: string]: string } = {
  [ORRequestStatusEnum.pending]: "text-yellow-default",
  [ORRequestStatusEnum.scheduled]: "text-primary-default",
  [ORRequestStatusEnum.completed]: "text-cyan-default",
  [ORRequestStatusEnum.cancelled]: "text-warn-default",
  [ORRequestStatusEnum.Completed]: "text-cyan-default",
  [ORRequestStatusEnum.confirmed]: "text-cyan-default",
  [OPDPharmacyStatusEnum.OPEN]:"text-yellow-default",
  [OPDPharmacyStatusEnum.VERIFY]:"text-cyan-default",
  [OPDPharmacyStatusEnum.CANCELED]:"text-warn-default",  
}