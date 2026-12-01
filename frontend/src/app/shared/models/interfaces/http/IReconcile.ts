import { IMasterData } from "../base/IMasterData"
import { ILoggedInLocation } from "./IAppUser"
import { IStaff } from "./IStaff"
import { ITeam } from "./ITeam"

export class IReconcile {
  idUlid: string
  userName: string
  userNameType: IMasterData
  changeSecretKeyAfterFirstLogin: boolean
  status: boolean
  isSecretKeyAfterFirstLoginChanged: boolean
  reconcileBill: boolean
  isActive: boolean
  isSuperAdmin: boolean
  preferredLanguageCode: string
  activeStartDT: string
  activeEndDT: string
  isOnline: boolean
  staff: IStaff
  teams: ITeam[]
  loginLocation: ILoggedInLocation
  recordVersion: number
}