import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import {
	IInventoryMasterApprovalCommitteeMembers,
	IInventoryMasterApprovalCommitteeTeams
} from "@shared/models/interfaces/http/IInventoryMasterApprovalCommitteeMembers";
import {
	InventoryMasterApprovalCommitteeAddMemberPayload,
	InventoryMasterApprovalCommitteeAddMemberToTeamPayload
} from "@shared/models/payload/inventory-master-approval-committee-added-member.payload";
import { InventoryMasterApprovalCommitteeMemberViewModel } from "@shared/models/view/inventory-master-approval-committee-member.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryMasterApprovalCommitteeHttpService } from "../http/inventory-master-approval-committee-http.service";

@Injectable()
export class InventoryMasterApprovalCommitteeWrapperService {
	constructor(
		private approvalCommitteeHttpService: InventoryMasterApprovalCommitteeHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getApprovalCommitteeMembersList(filters: any): Observable<IDataV2<InventoryMasterApprovalCommitteeMemberViewModel>> {
		return this.approvalCommitteeHttpService.getApprovalCommitteeMembersList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterApprovalCommitteeMemberViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	addNewCommitteeMember(payload: InventoryMasterApprovalCommitteeAddMemberPayload): Observable<string> {
		return this.approvalCommitteeHttpService.addNewCommitteeMember(payload).pipe(map(response => response));
	}

	deleteCommitteeTeamById(staffID: number): Observable<IBaseV2<string>> {
		return this.approvalCommitteeHttpService.deleteCommitteeTeamById(staffID);
	}

	deleteCommitteeMemberById(teamID: number): Observable<IBaseV2<string>> {
		return this.approvalCommitteeHttpService.deleteCommitteeMemberById(teamID);
	}

	//InventoryMasterApprovalCommitteeTeamsViewModel
	getApprovalCommitteeTeamList(filters: any): Observable<IDataV2<any>> {
		return this.approvalCommitteeHttpService.getApprovalCommitteeTeamList(filters).pipe(map(response => response));
	}

	getApprovalCommitteeTeamAutoCompeleteOptions(
		filters: any
	): Observable<AutoCompleteOption<IInventoryMasterApprovalCommitteeTeams>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<any>(
			this.approvalCommitteeHttpService.getApprovalCommitteeTeamList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<IInventoryMasterApprovalCommitteeTeams>(item, ["id"], ["name"]);
				return mappedItem;
			}
		);
	}

	updateNewCommitteeMember(payload: InventoryMasterApprovalCommitteeAddMemberToTeamPayload): Observable<string> {
		return this.approvalCommitteeHttpService.updateNewCommitteeMember(payload).pipe(map(response => response));
	}

	createNewCommitteeMember(payload: InventoryMasterApprovalCommitteeAddMemberToTeamPayload): Observable<string> {
		return this.approvalCommitteeHttpService.createNewCommitteeMember(payload).pipe(map(response => response));
	}

	getApprovalCommitteeStaffAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<IInventoryMasterApprovalCommitteeMembers>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<IInventoryMasterApprovalCommitteeMembers>(
			this.approvalCommitteeHttpService.getApprovalCommitteeMembersList(filters),
			item => {
				//@ts-ignore
				const mappedItem = AutoCompleteOption.mapData<IInventoryMasterApprovalCommitteeMembers>(item, ["id"], ["name"]);
				return mappedItem;
			}
		);
	}
}
