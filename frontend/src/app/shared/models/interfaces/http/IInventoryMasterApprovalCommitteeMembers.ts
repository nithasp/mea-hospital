import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IEnumData } from "./IEnumData";

export interface IInventoryMasterApprovalCommitteeMembers extends IConcurrencyRequestV2 {
	id: number;
	name: string;
	role: string;
	isActive: number;
	userType: IEnumData;
	// staff_details: any;
	team_id: any;
}

//teams

export interface IInventoryMasterApprovalCommitteeTeams extends IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	name: string;
	team_id: string;
	users: teamsUser[];
	cost_center: string;
}
export interface teamsUser extends IConcurrencyRequestV2 {
	id: number;
	team_position: any;
	user: any;
}
