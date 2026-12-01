import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ISubOperationalArea } from "@shared/models/interfaces/http/IOperationalArea";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { ITeam } from "@shared/models/interfaces/http/ITeam";

export interface IRole extends IConcurrencyRequest {
  idUlid: string;
  id: string;
  title: string;
  note: string;
  description: string;
  startDate: string;
  endDate: string;
  organizationIdUlid: string;
  roleType: IMasterData;
  isActive: boolean;
  attachedTeams: ITeam[];
  isAccess?: boolean;
  attachedOas: ISubOperationalArea[];
  updatedAt: string;
  reconcileBill: boolean;
  updatedBy?: IRecordedBy;
  status: boolean;
}

export interface IRoleAccessCount {
  roleIdUlid: string;
  accessCount: number;
}

export interface IRoleTeams {
  roleIdUlid: string;
  teams: ITeam[];
}
