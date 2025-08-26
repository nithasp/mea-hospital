import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryMasterApprovalCommitteeMembers } from "@shared/models/interfaces/http/IInventoryMasterApprovalCommitteeMembers";
import {
	InventoryMasterApprovalCommitteeAddMemberPayload,
	InventoryMasterApprovalCommitteeAddMemberToTeamPayload
} from "@shared/models/payload/inventory-master-approval-committee-added-member.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class InventoryMasterApprovalCommitteeHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	getApprovalCommitteeMembersList(payload: any): Observable<IDataV2<IInventoryMasterApprovalCommitteeMembers>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IInventoryMasterApprovalCommitteeMembers>>>(`approval-committee/user/list`, payload)
			.pipe(map(response => response.data));
	}

	///v1/approval-committee/user
	addNewCommitteeMember(payload: InventoryMasterApprovalCommitteeAddMemberPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`approval-committee/user`, payload)
			.pipe(map(response => response.data));
	}

	deleteCommitteeMemberById(staffID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`approval-committee/user/${staffID}`, {})
			.pipe(map(response => response));
	}

	deleteCommitteeTeamById(teamID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`approval-committee/team/${teamID}`, {})
			.pipe(map(response => response));
	}

	// InventoryMasterApprovalCommitteeTeamsViewModel
	getApprovalCommitteeTeamList(payload: any): Observable<IDataV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<any>>>(`approval-committee/team/list`, payload)
			.pipe(map(response => response.data));
	}

	updateNewCommitteeMember(payload: InventoryMasterApprovalCommitteeAddMemberToTeamPayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`approval-committee/team/${payload.id}`, payload)
			.pipe(map(response => response.data));
	}

	createNewCommitteeMember(payload: InventoryMasterApprovalCommitteeAddMemberToTeamPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`approval-committee/team`, payload)
			.pipe(map(response => response.data));
	}
}
