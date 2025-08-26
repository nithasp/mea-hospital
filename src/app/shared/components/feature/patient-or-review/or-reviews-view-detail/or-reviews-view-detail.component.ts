import { CommonModule } from "@angular/common";
import { Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { PriorityIcon } from "@shared/enums/priority.enum";
import { ORRequestForm } from "@shared/models/forms/or-request.form";
import { ORAnesthetist, ORCoSurgeon } from "@shared/models/interfaces/http/IORRequest";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { OrReviewsCreateUpdateComponent } from "../or-reviews-create-update/or-reviews-create-update.component";

@Component({
	selector: "app-or-reviews-view-detail",
	templateUrl: "./or-reviews-view-detail.component.html",
	styleUrls: ["./or-reviews-view-detail.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	imports: [
		CommonModule,
		TranslocoModule,
		DrawerComponent,
		ButtonComponent,
		IconComponent,
		ChipStatusComponent,
		ChipSetComponent,
		UpdateAtInfoV2Component,
		OrReviewsCreateUpdateComponent,
		IsEmptyPipe
	]
})
export class OrReviewsViewDetailComponent extends BaseComponent implements OnInit {
	@ViewChild("OrReviewsViewDetailComponent") OrReviewsViewDetailComponent: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: ORReviewsViewModel;
		payload?: any;
	}> = new EventEmitter<{
		actionType: string;
		viewModalData: ORReviewsViewModel;
		payload?: any;
	}>();
	public orRequestForm: FormGroup<ORRequestForm>;
	public viewModalData: ORReviewsViewModel;
	public isEditMode: boolean = false;
	public showEdit: boolean = true;
	public coSurgeonsList: IChipSet[] = [];
	public anesthetistsList: IChipSet[] = [];
	public selectedCoSurgeonData: ORCoSurgeon[];
	public selectedAnesthetistData: ORAnesthetist[];
	public selectedAnesTypeData: any[];
	public ORRequestStatusEnum = ORRequestStatusEnum;
	public isViewOnly = false;

	constructor(public fb: FormBuilder, public activeRoute: ActivatedRoute) {
		super();
		this.orRequestForm = this.fb.group<ORRequestForm>(new ORRequestForm());
	}

	ngOnInit(): void {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
	}

	public toggleDrawer() {
		this.OrReviewsViewDetailComponent.toggle();
	}

	public onClose() {
		this.isEditMode = false;
		this.toggleDrawer();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

	public getServrtity(data: any) {
		let status;
		switch (data) {
			case "Elective":
				status = { text: "Elective", icon: PriorityIcon.NORMAL, status: StatusEnum.cyan };
				break;
			case "Urgent":
				status = { text: "Urgent", icon: PriorityIcon.URGENT, status: StatusEnum.yellow };
				break;
			case "Emergency":
				status = { text: "Emergency", icon: PriorityIcon.EMERGENCY, status: StatusEnum.cancel };
				break;
			default:
				status = { text: data, icon: "status", status: StatusEnum.none };
		}
		return status;
	}

	updateCoSurgeonsList(): void {
		if (this.viewModalData?.co_surgeons) {
			this.coSurgeonsList = this.viewModalData.co_surgeons.map((coSurgeon: any) => ({
				id: `chip-${coSurgeon.id}`,
				value: coSurgeon.co_surgeon_name
			}));

			this.anesthetistsList = this.viewModalData.anesthetists.map((item: any) => ({
				id: `anesthetist-${item.id}`,
				value: item.anesthetist_name
			}));
		}

		this.getDiagnosisCode();
		this.getOtherDiagnosisCode();
	}

	getDiagnosisCode(): string {
		if (this.viewModalData && this.viewModalData.principal_diagnosis.medical_code_parent) {
			const { code_id, code_name } = this.viewModalData.principal_diagnosis.medical_code_parent;
			return `${code_id} : ${code_name}`;
		}
		return "Not Available";
	}

	getOtherDiagnosisCode(): string {
		if (this.viewModalData && this.viewModalData.principal_diagnosis.medical_code_child) {
			const { code_id, english_name } = this.viewModalData.principal_diagnosis.medical_code_child;
			return `${code_id} : ${english_name}`;
		}
		return "Not Available";
	}

	public otherDiagnosis(data: ORReviewsViewModel): IChipSet[] {
		const otherDiagnosisChipSet =
			data?.other_diagnosis?.medical_code_child?.map((item: any) => {
				return {
					id: item.medical_code_child.id,
					value: this.formatMedicalCodeChild(item)
				};
			}) ?? [];

		return otherDiagnosisChipSet;
	}

	public onSelectCoSurgeons(selectedList: any) {
		this.selectedCoSurgeonData = selectedList;
	}

	public onSelectAnesthetists(selectedList: any) {
		this.selectedAnesthetistData = selectedList;
	}

	public onSelectAnesTypes(selectedList: any) {
		this.selectedAnesTypeData = selectedList;
	}

	public onUpdateOrRequest(): void {
		this.orRequestForm.markAllAsTouched();
		if (this.orRequestForm.valid) {
			this.isEditMode = false;
			this.drawerActionButtons.emit({
				actionType: "UPDATE_OR_REQUEST",
				viewModalData: this.viewModalData,
				payload: this.orRequestForm.getRawValue()
			});
		}
	}

	formatMedicalCodeParent(diagnosisData: any) {
		let parentCode = "";
		parentCode = diagnosisData?.medical_code_parent?.code_id;
		if (diagnosisData?.medical_code_parent?.code_name) {
			parentCode += ` - ${diagnosisData.medical_code_parent.code_name}`;
		}
		return parentCode;
	}

	formatMedicalCodeChild(diagnosisData: any) {
		let childCode = "";

		childCode = diagnosisData.medical_code_child.code_id;

		if (diagnosisData?.medical_code_child?.english_name) {
			childCode += ` - ${diagnosisData.medical_code_child.english_name}`;
		}

		return childCode;
	}

	getDiagnosisChip(diagnosisData: any) {
		const medCodes: string[] = [];

		if (diagnosisData?.medical_code_parent?.code_id) {
			medCodes.push(this.formatMedicalCodeParent(diagnosisData));
		}

		if (diagnosisData?.medical_code_child?.code_id) {
			medCodes.push(this.formatMedicalCodeChild(diagnosisData));
		}

		return medCodes.length ? medCodes.join(" : ") : "-";
	}
}
